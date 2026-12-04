BEGIN;

-- Le contrôle préalable Storage précède la disponibilité des métadonnées finales.
ALTER POLICY secondmain_upload_jpeg ON storage.objects TO authenticated
WITH CHECK (bucket_id='secondmain-photos'
  AND name ~ ('^' || (SELECT auth.uid())::text || '/[0-9a-f-]{36}\.jpg$'));

UPDATE storage.buckets SET
  file_size_limit=least(coalesce(file_size_limit,4194304),4194304),
  allowed_mime_types=coalesce(allowed_mime_types,ARRAY['image/jpeg','image/png','image/webp'])
WHERE id='secondmain-photos' AND NOT public;

-- Le propriétaire peut recevoir la réponse de transfert pour son nouveau fichier.
CREATE POLICY secondmain_uploaded_owner_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id='secondmain-photos'
  AND name ~ ('^' || (SELECT auth.uid())::text || '/[0-9a-f-]{36}\.jpg$'));

COMMIT;
