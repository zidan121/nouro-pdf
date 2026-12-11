-- Add anonymous guest-session ownership without rewriting the original migration.
-- Existing registered-user records remain valid because guest_session_id is NULL.
ALTER TABLE documents
    ALTER COLUMN user_id DROP NOT NULL,
    ADD COLUMN guest_session_id UUID,
    ADD CONSTRAINT documents_single_owner CHECK (
        (user_id IS NOT NULL) <> (guest_session_id IS NOT NULL)
    );

ALTER TABLE processing_jobs
    ALTER COLUMN user_id DROP NOT NULL,
    ADD COLUMN guest_session_id UUID,
    ADD CONSTRAINT jobs_single_owner CHECK (
        (user_id IS NOT NULL) <> (guest_session_id IS NOT NULL)
    );

CREATE INDEX IF NOT EXISTS idx_documents_guest_created
    ON documents(guest_session_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_guest_created
    ON processing_jobs(guest_session_id, created_at DESC);
