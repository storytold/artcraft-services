use std::marker::PhantomData;

use chrono::{DateTime, Utc};
use sqlx::{Executor, MySql};

use enums::by_table::user_spend_events::payment_event_type::PaymentEventType;
use enums::by_table::user_spend_events::payment_source::PaymentSource;
use enums::common::payments_namespace::PaymentsNamespace;
use tokens::tokens::user_spend_events::UserSpendEventToken;
use tokens::tokens::user_subscriptions::UserSubscriptionToken;
use tokens::tokens::users::UserToken;
use tokens::tokens::wallet_ledger_entries::WalletLedgerEntryToken;

/// Arguments for [`insert_user_spend_event`].
///
/// Pass an already-open transaction or connection as `mysql_executor` (e.g.
/// `&mut *transaction`) so the spend-event row lands in the SAME transaction as
/// the wallet credit it accompanies. The function mints the
/// [`UserSpendEventToken`] itself.
pub struct InsertUserSpendEventArgs<'e, 'c, E>
where
  E: 'e + Executor<'c, Database = MySql>,
{
  pub payments_namespace: PaymentsNamespace,

  /// Who paid. `None` only when we genuinely can't attribute the money yet.
  pub maybe_user_token: Option<&'e UserToken>,

  pub event_type: PaymentEventType,

  /// Signed USD cents: positive for purchases, negative for refunds/chargebacks,
  /// zero for non-revenue events (e.g. annual monthly refills).
  pub amount_usd_cents: i64,

  /// Credits this payment granted, if any (matches the wallet credit).
  pub maybe_credits_granted: Option<u32>,

  /// The subscription this payment belongs to, if any.
  pub maybe_user_subscription_token: Option<&'e UserSubscriptionToken>,

  /// The wallet ledger entry this payment produced, if any. Ties a dollar event
  /// to its credit effect.
  pub maybe_wallet_ledger_entry_token: Option<&'e WalletLedgerEntryToken>,

  pub payment_source: PaymentSource,

  /// The dedup anchor: the Stripe object id (invoice / payment_intent / refund).
  /// For Stripe payments this is ALWAYS set — it's what makes a replayed webhook
  /// idempotent (see `uq_source_object` and the `ON DUPLICATE KEY UPDATE` below).
  /// `None` is only for manual/sourceless rows, which intentionally never dedup.
  pub maybe_source_object_id: Option<&'e str>,

  pub maybe_stripe_customer_id: Option<&'e str>,
  pub maybe_stripe_invoice_id: Option<&'e str>,
  pub maybe_stripe_payment_intent_id: Option<&'e str>,
  pub maybe_stripe_charge_id: Option<&'e str>,
  pub maybe_stripe_event_id: Option<&'e str>,

  /// Stripe livemode.
  pub is_production: bool,

  /// When the money actually moved (Stripe settlement time), NOT ingest time.
  pub payment_occurred_at: DateTime<Utc>,

  pub mysql_executor: E,
  pub phantom: PhantomData<&'c E>,
}

/// Insert one `user_spend_events` row, idempotently.
///
/// A payment that was already recorded collides on `uq_source_object (payment_source,
/// source_object_id)`. That is reported as `Ok(false)` rather than an error, and callers that
/// changed a wallet for this payment MUST undo that change (see `rollback_to_fulfillment_savepoint`),
/// because a second event for the same payment (a distinct Stripe event id, or a replay) must not
/// grant anything twice. (Manual rows with a `NULL` source_object_id are exempt and always insert,
/// since MySQL treats each `NULL` in a unique index as distinct.)
///
/// Returns `Ok(true)` when the row was inserted.
///
/// Compile-time-checked via `sqlx::query!` against the offline `.sqlx` cache
/// (regenerate with `cargo sqlx prepare` after schema changes).
pub async fn insert_user_spend_event<'e, 'c: 'e, E>(
  args: InsertUserSpendEventArgs<'e, 'c, E>,
) -> Result<bool, sqlx::Error>
where
  E: 'e + Executor<'c, Database = MySql>,
{
  let token = UserSpendEventToken::generate();

  let result = sqlx::query!(
    r#"
INSERT INTO user_spend_events
SET
  token = ?,
  payments_namespace = ?,
  maybe_user_token = ?,
  event_type = ?,
  amount_usd_cents = ?,
  maybe_credits_granted = ?,
  maybe_user_subscription_token = ?,
  maybe_wallet_ledger_entry_token = ?,
  payment_source = ?,
  source_object_id = ?,
  maybe_stripe_customer_id = ?,
  maybe_stripe_invoice_id = ?,
  maybe_stripe_payment_intent_id = ?,
  maybe_stripe_charge_id = ?,
  maybe_stripe_event_id = ?,
  is_production = ?,
  payment_occurred_at = ?
    "#,
    token.as_str(),
    args.payments_namespace.to_str(),
    args.maybe_user_token.map(|t| t.as_str()),
    args.event_type.to_str(),
    args.amount_usd_cents,
    args.maybe_credits_granted,
    args.maybe_user_subscription_token.map(|t| t.as_str()),
    args.maybe_wallet_ledger_entry_token.map(|t| t.as_str()),
    args.payment_source.to_str(),
    args.maybe_source_object_id,
    args.maybe_stripe_customer_id,
    args.maybe_stripe_invoice_id,
    args.maybe_stripe_payment_intent_id,
    args.maybe_stripe_charge_id,
    args.maybe_stripe_event_id,
    args.is_production,
    args.payment_occurred_at,
  )
    .execute(args.mysql_executor)
    .await;

  match result {
    Ok(_) => Ok(true),
    Err(err) if is_duplicate_payment(&err) => Ok(false),
    Err(err) => Err(err),
  }
}

/// The savepoint that fulfillment transactions take before they change a wallet.
const FULFILLMENT_SAVEPOINT: &str = "payment_fulfillment";

/// Take a savepoint before changing a wallet for a payment, so that the change can be undone if
/// the payment turns out to have been recorded already.
pub async fn set_fulfillment_savepoint(
  transaction: &mut sqlx::Transaction<'_, MySql>,
) -> Result<(), sqlx::Error> {
  sqlx::query(&format!("SAVEPOINT {}", FULFILLMENT_SAVEPOINT))
      .execute(&mut **transaction)
      .await?;
  Ok(())
}

/// Undo everything since `set_fulfillment_savepoint`.
pub async fn rollback_to_fulfillment_savepoint(
  transaction: &mut sqlx::Transaction<'_, MySql>,
) -> Result<(), sqlx::Error> {
  sqlx::query(&format!("ROLLBACK TO SAVEPOINT {}", FULFILLMENT_SAVEPOINT))
      .execute(&mut **transaction)
      .await?;
  Ok(())
}

fn is_duplicate_payment(err: &sqlx::Error) -> bool {
  err.as_database_error()
      .map(|db_err| db_err.is_unique_violation())
      .unwrap_or(false)
}
