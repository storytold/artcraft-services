-- noinspection SqlDialectInspectionForFile
-- noinspection SqlNoDataSourceInspectionForFile
-- noinspection SqlResolveForFile

ALTER TABLE user_login_challenges ADD COLUMN maybe_craft_session_digest BINARY(32) DEFAULT NULL;
ALTER TABLE user_sessions ADD COLUMN maybe_craft_session_digest BINARY(32) DEFAULT NULL;
