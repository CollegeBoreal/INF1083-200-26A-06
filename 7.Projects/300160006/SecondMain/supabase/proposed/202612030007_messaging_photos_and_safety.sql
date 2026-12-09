BEGIN;

-- Le destinataire est déterminé côté serveur à partir des participants.
CREATE FUNCTION public.secondmain_thread_peer(thread_key uuid, actor uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$
  SELECT CASE WHEN c.buyer_id=actor THEN c.seller_id ELSE c.buyer_id END
  FROM public.conversations c
  JOIN public.conversation_participants p ON p.conversation_id=c.id AND p.user_id=actor
  WHERE c.id=thread_key AND actor IN (c.buyer_id,c.seller_id);
$$;
REVOKE ALL ON FUNCTION public.secondmain_thread_peer(uuid,uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.secondmain_send_photo(thread_id uuid, message_text text, photo_key uuid)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE peer uuid := public.secondmain_thread_peer(thread_id,actor);
DECLARE saved bigint;
BEGIN
  IF peer IS NULL OR EXISTS (SELECT FROM public.blocks b WHERE (b.actor_id,b.target_id) IN ((actor,peer),(peer,actor))) THEN
    RAISE EXCEPTION 'Conversation indisponible' USING ERRCODE='42501';
  END IF;
  message_text := nullif(btrim(message_text),'');
  IF length(message_text)>2000 THEN RAISE EXCEPTION 'Message trop long' USING ERRCODE='22023'; END IF;
  INSERT INTO public.messages(conversation_id,sender_id,body) VALUES(thread_id,actor,message_text)
    RETURNING id INTO saved;
  INSERT INTO public.photos(id,mime,object_path,message_id)
  VALUES(photo_key,'image/jpeg',public.secondmain_check_uploaded_photo(photo_key,actor),saved);
  RETURN saved;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_send_photo(uuid,text,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_send_photo(uuid,text,uuid) TO authenticated;

CREATE FUNCTION public.secondmain_thread_status(thread_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE peer uuid := public.secondmain_thread_peer(thread_id,actor);
BEGIN
  IF peer IS NULL THEN RAISE EXCEPTION 'Conversation indisponible' USING ERRCODE='42501'; END IF;
  RETURN jsonb_build_object(
    'blockedByMe', EXISTS(SELECT FROM public.blocks WHERE actor_id=actor AND target_id=peer),
    'canSend', NOT EXISTS(SELECT FROM public.blocks b WHERE (b.actor_id,b.target_id) IN ((actor,peer),(peer,actor))),
    'reported', EXISTS(SELECT FROM public.reports WHERE reporter_id=actor AND conversation_id=thread_id)
  );
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_thread_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_thread_status(uuid) TO authenticated;

CREATE FUNCTION public.secondmain_block_thread(thread_id uuid, blocked boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE peer uuid := public.secondmain_thread_peer(thread_id,actor);
BEGIN
  IF peer IS NULL THEN RAISE EXCEPTION 'Conversation indisponible' USING ERRCODE='42501'; END IF;
  IF blocked THEN
    INSERT INTO public.blocks(actor_id,target_id) VALUES(actor,peer) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM public.blocks WHERE actor_id=actor AND target_id=peer;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_block_thread(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_block_thread(uuid,boolean) TO authenticated;

CREATE FUNCTION public.secondmain_report(thread_id uuid, post_key bigint, explanation text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE actor uuid := auth.uid();
DECLARE peer uuid;
BEGIN
  IF actor IS NULL OR num_nonnulls(thread_id,post_key)<>1 THEN
    RAISE EXCEPTION 'Signalement indisponible' USING ERRCODE='42501';
  END IF;
  explanation := btrim(explanation);
  IF explanation IS NULL OR length(explanation) NOT BETWEEN 1 AND 500 THEN
    RAISE EXCEPTION 'La raison doit contenir de 1 à 500 caractères' USING ERRCODE='22023';
  END IF;
  IF thread_id IS NOT NULL THEN
    peer := public.secondmain_thread_peer(thread_id,actor);
    IF peer IS NULL THEN RAISE EXCEPTION 'Conversation indisponible' USING ERRCODE='42501'; END IF;
  ELSIF NOT EXISTS (SELECT FROM public.posts WHERE id=post_key AND author_id<>actor AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'Publication indisponible' USING ERRCODE='42501';
  END IF;
  INSERT INTO public.reports(reporter_id,target_id,post_id,conversation_id,reason)
    VALUES(actor,peer,post_key,thread_id,explanation) ON CONFLICT DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_report(uuid,bigint,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_report(uuid,bigint,text) TO authenticated;

COMMIT;
