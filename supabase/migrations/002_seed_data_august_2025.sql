/*
  # Seed Data for August 2025

  ## Purpose
  Creates sample Onboarding Managers and their monthly reports for August 2025.
  Includes a mix of draft and submitted reports with realistic metric values.

  ## Sample Data
  - 5 Onboarding Managers
  - Reports for August 2025:
    - 2 submitted reports (with complete data)
    - 2 draft reports (partial data)
    - 1 OB with no report yet

  This seed data enables immediate testing of:
  - Report editor (view/edit draft reports)
  - Consolidated dashboard (aggregates submitted reports)
  - CSV export functionality
  - Audit history display
*/

-- Insert sample Onboarding Managers
INSERT INTO onboarding_managers (id, name, email, created_at) VALUES
  ('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'Sarah Chen', 'sarah.chen@mailmodo.com', '2025-01-15 10:00:00+00'),
  ('b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e', 'Michael Rodriguez', 'michael.rodriguez@mailmodo.com', '2025-01-20 10:00:00+00'),
  ('c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f', 'Priya Sharma', 'priya.sharma@mailmodo.com', '2025-02-01 10:00:00+00'),
  ('d4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a', 'James Wilson', 'james.wilson@mailmodo.com', '2025-02-10 10:00:00+00'),
  ('e5f6a7b8-c9d0-4e1f-2a3b-4c5d6e7f8a9b', 'Aisha Patel', 'aisha.patel@mailmodo.com', '2025-03-01 10:00:00+00')
ON CONFLICT (email) DO NOTHING;

-- Report 1: Sarah Chen - August 2025 (SUBMITTED)
INSERT INTO onboarding_reports (
  id, ob_id, year, month,
  customers_on_1st_count, customers_on_1st_mrr,
  churned_count, churned_mrr,
  moved_out_count, moved_out_mrr,
  new_customers_count, new_customers_mrr,
  came_and_churned_count, came_and_churned_mrr,
  expansions_count, expansions_mrr_delta,
  downgrades_count, downgrades_mrr_delta,
  new_one_time_count, new_one_time_amount,
  moved_one_time_to_recurring_count,
  one_time_to_churn_count, one_time_to_churn_amount,
  handovers_completed_count, handovers_completed_mrr,
  handovers_last_3m_count, handovers_last_3m_mrr,
  churned_within_3m_of_handover_count, churned_within_3m_of_handover_mrr,
  avg_days_first_revenue_to_first_campaign, avg_days_sample_size,
  open_support_tickets_count, tickets_created_in_month_count,
  accounts_as_of_next_month_count, accounts_as_of_next_month_mrr,
  notes, state, saved_at, submitted_at, audit
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
  2025, 8,
  45, 18500.00,
  3, 1200.00,
  2, 800.00,
  12, 4800.00,
  1, 400.00,
  8, 3200.00,
  2, 600.00,
  5, 2500.00,
  3,
  1, 500.00,
  10, 4000.00,
  28, 11200.00,
  2, 800.00,
  14.5, 12,
  8, 15,
  59, 24100.00,
  'Strong month with good new customer acquisition. One churn was due to budget constraints. Handovers performing well.',
  'submitted',
  '2025-09-05 16:30:00+00',
  '2025-09-05 16:45:00+00',
  '[{"by":"sarah.chen@mailmodo.com","at":"2025-09-05T16:30:00Z","action":"save","changes":{"customers_on_1st_count":{"old":0,"new":45}}},{"by":"sarah.chen@mailmodo.com","at":"2025-09-05T16:45:00Z","action":"submit","changes":{}}]'::jsonb
) ON CONFLICT (ob_id, year, month) DO NOTHING;

-- Report 2: Michael Rodriguez - August 2025 (SUBMITTED)
INSERT INTO onboarding_reports (
  id, ob_id, year, month,
  customers_on_1st_count, customers_on_1st_mrr,
  churned_count, churned_mrr,
  moved_out_count, moved_out_mrr,
  new_customers_count, new_customers_mrr,
  came_and_churned_count, came_and_churned_mrr,
  expansions_count, expansions_mrr_delta,
  downgrades_count, downgrades_mrr_delta,
  new_one_time_count, new_one_time_amount,
  moved_one_time_to_recurring_count,
  one_time_to_churn_count, one_time_to_churn_amount,
  handovers_completed_count, handovers_completed_mrr,
  handovers_last_3m_count, handovers_last_3m_mrr,
  churned_within_3m_of_handover_count, churned_within_3m_of_handover_mrr,
  avg_days_first_revenue_to_first_campaign, avg_days_sample_size,
  open_support_tickets_count, tickets_created_in_month_count,
  accounts_as_of_next_month_count, accounts_as_of_next_month_mrr,
  notes, state, saved_at, submitted_at, audit
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e',
  2025, 8,
  52, 22400.00,
  5, 2100.00,
  1, 450.00,
  15, 6300.00,
  2, 850.00,
  6, 2400.00,
  3, 900.00,
  7, 3200.00,
  4,
  2, 800.00,
  12, 5200.00,
  32, 13800.00,
  3, 1350.00,
  12.8, 15,
  12, 20,
  68, 31050.00,
  'Higher than usual churn this month - analyzing patterns. Good expansion activity. Two support escalations resolved.',
  'submitted',
  '2025-09-06 14:20:00+00',
  '2025-09-06 14:35:00+00',
  '[{"by":"michael.rodriguez@mailmodo.com","at":"2025-09-06T14:20:00Z","action":"save","changes":{}},{"by":"michael.rodriguez@mailmodo.com","at":"2025-09-06T14:35:00Z","action":"submit","changes":{}}]'::jsonb
) ON CONFLICT (ob_id, year, month) DO NOTHING;

-- Report 3: Priya Sharma - August 2025 (DRAFT)
INSERT INTO onboarding_reports (
  id, ob_id, year, month,
  customers_on_1st_count, customers_on_1st_mrr,
  churned_count, churned_mrr,
  new_customers_count, new_customers_mrr,
  expansions_count, expansions_mrr_delta,
  handovers_completed_count, handovers_completed_mrr,
  open_support_tickets_count, tickets_created_in_month_count,
  notes, state, saved_at, audit
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  'c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f',
  2025, 8,
  38, 16200.00,
  2, 900.00,
  10, 4200.00,
  5, 2000.00,
  8, 3400.00,
  6, 11,
  'Still collecting data on one-time customers and handovers. Will complete by end of week.',
  'draft',
  '2025-09-07 10:15:00+00',
  '[{"by":"priya.sharma@mailmodo.com","at":"2025-09-07T10:15:00Z","action":"save","changes":{"customers_on_1st_count":{"old":0,"new":38}}}]'::jsonb
) ON CONFLICT (ob_id, year, month) DO NOTHING;

-- Report 4: James Wilson - August 2025 (DRAFT)
INSERT INTO onboarding_reports (
  id, ob_id, year, month,
  customers_on_1st_count, customers_on_1st_mrr,
  new_customers_count, new_customers_mrr,
  notes, state, saved_at, audit
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  'd4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a',
  2025, 8,
  41, 17800.00,
  9, 3900.00,
  'WIP - Adding remaining metrics',
  'draft',
  '2025-09-08 09:00:00+00',
  '[{"by":"james.wilson@mailmodo.com","at":"2025-09-08T09:00:00Z","action":"save","changes":{}}]'::jsonb
) ON CONFLICT (ob_id, year, month) DO NOTHING;

-- Note: Aisha Patel has no report for August 2025 yet (to test empty state)

-- Add some sample attachments to Sarah's report (just metadata, actual files would be in Supabase Storage)
UPDATE onboarding_reports
SET attachments = '[
  {"path":"reports/2025-08/sarah-chen-customer-list.csv","name":"Customer List August.csv","size":15234,"uploaded_at":"2025-09-05T16:20:00Z"},
  {"path":"reports/2025-08/sarah-chen-churn-analysis.pdf","name":"Churn Analysis.pdf","size":245678,"uploaded_at":"2025-09-05T16:25:00Z"}
]'::jsonb
WHERE id = '11111111-1111-1111-1111-111111111111';

-- Add comment with summary statistics
DO $$
DECLARE
  total_reports int;
  submitted_reports int;
  draft_reports int;
BEGIN
  SELECT COUNT(*),
         COUNT(*) FILTER (WHERE state = 'submitted'),
         COUNT(*) FILTER (WHERE state = 'draft')
  INTO total_reports, submitted_reports, draft_reports
  FROM onboarding_reports
  WHERE year = 2025 AND month = 8;

  RAISE NOTICE 'Seed data created successfully!';
  RAISE NOTICE 'August 2025 Reports: % total (% submitted, % draft)', total_reports, submitted_reports, draft_reports;
END $$;
