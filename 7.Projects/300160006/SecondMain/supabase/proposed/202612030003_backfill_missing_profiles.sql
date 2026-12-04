-- Préparé pour validation et application séparée. Préserve tout profil existant.
BEGIN;

INSERT INTO public.users (id, first_name, last_name, display_name)
SELECT a.id, names.first_name, names.last_name,
       trim(names.first_name || ' ' || names.last_name)
FROM auth.users AS a
CROSS JOIN LATERAL (
  SELECT
    coalesce(nullif(left(trim(a.raw_user_meta_data->>'first_name'), 60), ''), 'Membre') AS first_name,
    coalesce(left(trim(a.raw_user_meta_data->>'last_name'), 60), '') AS last_name
) AS names
WHERE NOT EXISTS (SELECT 1 FROM public.users AS p WHERE p.id = a.id)
ON CONFLICT (id) DO NOTHING;

COMMIT;
