# Database Migrations

This directory contains SQL migration files for the Supabase database.

## Running Migrations

### Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of the migration file
4. Run the SQL script

### Using Supabase CLI

If you have the Supabase CLI installed:

```bash
# Apply a migration
supabase db push

# Or apply a specific migration file
supabase migration up migrations/20240101000000_create_training_logs.sql
```

## Migration Files

- `20240101000000_create_training_logs.sql` - Creates the training_logs table with RLS policies

## Migration Naming Convention

Migrations are named using the format: `YYYYMMDDHHMMSS_description.sql`

This ensures migrations run in chronological order.

## Notes

- All migrations are idempotent (can be run multiple times safely)
- Migrations use `IF NOT EXISTS` and `DROP POLICY IF EXISTS` to prevent errors on re-runs
- Row Level Security (RLS) is enabled on all tables for security
