-- noinspection SqlDialectInspectionForFile
-- noinspection SqlNoDataSourceInspectionForFile
-- noinspection SqlResolveForFile

CREATE TABLE generation_charge_recovery (
  job_token VARCHAR(32) NOT NULL,
  ledger_entry_token VARCHAR(32) NOT NULL,
  recover_after DATETIME(6) NOT NULL,
  PRIMARY KEY (job_token),
  INDEX index_recover_after (recover_after)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
