CREATE TABLE public.community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE,
  comment_id uuid REFERENCES public.community_comments(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT '' CHECK (char_length(reason) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT community_reports_one_target CHECK (num_nonnulls(post_id, comment_id) = 1)
);
CREATE INDEX community_reports_reporter_id_idx ON public.community_reports (reporter_id);
CREATE INDEX community_reports_post_id_idx ON public.community_reports (post_id);
CREATE INDEX community_reports_comment_id_idx ON public.community_reports (comment_id);
CREATE INDEX community_reports_created_at_idx ON public.community_reports (created_at DESC, id);
GRANT SELECT, INSERT, DELETE ON public.community_reports TO authenticated;
GRANT ALL ON public.community_reports TO service_role;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_reports_create ON public.community_reports
  FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());
CREATE POLICY community_reports_read ON public.community_reports
  FOR SELECT TO authenticated
  USING (reporter_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY community_reports_close ON public.community_reports
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.community_blocks (
  blocker_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT community_blocks_not_self CHECK (blocker_id <> blocked_id)
);
CREATE INDEX community_blocks_blocked_id_idx ON public.community_blocks (blocked_id);
GRANT SELECT, INSERT, DELETE ON public.community_blocks TO authenticated;
GRANT ALL ON public.community_blocks TO service_role;
ALTER TABLE public.community_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_blocks_own_read ON public.community_blocks
  FOR SELECT TO authenticated USING (blocker_id = auth.uid());
CREATE POLICY community_blocks_own_create ON public.community_blocks
  FOR INSERT TO authenticated WITH CHECK (blocker_id = auth.uid());
CREATE POLICY community_blocks_own_delete ON public.community_blocks
  FOR DELETE TO authenticated USING (blocker_id = auth.uid());