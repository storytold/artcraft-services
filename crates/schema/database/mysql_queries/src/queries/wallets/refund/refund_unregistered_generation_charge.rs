use sqlx::{MySql, Transaction};

use crate::queries::wallets::generation_charge_recovery::delete_generation_charge_recovery::{
  delete_generation_charge_recovery, DeleteGenerationChargeRecoveryArgs,
};
use crate::queries::wallets::generation_charge_recovery::list_due_generation_charges::GenerationChargeRecovery;

use super::try_to_refund_ledger_entry::try_to_refund_ledger_entry;
use super::wallet_refund_error::WalletRefundError;

/// The recovery row can be claimed once, by job registration or by refund.
/// The caller commits the deletion together with the refund.
pub async fn refund_unregistered_generation_charge(
  charge: &GenerationChargeRecovery,
  transaction: &mut Transaction<'_, MySql>,
) -> Result<bool, WalletRefundError> {
  let claimed = delete_generation_charge_recovery(DeleteGenerationChargeRecoveryArgs {
    job_token: &charge.job_token,
    ledger_entry_token: &charge.ledger_entry_token,
    mysql_executor: &mut **transaction,
  }).await?;
  if claimed {
    try_to_refund_ledger_entry(&charge.ledger_entry_token, transaction).await?;
  }
  Ok(claimed)
}
