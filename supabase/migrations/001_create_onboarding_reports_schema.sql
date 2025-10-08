/*
  # Mailmodo Onboarding Monthly Reports Schema

  ## Overview
  This migration creates the complete database schema for manually tracking onboarding metrics
  on a per-Onboarding Manager (OB), per-month basis. All metrics are entered manually by OBs
  and validated before submission.

  ## New Tables

  ### onboarding_managers
  Stores the list of Onboarding Managers who submit monthly reports.
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Full name of the OB
  - `email` (text, unique) - Email address (optional for identification)
  - `created_at` (timestamptz) - Record creation timestamp

  ### onboarding_reports
  Stores monthly reports with explicit columns for each metric (30+ fields).
  Manual entry approach ensures data quality and enables easy querying/aggregation.

  #### Core Metrics (Counts + MRR pairs)
  - Customers on 1st of month: count + mrr
  - Churned customers: count + mrr
  - Moved out customers: count + mrr
  - New customers: count + mrr
  - Came and churned: count + mrr
  - Expansions: count + mrr_delta
  - Downgrades: count + mrr_delta
  - New one-time: count + amount
  - One-time related: various counts and amounts
  - Handovers: multiple tracking periods (completed, last 3m, churned within 3m)

  #### Operational Metrics
  - Average days from first revenue to first campaign
  - Support ticket counts (open, created in month)

  #### Metadata and Audit
  - `state` - draft | submitted (locks report after submission)
  - `notes` - Free text for additional context
  - `attachments` - JSONB array of uploaded file references
  - `raw_lists` - JSONB for storing detailed customer lists if needed
  - `audit` - JSONB append-only log of all changes (who, when, what changed)
  - Timestamps for creation, updates, save, and submission

  ## Security
  - No RLS policies as this is an internal tool without authentication
  - All users can view, create, update, and delete any report
  - Audit trail maintains accountability through logged changes

  ## Indexes
  - Primary composite unique index on (ob_id, year, month)
  - Additional indexes on state and date fields for dashboard queries
*/

-- Create onboarding_managers table
CREATE TABLE IF NOT EXISTS onboarding_managers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Create onboarding_reports table with explicit metric columns
CREATE TABLE IF NOT EXISTS onboarding_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ob_id uuid NOT NULL REFERENCES onboarding_managers(id) ON DELETE CASCADE,
  year int NOT NULL CHECK (year >= 2020 AND year <= 2100),
  month int NOT NULL CHECK (month >= 1 AND month <= 12),

  -- Customers on 1st of month
  customers_on_1st_count int DEFAULT 0 CHECK (customers_on_1st_count >= 0),
  customers_on_1st_mrr numeric(12,2) DEFAULT 0 CHECK (customers_on_1st_mrr >= 0),

  -- Churned customers
  churned_count int DEFAULT 0 CHECK (churned_count >= 0),
  churned_mrr numeric(12,2) DEFAULT 0 CHECK (churned_mrr >= 0),

  -- Moved out customers
  moved_out_count int DEFAULT 0 CHECK (moved_out_count >= 0),
  moved_out_mrr numeric(12,2) DEFAULT 0 CHECK (moved_out_mrr >= 0),

  -- New customers
  new_customers_count int DEFAULT 0 CHECK (new_customers_count >= 0),
  new_customers_mrr numeric(12,2) DEFAULT 0 CHECK (new_customers_mrr >= 0),

  -- Came and churned (same month)
  came_and_churned_count int DEFAULT 0 CHECK (came_and_churned_count >= 0),
  came_and_churned_mrr numeric(12,2) DEFAULT 0 CHECK (came_and_churned_mrr >= 0),

  -- Expansions (MRR increases)
  expansions_count int DEFAULT 0 CHECK (expansions_count >= 0),
  expansions_mrr_delta numeric(12,2) DEFAULT 0 CHECK (expansions_mrr_delta >= 0),

  -- Downgrades (MRR decreases)
  downgrades_count int DEFAULT 0 CHECK (downgrades_count >= 0),
  downgrades_mrr_delta numeric(12,2) DEFAULT 0 CHECK (downgrades_mrr_delta >= 0),

  -- New one-time customers
  new_one_time_count int DEFAULT 0 CHECK (new_one_time_count >= 0),
  new_one_time_amount numeric(12,2) DEFAULT 0 CHECK (new_one_time_amount >= 0),

  -- One-time to recurring conversion
  moved_one_time_to_recurring_count int DEFAULT 0 CHECK (moved_one_time_to_recurring_count >= 0),

  -- One-time to churn
  one_time_to_churn_count int DEFAULT 0 CHECK (one_time_to_churn_count >= 0),
  one_time_to_churn_amount numeric(12,2) DEFAULT 0 CHECK (one_time_to_churn_amount >= 0),

  -- Handovers completed this month
  handovers_completed_count int DEFAULT 0 CHECK (handovers_completed_count >= 0),
  handovers_completed_mrr numeric(12,2) DEFAULT 0 CHECK (handovers_completed_mrr >= 0),

  -- Handovers in last 3 months
  handovers_last_3m_count int DEFAULT 0 CHECK (handovers_last_3m_count >= 0),
  handovers_last_3m_mrr numeric(12,2) DEFAULT 0 CHECK (handovers_last_3m_mrr >= 0),

  -- Churned within 3 months of handover
  churned_within_3m_of_handover_count int DEFAULT 0 CHECK (churned_within_3m_of_handover_count >= 0),
  churned_within_3m_of_handover_mrr numeric(12,2) DEFAULT 0 CHECK (churned_within_3m_of_handover_mrr >= 0),

  -- Average days metrics
  avg_days_first_revenue_to_first_campaign numeric(8,2) DEFAULT NULL CHECK (avg_days_first_revenue_to_first_campaign >= 0 OR avg_days_first_revenue_to_first_campaign IS NULL),
  avg_days_sample_size int DEFAULT 0 CHECK (avg_days_sample_size >= 0),

  -- Support ticket metrics
  open_support_tickets_count int DEFAULT 0 CHECK (open_support_tickets_count >= 0),
  tickets_created_in_month_count int DEFAULT 0 CHECK (tickets_created_in_month_count >= 0),

  -- Derived/computed fields (optional, can be calculated on-demand)
  accounts_as_of_next_month_count int DEFAULT NULL,
  accounts_as_of_next_month_mrr numeric(12,2) DEFAULT NULL,

  -- Free text and attachments
  notes text DEFAULT '',
  attachments jsonb DEFAULT '[]'::jsonb,

  -- Raw data storage for drilldown
  raw_lists jsonb DEFAULT '{}'::jsonb,

  -- Report state management
  state text DEFAULT 'draft' CHECK (state IN ('draft', 'submitted')),
  saved_at timestamptz,
  submitted_at timestamptz,

  -- Audit trail
  audit jsonb DEFAULT '[]'::jsonb,

  -- Timestamps
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  -- Ensure one report per OB per month
  UNIQUE(ob_id, year, month)
);

-- Create indexes for query performance
CREATE INDEX IF NOT EXISTS idx_onboarding_reports_ob_id ON onboarding_reports(ob_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_reports_year_month ON onboarding_reports(year, month);
CREATE INDEX IF NOT EXISTS idx_onboarding_reports_state ON onboarding_reports(state);
CREATE INDEX IF NOT EXISTS idx_onboarding_reports_submitted_at ON onboarding_reports(submitted_at);

-- Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at on row changes
DROP TRIGGER IF EXISTS update_onboarding_reports_updated_at ON onboarding_reports;
CREATE TRIGGER update_onboarding_reports_updated_at
  BEFORE UPDATE ON onboarding_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add helpful comments on tables
COMMENT ON TABLE onboarding_managers IS 'List of Onboarding Managers who submit monthly reports';
COMMENT ON TABLE onboarding_reports IS 'Monthly reports with manually entered onboarding metrics per OB';
COMMENT ON COLUMN onboarding_reports.state IS 'Report state: draft (editable) or submitted (locked for non-admins)';
COMMENT ON COLUMN onboarding_reports.audit IS 'Append-only log of changes: [{by, at, action, changes}]';
COMMENT ON COLUMN onboarding_reports.attachments IS 'Array of uploaded files: [{path, name, size, uploaded_at}]';
