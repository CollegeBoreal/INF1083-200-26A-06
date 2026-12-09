-- Catalogue seulement. Exécuter dans l’éditeur SQL du projet à auditer.
BEGIN TRANSACTION READ ONLY;

SELECT n.nspname AS schema, c.relname AS table_name, c.relrowsecurity AS rls_enabled,
       c.relforcerowsecurity AS rls_forced
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind IN ('r','p')
  AND (n.nspname = 'public' OR (n.nspname = 'storage' AND c.relname = 'objects'))
ORDER BY 1, 2;

SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' OR (schemaname = 'storage' AND tablename = 'objects')
ORDER BY 1, 2, 3;

SELECT table_schema, table_name, grantee, privilege_type
FROM information_schema.table_privileges
WHERE grantee IN ('PUBLIC','anon','authenticated')
  AND (table_schema = 'public' OR (table_schema = 'storage' AND table_name = 'objects'))
ORDER BY 1, 2, 3, 4;

SELECT c.relname AS table_name, con.conname, con.contype,
       pg_get_constraintdef(con.oid) AS definition, con.convalidated
FROM pg_constraint con JOIN pg_class c ON c.oid = con.conrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
ORDER BY 1, 2;

SELECT tablename, indexname, indexdef
FROM pg_indexes WHERE schemaname = 'public' ORDER BY 1, 2;

SELECT id, public, file_size_limit, allowed_mime_types FROM storage.buckets ORDER BY id;

SELECT pubname, schemaname, tablename FROM pg_publication_tables
WHERE pubname = 'supabase_realtime' ORDER BY 2, 3;

SELECT p.proname, pg_get_function_identity_arguments(p.oid) AS arguments, p.prosecdef AS security_definer,
       has_function_privilege('anon',p.oid,'EXECUTE') AS anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_execute
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.prokind = 'f' ORDER BY 1, 2;

ROLLBACK;
