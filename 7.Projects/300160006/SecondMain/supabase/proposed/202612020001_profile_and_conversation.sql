-- Lot 1. Préparé après audit MCP. À appliquer seulement après autorisation.
BEGIN;

CREATE POLICY secondmain_profile_owner_read ON public.users
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));

CREATE POLICY secondmain_profile_owner_update ON public.users
  FOR UPDATE TO authenticated USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

GRANT SELECT (id, first_name, last_name, display_name, city, bio) ON public.users TO authenticated;
GRANT UPDATE (first_name, last_name, display_name, city, bio) ON public.users TO authenticated;

CREATE FUNCTION public.secondmain_start_conversation(listing_key bigint)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  buyer uuid := auth.uid();
  seller uuid;
  thread uuid;
BEGIN
  IF buyer IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Connexion requise.';
  END IF;

  SELECT l.owner_id INTO seller
  FROM public.listings AS l
  WHERE l.id = listing_key AND l.deleted_at IS NULL AND l.status = 'available'
  FOR SHARE;

  IF seller IS NULL OR seller = buyer THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Annonce indisponible.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.blocks b
    WHERE (b.actor_id = buyer AND b.target_id = seller)
       OR (b.actor_id = seller AND b.target_id = buyer)
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'La messagerie est indisponible avec cette personne.';
  END IF;

  INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id)
  VALUES (pg_catalog.gen_random_uuid(), listing_key, buyer, seller)
  ON CONFLICT (listing_id, buyer_id) DO NOTHING
  RETURNING id INTO thread;

  IF thread IS NULL THEN
    SELECT c.id INTO STRICT thread
    FROM public.conversations c WHERE c.listing_id = listing_key AND c.buyer_id = buyer;
  END IF;

  INSERT INTO public.conversation_participants (conversation_id, user_id)
  VALUES (thread, buyer), (thread, seller)
  ON CONFLICT (conversation_id, user_id) DO NOTHING;

  RETURN thread;
END;
$function$;

REVOKE ALL ON FUNCTION public.secondmain_start_conversation(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_start_conversation(bigint) TO authenticated;

COMMIT;
