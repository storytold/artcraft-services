use std::time::Duration;

use log::{info, warn};
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::{
  list_due_generation_charges, GenerationChargeRecovery, ListDueGenerationChargesArgs,
};
use mysql_queries::queries::wallets::refund::refund_unregistered_generation_charge::refund_unregistered_generation_charge;
use sqlx::MySqlPool;

use crate::job_dependencies::JobDependencies;
use crate::with_deadline::{with_deadline, DATABASE_DEADLINE};

const RECOVERY_INTERVAL: Duration = Duration::from_secs(15);

pub async fn recover_generation_charges(deps: &JobDependencies) {
  while !deps.application_shutdown.get() {
    if let Err(err) = with_deadline(
      "pending generation charge recovery",
      DATABASE_DEADLINE,
      recover_due_generation_charges(&deps.mysql_pool),
    ).await {
      warn!("Unable to scan recoverable generation charges: {err:?}");
    }
    tokio::select! {
      _ = tokio::time::sleep(RECOVERY_INTERVAL) => {}
      _ = deps.shutdown_notify.notified() => {}
    }
  }
}

async fn recover_due_generation_charges(pool: &MySqlPool) -> anyhow::Result<()> {
  let charges = list_due_generation_charges(ListDueGenerationChargesArgs {
    mysql_executor: pool,
  }).await?;
  for charge in &charges {
    match refund_charge(pool, charge).await {
      Ok(true) => info!("Refunded unregistered generation job {}", charge.job_token.as_str()),
      Ok(false) => {}
      Err(err) => warn!("Could not refund unregistered job {}: {err:?}", charge.job_token.as_str()),
    }
  }
  Ok(())
}

async fn refund_charge(pool: &MySqlPool, charge: &GenerationChargeRecovery) -> anyhow::Result<bool> {
  let mut transaction = pool.begin().await?;
  let refunded = refund_unregistered_generation_charge(charge, &mut transaction).await?;
  transaction.commit().await?;
  Ok(refunded)
}
