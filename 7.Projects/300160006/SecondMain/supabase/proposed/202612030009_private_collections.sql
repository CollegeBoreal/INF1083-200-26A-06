BEGIN;

ALTER TABLE public.garments ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.outfits ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.inspirations ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.outfit_items ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
GRANT SELECT ON public.garments,public.outfits,public.inspirations,public.outfit_items TO authenticated;
CREATE POLICY secondmain_read_garments ON public.garments FOR SELECT TO authenticated USING (owner_id=(SELECT auth.uid()) AND deleted_at IS NULL);
CREATE POLICY secondmain_read_outfits ON public.outfits FOR SELECT TO authenticated USING (owner_id=(SELECT auth.uid()) AND deleted_at IS NULL);
CREATE POLICY secondmain_read_inspirations ON public.inspirations FOR SELECT TO authenticated USING (owner_id=(SELECT auth.uid()) AND deleted_at IS NULL);
CREATE POLICY secondmain_read_outfit_items ON public.outfit_items FOR SELECT TO authenticated
USING (active AND EXISTS (SELECT FROM public.outfits o WHERE o.id=outfit_id)
  AND EXISTS (SELECT FROM public.garments g WHERE g.id=garment_id));

CREATE POLICY secondmain_private_collection_photos ON public.photos FOR SELECT TO authenticated
USING (
  EXISTS (SELECT FROM public.garments g WHERE g.id=garment_id)
  OR EXISTS (SELECT FROM public.inspirations i WHERE i.id=inspiration_id)
);

CREATE TABLE public.secondmain_saved_decor (
  owner_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  label varchar(180) NOT NULL,
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY(owner_id,label)
);
ALTER TABLE public.secondmain_saved_decor ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.secondmain_saved_decor TO authenticated;
CREATE POLICY secondmain_read_saved_decor ON public.secondmain_saved_decor FOR SELECT TO authenticated
USING (owner_id=(SELECT auth.uid()) AND active);
CREATE FUNCTION public.secondmain_save_decor(idea text, saved boolean)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=''
AS $$
  INSERT INTO public.secondmain_saved_decor(owner_id,label,active)
  VALUES(auth.uid(),idea,saved) ON CONFLICT(owner_id,label) DO UPDATE SET active=EXCLUDED.active;
$$;
REVOKE ALL ON FUNCTION public.secondmain_save_decor(text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_save_decor(text,boolean) TO authenticated;

CREATE FUNCTION public.secondmain_save_personal(kind_key text, item_key bigint, fields jsonb, photo_key uuid)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE saved bigint;
DECLARE photo_path text;
DECLARE pieces bigint[];
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Connexion requise' USING ERRCODE='42501'; END IF;
  IF photo_key IS NOT NULL THEN photo_path:=public.secondmain_check_uploaded_photo(photo_key,actor); END IF;
  IF kind_key='garments' THEN
    IF item_key IS NULL THEN
      INSERT INTO public.garments(owner_id,name,kind,color,season)
      VALUES(actor,fields->>'name',fields->>'kind',fields->>'color',fields->>'season') RETURNING id INTO saved;
    ELSE
      UPDATE public.garments SET name=fields->>'name',kind=fields->>'kind',color=fields->>'color',season=fields->>'season'
      WHERE id=item_key AND owner_id=actor AND deleted_at IS NULL RETURNING id INTO saved;
    END IF;
    IF saved IS NOT NULL AND photo_path IS NOT NULL THEN
      INSERT INTO public.photos(id,mime,object_path,garment_id) VALUES(photo_key,'image/jpeg',photo_path,saved)
      ON CONFLICT(garment_id) DO UPDATE SET id=EXCLUDED.id,mime=EXCLUDED.mime,object_path=EXCLUDED.object_path;
    END IF;
  ELSIF kind_key='inspirations' THEN
    IF item_key IS NULL THEN
      INSERT INTO public.inspirations(owner_id,name,room,style)
      VALUES(actor,fields->>'name',fields->>'room',fields->>'style') RETURNING id INTO saved;
    ELSE
      UPDATE public.inspirations SET name=fields->>'name',room=fields->>'room',style=fields->>'style'
      WHERE id=item_key AND owner_id=actor AND deleted_at IS NULL RETURNING id INTO saved;
    END IF;
    IF saved IS NOT NULL AND photo_path IS NOT NULL THEN
      INSERT INTO public.photos(id,mime,object_path,inspiration_id) VALUES(photo_key,'image/jpeg',photo_path,saved)
      ON CONFLICT(inspiration_id) DO UPDATE SET id=EXCLUDED.id,mime=EXCLUDED.mime,object_path=EXCLUDED.object_path;
    END IF;
  ELSIF kind_key='outfits' THEN
    SELECT ARRAY(SELECT DISTINCT value::bigint FROM jsonb_array_elements_text(fields->'garments')) INTO pieces;
    IF cardinality(pieces) NOT BETWEEN 1 AND 40 OR EXISTS (
      SELECT FROM unnest(pieces) AS garment(id)
      WHERE NOT EXISTS (SELECT FROM public.garments g WHERE g.id=garment.id AND g.owner_id=actor AND g.deleted_at IS NULL)
    ) THEN RAISE EXCEPTION 'Vêtement inaccessible' USING ERRCODE='42501'; END IF;
    IF item_key IS NULL THEN
      INSERT INTO public.outfits(owner_id,name) VALUES(actor,fields->>'name') RETURNING id INTO saved;
    ELSE
      UPDATE public.outfits SET name=fields->>'name' WHERE id=item_key AND owner_id=actor AND deleted_at IS NULL RETURNING id INTO saved;
    END IF;
    IF saved IS NOT NULL THEN
      UPDATE public.outfit_items SET active=false WHERE outfit_id=saved AND NOT (garment_id=ANY(pieces));
      INSERT INTO public.outfit_items(outfit_id,garment_id,active)
      SELECT saved,id,true FROM unnest(pieces) AS garment(id)
      ON CONFLICT(outfit_id,garment_id) DO UPDATE SET active=true;
    END IF;
  END IF;
  IF saved IS NULL THEN RAISE EXCEPTION 'Élément inaccessible' USING ERRCODE='42501'; END IF;
  RETURN saved;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_save_personal(text,bigint,jsonb,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_save_personal(text,bigint,jsonb,uuid) TO authenticated;

CREATE FUNCTION public.secondmain_hide_personal(kind_key text,item_key bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
BEGIN
  CASE kind_key
    WHEN 'garments' THEN UPDATE public.garments SET deleted_at=now() WHERE id=item_key AND owner_id=auth.uid() AND deleted_at IS NULL;
    WHEN 'outfits' THEN UPDATE public.outfits SET deleted_at=now() WHERE id=item_key AND owner_id=auth.uid() AND deleted_at IS NULL;
    WHEN 'inspirations' THEN UPDATE public.inspirations SET deleted_at=now() WHERE id=item_key AND owner_id=auth.uid() AND deleted_at IS NULL;
    ELSE RAISE EXCEPTION 'Type inconnu' USING ERRCODE='22023';
  END CASE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Élément inaccessible' USING ERRCODE='42501'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_hide_personal(text,bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_hide_personal(text,bigint) TO authenticated;

COMMIT;
