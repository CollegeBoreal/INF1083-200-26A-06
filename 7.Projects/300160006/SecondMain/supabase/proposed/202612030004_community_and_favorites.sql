BEGIN;

-- Les favoris et les publications enregistrées restent propres à chaque compte.
GRANT SELECT, INSERT, DELETE ON public.favorites, public.saved_posts TO authenticated;
CREATE POLICY secondmain_favorites_owner ON public.favorites TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY secondmain_saved_posts_owner ON public.saved_posts TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
GRANT SELECT ON public.posts, public.comments TO authenticated;
GRANT INSERT (author_id,body,topic,advice_requested),
      UPDATE (body,topic,advice_requested,deleted_at) ON public.posts TO authenticated;
GRANT INSERT (author_id,post_id,body) ON public.comments TO authenticated;
GRANT USAGE ON SEQUENCE public.posts_id_seq, public.comments_id_seq TO authenticated;
CREATE POLICY secondmain_posts_read ON public.posts FOR SELECT TO authenticated USING (deleted_at IS NULL OR author_id = (SELECT auth.uid()));
CREATE POLICY secondmain_posts_insert ON public.posts FOR INSERT TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()));
CREATE POLICY secondmain_posts_update ON public.posts FOR UPDATE TO authenticated
  USING (author_id = (SELECT auth.uid())) WITH CHECK (author_id = (SELECT auth.uid()));
CREATE POLICY secondmain_comments_read ON public.comments FOR SELECT TO authenticated USING (EXISTS (SELECT FROM public.posts p WHERE p.id=post_id AND p.deleted_at IS NULL));
CREATE POLICY secondmain_comments_insert ON public.comments FOR INSERT TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()) AND EXISTS (
    SELECT FROM public.posts p WHERE p.id = post_id AND p.deleted_at IS NULL
  ));

GRANT SELECT, INSERT, DELETE ON public.reactions TO authenticated;
CREATE POLICY secondmain_reactions_owner ON public.reactions TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Le fil expose des totaux et des noms publics, sans exposer l'identité des autres réactions.
CREATE FUNCTION public.secondmain_community_feed()
RETURNS TABLE(id bigint, author_id uuid, author text, body text, topic text,
              created_at timestamptz, likes bigint, liked boolean, saved boolean,
              advice_requested boolean, comments text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT p.id, p.author_id, u.display_name::text, p.body::text, p.topic, p.created_at,
    (SELECT count(*) FROM public.reactions r WHERE r.post_id = p.id),
    EXISTS (SELECT FROM public.reactions r WHERE r.post_id = p.id AND r.user_id = auth.uid()),
    EXISTS (SELECT FROM public.saved_posts s WHERE s.post_id = p.id AND s.user_id = auth.uid()),
    p.advice_requested,
    ARRAY(SELECT cu.display_name || ' · ' || c.body FROM public.comments c
          JOIN public.users cu ON cu.id = c.author_id WHERE c.post_id = p.id
          ORDER BY c.id DESC LIMIT 100)
  FROM public.posts p JOIN public.users u ON u.id = p.author_id
  WHERE auth.uid() IS NOT NULL AND p.deleted_at IS NULL
  ORDER BY p.id DESC LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.secondmain_community_feed() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.secondmain_community_feed() TO authenticated;

COMMIT;

