BEGIN;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT (id,user_id,actor_id,kind,read_at,created_at), UPDATE (read_at) ON public.notifications TO authenticated;
CREATE POLICY secondmain_notification_owner_read ON public.notifications FOR SELECT TO authenticated
USING (user_id=(SELECT auth.uid()));
CREATE POLICY secondmain_notification_owner_update ON public.notifications FOR UPDATE TO authenticated
USING (user_id=(SELECT auth.uid())) WITH CHECK (user_id=(SELECT auth.uid()));

CREATE FUNCTION public.secondmain_notifications()
RETURNS TABLE(id bigint,actor text,kind text,read_at timestamptz,created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$
  SELECT n.id,u.display_name::text,n.kind,n.read_at,n.created_at
  FROM public.notifications n JOIN public.users u ON u.id=n.actor_id
  WHERE n.user_id=auth.uid() ORDER BY n.id DESC LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.secondmain_notifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_notifications() TO authenticated;

CREATE FUNCTION public.secondmain_notify_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
BEGIN
  INSERT INTO public.notifications(user_id,actor_id,kind,message_id)
  SELECT p.user_id,NEW.sender_id,'message',NEW.id FROM public.conversation_participants p
  WHERE p.conversation_id=NEW.conversation_id AND p.user_id<>NEW.sender_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_notify_message() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER secondmain_message_notification AFTER INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.secondmain_notify_message();

CREATE FUNCTION public.secondmain_notify_post_activity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE author uuid;
DECLARE advice boolean;
DECLARE actor uuid;
DECLARE event_kind text;
BEGIN
  SELECT p.author_id,p.advice_requested INTO author,advice
  FROM public.posts p WHERE p.id=NEW.post_id AND p.deleted_at IS NULL;
  IF TG_TABLE_NAME='comments' THEN
    actor := NEW.author_id;
    event_kind := CASE WHEN advice THEN 'advice' ELSE 'comment' END;
  ELSE
    actor := NEW.user_id;
    event_kind := 'reaction';
  END IF;
  IF author IS NOT NULL AND author<>actor THEN
    INSERT INTO public.notifications(user_id,actor_id,kind,post_id)
    VALUES(author,actor,event_kind,NEW.post_id);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.secondmain_notify_post_activity() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER secondmain_comment_notification AFTER INSERT ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.secondmain_notify_post_activity();
CREATE TRIGGER secondmain_reaction_notification AFTER INSERT ON public.reactions
FOR EACH ROW EXECUTE FUNCTION public.secondmain_notify_post_activity();

COMMIT;
