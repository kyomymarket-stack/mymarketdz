-- Add recovery_sent_at column to orders table for abandoned cart recovery tracking
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recovery_sent_at" TIMESTAMP WITH TIME ZONE;

-- Add index for performance when filtering by recovery status
CREATE INDEX IF NOT EXISTS idx_orders_recovery_sent_at ON "orders"("recovery_sent_at");
