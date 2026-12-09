-- Lot 2. Provisionne le profil des nouveaux comptes sans modifier l’historique.
BEGIN;

CREATE FUNCTION public.secondmain_create_profile_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  given_name text := left(trim(coalesce(NEW.raw_user_meta_data->>'first_name','')),60);
  family_name text := left(trim(coalesce(NEW.raw_user_meta_data->>'last_name','')),60);
BEGIN
  IF given_name = '' THEN given_name := 'Membre'; END IF;
  INSERT INTO public.users (id, first_name, last_name, display_name)
  VALUES (NEW.id, given_name, family_name, trim(given_name || ' ' || family_name))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.secondmain_create_profile_on_signup() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER secondmain_create_profile_on_signup
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.secondmain_create_profile_on_signup();

COMMIT;
