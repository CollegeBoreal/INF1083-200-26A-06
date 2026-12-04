BEGIN;

-- Les fichiers sont privés. Un membre peut déposer un nouveau JPEG dans son dossier.
CREATE POLICY secondmain_upload_jpeg ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id='secondmain-photos'
  AND name ~ ('^' || (SELECT auth.uid())::text || '/[0-9a-f-]{36}\.jpg$')
  AND metadata->>'mimetype'='image/jpeg'
  AND (metadata->>'size')::bigint BETWEEN 1 AND 4194304
);

ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS size text;
ALTER TABLE public.photos ADD COLUMN IF NOT EXISTS hidden_at timestamptz;
INSERT INTO public.categories(name) VALUES
  ('Vêtements'),('Chaussures'),('Accessoires'),('Meubles'),('Décoration'),('Cuisine'),
  ('Électronique'),('Électroménager'),('Livres'),('Sport et loisirs'),('Enfants et bébés'),('Autres objets')
ON CONFLICT (name) DO NOTHING;
GRANT SELECT (size) ON public.listings TO authenticated;
CREATE POLICY secondmain_hidden_photos ON public.photos AS RESTRICTIVE FOR SELECT TO authenticated
USING (hidden_at IS NULL);
CREATE POLICY secondmain_community_photos ON public.photos FOR SELECT TO authenticated
USING (post_id IS NOT NULL AND EXISTS (
  SELECT FROM public.posts p WHERE p.id=post_id AND p.deleted_at IS NULL
));

-- Valide les fichiers transférés avant de créer le contenu associé.
CREATE FUNCTION public.secondmain_check_uploaded_photo(photo_id uuid, actor uuid)
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=''
AS $$
DECLARE object_key text := actor::text || '/' || photo_id::text || '.jpg';
BEGIN
  IF actor IS NULL OR photo_id IS NULL OR NOT EXISTS (
    SELECT FROM storage.objects o WHERE o.bucket_id='secondmain-photos' AND o.name=object_key
      AND o.metadata->>'mimetype'='image/jpeg'
      AND (o.metadata->>'size')::bigint BETWEEN 1 AND 4194304
  ) THEN RAISE EXCEPTION 'Photo transférée introuvable' USING ERRCODE='22023'; END IF;
  RETURN object_key;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_check_uploaded_photo(uuid,uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.secondmain_save_listing(listing_key bigint, fields jsonb, photo_keys uuid[])
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE saved bigint;
DECLARE picture uuid;
DECLARE category_key integer;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Connexion requise' USING ERRCODE='42501'; END IF;
  IF coalesce(cardinality(photo_keys),0) NOT BETWEEN 1 AND 6 THEN
    RAISE EXCEPTION 'Choisissez entre une et six photos' USING ERRCODE='22023';
  END IF;
  SELECT id INTO category_key FROM public.categories WHERE name=fields->>'category';
  IF category_key IS NULL THEN RAISE EXCEPTION 'Catégorie inconnue' USING ERRCODE='22023'; END IF;
  IF listing_key IS NULL THEN
    INSERT INTO public.listings(owner_id,category_id,title,description,price,city,condition_label,transaction_type,status,size)
    VALUES(actor,category_key,fields->>'title',fields->>'description',(fields->>'price')::numeric,
      fields->>'city',fields->>'condition',fields->>'transaction',fields->>'status',fields->>'size')
    RETURNING id INTO saved;
  ELSE
    UPDATE public.listings SET category_id=category_key,title=fields->>'title',description=fields->>'description',
      price=(fields->>'price')::numeric,city=fields->>'city',condition_label=fields->>'condition',
      transaction_type=fields->>'transaction',status=fields->>'status',size=fields->>'size'
    WHERE id=listing_key AND owner_id=actor AND deleted_at IS NULL RETURNING id INTO saved;
    IF saved IS NULL THEN RAISE EXCEPTION 'Annonce inaccessible' USING ERRCODE='42501'; END IF;
  END IF;
  FOREACH picture IN ARRAY photo_keys LOOP
    IF NOT EXISTS (SELECT FROM public.photos WHERE id=picture AND listing_id=saved AND hidden_at IS NULL) THEN
      INSERT INTO public.photos(id,mime,object_path,listing_id)
      VALUES(picture,'image/jpeg',public.secondmain_check_uploaded_photo(picture,actor),saved);
    END IF;
  END LOOP;
  UPDATE public.photos SET hidden_at=now() WHERE listing_id=saved AND hidden_at IS NULL AND NOT (id=ANY(photo_keys));
  RETURN saved;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_save_listing(bigint,jsonb,uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_save_listing(bigint,jsonb,uuid[]) TO authenticated;

CREATE FUNCTION public.secondmain_hide_listing(listing_key bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
BEGIN
  UPDATE public.listings SET deleted_at=now() WHERE id=listing_key AND owner_id=auth.uid() AND deleted_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Annonce inaccessible' USING ERRCODE='42501'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_hide_listing(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_hide_listing(bigint) TO authenticated;

CREATE FUNCTION public.secondmain_publish_post(content text, theme text, advice boolean, photo_key uuid)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE saved bigint;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Connexion requise' USING ERRCODE='42501'; END IF;
  INSERT INTO public.posts(author_id,body,topic,advice_requested) VALUES(actor,content,theme,advice)
    RETURNING id INTO saved;
  IF photo_key IS NOT NULL THEN
    INSERT INTO public.photos(id,mime,object_path,post_id)
    VALUES(photo_key,'image/jpeg',public.secondmain_check_uploaded_photo(photo_key,actor),saved);
  END IF;
  RETURN saved;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_publish_post(text,text,boolean,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_publish_post(text,text,boolean,uuid) TO authenticated;

COMMIT;
