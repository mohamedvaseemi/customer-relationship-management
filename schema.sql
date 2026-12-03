CREATE TYPE org_role AS ENUM ('OWNER', 'ADMIN', 'MANAGER', 'SALES_REP');
CREATE TYPE invite_status AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'REVOKED');
CREATE TYPE lifecycle_stage AS ENUM ('LEAD', 'QUALIFIED', 'CUSTOMER', 'CHURNED');
CREATE TYPE deal_status AS ENUM ('OPEN', 'WON', 'LOST');
CREATE TYPE activity_type AS ENUM ('CALL', 'EMAIL', 'MEETING', 'TASK', 'WHATSAPP');
CREATE TYPE entity_type AS ENUM ('CONTACT', 'COMPANY', 'DEAL');

-- MULTI TENANCY & TEAM 

CREATE TABLE organizations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    slug        VARCHAR(100) NOT NULL UNIQUE,
    plan        VARCHAR(30)  NOT NULL DEFAULT 'FREE',
    settings    JSONB        NOT NULL DEFAULT '{"currency": "INR", "timezone": "Asia/Kolkata"}'::jsonb,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE org_members (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id    UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id   UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role      org_role    NOT NULL DEFAULT 'SALES_REP',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, user_id)
);

CREATE TABLE invitations (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id     UUID          NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email      VARCHAR(255)  NOT NULL,
    role       org_role      NOT NULL DEFAULT 'SALES_REP',
    token      VARCHAR(255)  NOT NULL UNIQUE,
    invited_by UUID          REFERENCES users(id) ON DELETE SET NULL,
    status     invite_status NOT NULL DEFAULT 'PENDING',
    expires_at TIMESTAMPTZ   NOT NULL,
    created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 3. CORE CRM (COMPANIES & CONTACTS)
-- ==========================================
CREATE TABLE companies (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id      UUID         NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    website     VARCHAR(255),
    industry    VARCHAR(100),
    size        VARCHAR(50),
    address     JSONB        NOT NULL DEFAULT '{}'::jsonb,
    owner_id    UUID         REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ
);

CREATE TABLE contacts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID            NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    company_id      UUID            REFERENCES companies(id) ON DELETE SET NULL,
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100),
    email           VARCHAR(255),
    phone           VARCHAR(30),
    lead_source     VARCHAR(50)     DEFAULT 'MANUAL',
    lifecycle_stage lifecycle_stage NOT NULL DEFAULT 'LEAD',
    assigned_to     UUID            REFERENCES users(id) ON DELETE SET NULL,
    tags            TEXT[]          NOT NULL DEFAULT '{}',
    custom_fields   JSONB           NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);


-- ==========================================
-- 4. SALES PIPELINE & DEALS
-- ==========================================
CREATE TABLE pipelines (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id     UUID         NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name       VARCHAR(120) NOT NULL,
    is_default BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE pipeline_stages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID         NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    pipeline_id     UUID         NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    position        INT          NOT NULL,
    win_probability INT          NOT NULL DEFAULT 0 CHECK (win_probability BETWEEN 0 AND 100),
    UNIQUE (pipeline_id, position)
);

CREATE TABLE deals (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID           NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title               VARCHAR(200)   NOT NULL,
    contact_id          UUID           REFERENCES contacts(id) ON DELETE SET NULL,
    company_id          UUID           REFERENCES companies(id) ON DELETE SET NULL,
    pipeline_id         UUID           NOT NULL REFERENCES pipelines(id) ON DELETE RESTRICT,
    stage_id            UUID           NOT NULL REFERENCES pipeline_stages(id) ON DELETE RESTRICT,
    amount              NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (amount >= 0),
    currency            CHAR(3)        NOT NULL DEFAULT 'INR',
    status              deal_status    NOT NULL DEFAULT 'OPEN',
    lost_reason         TEXT,
    expected_close_date DATE,
    assigned_to         UUID           REFERENCES users(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);


-- ==========================================
-- 5. ACTIVITIES & NOTES
-- ==========================================
CREATE TABLE activities (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id       UUID          NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    type         activity_type NOT NULL,
    subject      VARCHAR(200)  NOT NULL,
    description  TEXT,
    contact_id   UUID          REFERENCES contacts(id) ON DELETE CASCADE,
    deal_id      UUID          REFERENCES deals(id) ON DELETE SET NULL,
    assigned_to  UUID          REFERENCES users(id) ON DELETE SET NULL,
    due_at       TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE notes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id      UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    entity_type entity_type NOT NULL,
    entity_id   UUID        NOT NULL,
    body        TEXT        NOT NULL,
    created_by  UUID        REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 6. WEBSITE API KEYS & AUDIT LOGS
-- ==========================================
CREATE TABLE api_keys (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id       UUID         NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name         VARCHAR(100) NOT NULL,
    key_hash     TEXT         NOT NULL UNIQUE,
    scopes       TEXT[]       NOT NULL DEFAULT '{leads:write}',
    last_used_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id      UUID        NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    actor_id    UUID        REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(50) NOT NULL,
    entity_type entity_type NOT NULL,
    entity_id   UUID        NOT NULL,
    old_data    JSONB,
    new_data    JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 7. PRODUCTION INDEXES
-- ==========================================
-- Prevent duplicate active contact emails within the same organization
CREATE UNIQUE INDEX idx_contacts_org_email_active
    ON contacts (org_id, email)
    WHERE deleted_at IS NULL AND email IS NOT NULL;

-- Fast tenant-scoped lookups
CREATE INDEX idx_contacts_org_assigned ON contacts (org_id, assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_org_stage       ON deals (org_id, stage_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_org_assigned    ON deals (org_id, assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_activities_org_due    ON activities (org_id, assigned_to, due_at) WHERE completed_at IS NULL;
CREATE INDEX idx_notes_entity          ON notes (org_id, entity_type, entity_id);
CREATE INDEX idx_audit_logs_org_time   ON audit_logs (org_id, created_at DESC);

-- GIN indexes for searching inside JSONB custom_fields and TEXT[] tags
CREATE INDEX idx_contacts_custom_fields ON contacts USING GIN (custom_fields);
CREATE INDEX idx_contacts_tags          ON contacts USING GIN (tags);