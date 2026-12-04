BEGIN;

CREATE FUNCTION public.secondmain_update_profile(fields jsonb, photo_key uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
BEGIN
  UPDATE public.users SET display_name=fields->>'name',city=fields->>'city',bio=fields->>'bio' WHERE id=actor;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profil inaccessible' USING ERRCODE='42501'; END IF;
  IF photo_key IS NOT NULL THEN
    INSERT INTO public.photos(id,mime,object_path,profile_id)
    VALUES(photo_key,'image/jpeg',public.secondmain_check_uploaded_photo(photo_key,actor),actor)
    ON CONFLICT(profile_id) DO UPDATE SET id=EXCLUDED.id,mime=EXCLUDED.mime,object_path=EXCLUDED.object_path;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_update_profile(jsonb,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_update_profile(jsonb,uuid) TO authenticated;

CREATE FUNCTION public.secondmain_seller_profile(seller_key uuid)
RETURNS TABLE(display_name text,city text,bio text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$
  SELECT u.display_name::text,u.city::text,u.bio::text FROM public.users u
  WHERE auth.uid() IS NOT NULL AND u.id=seller_key AND EXISTS (
    SELECT FROM public.listings l WHERE l.owner_id=u.id AND l.deleted_at IS NULL
  );
$$;
REVOKE ALL ON FUNCTION public.secondmain_seller_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_seller_profile(uuid) TO authenticated;

COMMIT;
