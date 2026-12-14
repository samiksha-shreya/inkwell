export const SCHEMA = [
  `CREATE TABLE users (
    id text PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL UNIQUE,
    title text NOT NULL,
    color text NOT NULL
  )`,
  `CREATE TABLE documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id text NOT NULL REFERENCES users(id),
    title text NOT NULL,
    content jsonb NOT NULL,
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    updated_by text NOT NULL REFERENCES users(id)
  )`,
  `CREATE INDEX documents_owner_idx ON documents(owner_id)`,
  // The owner lives on documents, so a share row can only ever be a granted role.
  `CREATE TABLE document_shares (
    document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES users(id),
    role text NOT NULL CHECK (role IN ('viewer', 'editor')),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (document_id, user_id)
  )`,
  `CREATE INDEX document_shares_user_idx ON document_shares(user_id)`,
  `CREATE TABLE document_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    title text NOT NULL,
    content jsonb NOT NULL,
    author_id text NOT NULL REFERENCES users(id),
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX document_versions_doc_idx ON document_versions(document_id, created_at DESC)`,
  `CREATE TABLE presence (
    document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES users(id),
    last_seen timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (document_id, user_id)
  )`,
];
