-- Data retention (GDPR storage limitation):
--   * tasks.trashed_at — when a task entered Trash (updated_at changes on any
--     edit, so it cannot tell how long an item has been in Trash);
--   * Trash is purged 30 days after trashed_at, together with the task's files
--     in the "attachments" bucket (path scheme: <user_id>/<task_id>/<file>);
--   * agent logs are kept for 90 days: agent_events, agent_processed_items and
--     decided agent_suggestions. Pending suggestions and approved Jira actions
--     that the agent has not executed yet are never deleted;
--   * agent tokens can no longer read daily_reflections or clarity_sessions.
-- Jobs run daily through pg_cron as the database owner.
BEGIN;

-- ── trashed_at ────────────────────────────────────────────────────────────
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS trashed_at timestamptz;

-- Backfill before the trashed_at trigger exists: updated_at is the best
-- available estimate for items already in Trash. tasks_updated_at is paused
-- for this statement so the backfill does not bump updated_at.
ALTER TABLE public.tasks DISABLE TRIGGER tasks_updated_at;
UPDATE public.tasks SET trashed_at = updated_at WHERE status = 'trash' AND trashed_at IS NULL;
ALTER TABLE public.tasks ENABLE TRIGGER tasks_updated_at;

CREATE OR REPLACE FUNCTION public.set_task_trashed_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.status = 'trash' THEN
    IF TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'trash' THEN
      NEW.trashed_at := now();
    ELSE
      -- Still in Trash: the timestamp is server-owned and cannot be moved.
      NEW.trashed_at := OLD.trashed_at;
    END IF;
  ELSE
    NEW.trashed_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.set_task_trashed_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS tasks_set_trashed_at ON public.tasks;
CREATE TRIGGER tasks_set_trashed_at BEFORE INSERT OR UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_task_trashed_at();

CREATE INDEX IF NOT EXISTS tasks_trashed_at_idx ON public.tasks (trashed_at) WHERE status = 'trash';

-- ── Purge functions (not callable through the Data API) ───────────────────
CREATE OR REPLACE FUNCTION public.purge_expired_trash()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  cutoff timestamptz := now() - interval '30 days';
  storage_ok boolean := true;
  purged integer;
BEGIN
  -- Remove the task's files first. Supabase blocks direct deletes on storage
  -- tables unless storage.allow_delete_query is set for the transaction. If
  -- the delete still fails, tasks that own files are skipped (retried on the
  -- next run) so no file is ever left without its task.
  BEGIN
    PERFORM set_config('storage.allow_delete_query', 'true', true);
    DELETE FROM storage.objects o
      USING public.tasks t
      WHERE t.status = 'trash' AND t.trashed_at < cutoff
        AND o.bucket_id = 'attachments'
        AND o.name LIKE t.user_id::text || '/' || t.id::text || '/%';
  EXCEPTION WHEN OTHERS THEN
    storage_ok := false;
    RAISE WARNING 'purge_expired_trash: attachment cleanup failed: %', SQLERRM;
  END;

  DELETE FROM public.tasks t
    WHERE t.status = 'trash' AND t.trashed_at < cutoff
      AND (storage_ok OR NOT EXISTS (
        SELECT 1 FROM storage.objects o
        WHERE o.bucket_id = 'attachments'
          AND o.name LIKE t.user_id::text || '/' || t.id::text || '/%'));
  GET DIAGNOSTICS purged = ROW_COUNT;
  RETURN purged;
END;
$$;

CREATE OR REPLACE FUNCTION public.purge_old_agent_logs()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE cutoff timestamptz := now() - interval '90 days';
BEGIN
  DELETE FROM public.agent_events WHERE created_at < cutoff;
  DELETE FROM public.agent_processed_items WHERE processed_at < cutoff;
  -- Decided suggestions only. An accepted Jira action is still waiting for
  -- the agent to execute it, so it is kept whatever its age.
  DELETE FROM public.agent_suggestions
    WHERE status <> 'pending'
      AND decided_at < cutoff
      AND NOT (kind = 'jira_issue' AND status = 'accepted');
END;
$$;

REVOKE ALL ON FUNCTION public.purge_expired_trash() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.purge_old_agent_logs() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_trash() TO service_role;
GRANT EXECUTE ON FUNCTION public.purge_old_agent_logs() TO service_role;

-- ── Journal data is off limits to agent tokens ────────────────────────────
-- No MCP tool reads daily reflections or Clarity sessions, but an agent token
-- (Claude, ChatGPT) could still SELECT them through the Data API, since
-- 20261119000000 only made those tables read-only for agents. They may hold
-- health-related notes, so agents cannot read them at all.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['daily_reflections','clarity_sessions'] LOOP
    IF to_regclass(format('public.%I', t)) IS NULL THEN CONTINUE; END IF;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_agent_no_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR SELECT TO authenticated USING (NOT public.is_agent_token())', t || '_agent_no_select', t);
  END LOOP;
END $$;

-- ── Schedules ─────────────────────────────────────────────────────────────
-- pg_cron's control file pins it to pg_catalog (Supabase's documented form);
-- its objects live in the "cron" schema.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

SELECT cron.unschedule(jobid) FROM cron.job
  WHERE jobname IN ('purge-expired-trash', 'purge-old-agent-logs');
SELECT cron.schedule('purge-expired-trash', '15 3 * * *', 'SELECT public.purge_expired_trash()');
SELECT cron.schedule('purge-old-agent-logs', '30 3 * * *', 'SELECT public.purge_old_agent_logs()');

COMMIT;
