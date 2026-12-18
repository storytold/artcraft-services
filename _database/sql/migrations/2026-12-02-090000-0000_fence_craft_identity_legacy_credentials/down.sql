-- Reverting this column restores legacy credential writes. The cutover runbook requires
-- supported credential ownership checks before reverting a gateway that uses this fence.
ALTER TABLE users DROP COLUMN craft_identity_legacy_credentials_fenced;
