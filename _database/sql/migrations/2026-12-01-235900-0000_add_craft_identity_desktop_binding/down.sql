-- noinspection SqlDialectInspectionForFile
-- noinspection SqlNoDataSourceInspectionForFile
-- noinspection SqlResolveForFile

-- The old gateway cannot check ArtCraft ID. Invalidate its desktop credentials
-- and pending redemptions before removing their binding.
UPDATE user_sessions SET deleted_at = NOW()
WHERE maybe_craft_session_digest IS NOT NULL AND deleted_at IS NULL;

UPDATE user_login_challenges SET expires_at = NOW()
WHERE maybe_craft_session_digest IS NOT NULL AND expires_at > NOW();

ALTER TABLE user_sessions DROP COLUMN maybe_craft_session_digest;
ALTER TABLE user_login_challenges DROP COLUMN maybe_craft_session_digest;
