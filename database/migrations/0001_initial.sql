CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name VARCHAR(120),
    role VARCHAR(30) NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A document belongs either to a registered user or to an anonymous guest session.
-- Guest sessions are the default access path; user_id remains nullable for optional accounts.
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    guest_session_id UUID,
    original_name TEXT NOT NULL,
    storage_key TEXT NOT NULL UNIQUE,
    mime_type VARCHAR(150) NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT documents_single_owner CHECK (
        (user_id IS NOT NULL) <> (guest_session_id IS NOT NULL)
    )
);

CREATE TABLE IF NOT EXISTS processing_jobs (
    id UUID PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    guest_session_id UUID,
    document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
    tool VARCHAR(80) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'queued'
        CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'cancelled', 'expired')),
    options JSONB NOT NULL DEFAULT '{}'::jsonb,
    output_key TEXT,
    error_code VARCHAR(80),
    error_message TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    CONSTRAINT jobs_single_owner CHECK (
        (user_id IS NOT NULL) <> (guest_session_id IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_documents_user_created
    ON documents(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_guest_created
    ON documents(guest_session_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_status_created
    ON processing_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_jobs_user_created
    ON processing_jobs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_guest_created
    ON processing_jobs(guest_session_id, created_at DESC);
