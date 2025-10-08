import { z } from 'zod';

export interface OnboardingManager {
  id: string;
  name: string;
  email: string | null;
  created_at: string;
}

export interface Attachment {
  path: string;
  name: string;
  size: number;
  uploaded_at: string;
}

export interface AuditEntry {
  by: string;
  at: string;
  action: 'save' | 'submit' | 'reopen';
  changes: Record<string, { old: any; new: any }>;
}

export interface OnboardingReport {
  id: string;
  ob_id: string;
  year: number;
  month: number;

  customers_on_1st_count: number;
  customers_on_1st_mrr: number;
  churned_count: number;
  churned_mrr: number;
  moved_out_count: number;
  moved_out_mrr: number;
  new_customers_count: number;
  new_customers_mrr: number;
  came_and_churned_count: number;
  came_and_churned_mrr: number;
  expansions_count: number;
  expansions_mrr_delta: number;
  downgrades_count: number;
  downgrades_mrr_delta: number;
  new_one_time_count: number;
  new_one_time_amount: number;
  moved_one_time_to_recurring_count: number;
  one_time_to_churn_count: number;
  one_time_to_churn_amount: number;
  handovers_completed_count: number;
  handovers_completed_mrr: number;
  handovers_last_3m_count: number;
  handovers_last_3m_mrr: number;
  churned_within_3m_of_handover_count: number;
  churned_within_3m_of_handover_mrr: number;
  avg_days_first_revenue_to_first_campaign: number | null;
  avg_days_sample_size: number;
  open_support_tickets_count: number;
  tickets_created_in_month_count: number;
  accounts_as_of_next_month_count: number | null;
  accounts_as_of_next_month_mrr: number | null;

  notes: string;
  attachments: Attachment[];
  raw_lists: Record<string, any>;
  state: 'draft' | 'submitted';
  saved_at: string | null;
  submitted_at: string | null;
  audit: AuditEntry[];
  created_at: string;
  updated_at: string;
}

export interface ConsolidatedMetrics {
  year: number;
  month: number;
  total_customers_on_1st: number;
  total_customers_on_1st_mrr: number;
  total_new_customers: number;
  total_new_customers_mrr: number;
  total_churned: number;
  total_churned_mrr: number;
  total_moved_out: number;
  total_moved_out_mrr: number;
  total_came_and_churned: number;
  total_came_and_churned_mrr: number;
  total_expansions_mrr_delta: number;
  total_downgrades_mrr_delta: number;
  total_new_one_time: number;
  total_new_one_time_amount: number;
  total_handovers_completed: number;
  total_handovers_completed_mrr: number;
  net_new_mrr: number;
  churn_rate: number;
  reports_submitted_count: number;
  reports_draft_count: number;
}

export const MetricSchema = z.object({
  customers_on_1st_count: z.number().int().min(0).max(10000),
  customers_on_1st_mrr: z.number().min(0).max(10000000),
  churned_count: z.number().int().min(0).max(1000),
  churned_mrr: z.number().min(0).max(1000000),
  moved_out_count: z.number().int().min(0).max(1000),
  moved_out_mrr: z.number().min(0).max(1000000),
  new_customers_count: z.number().int().min(0).max(1000),
  new_customers_mrr: z.number().min(0).max(1000000),
  came_and_churned_count: z.number().int().min(0).max(100),
  came_and_churned_mrr: z.number().min(0).max(100000),
  expansions_count: z.number().int().min(0).max(500),
  expansions_mrr_delta: z.number().min(0).max(500000),
  downgrades_count: z.number().int().min(0).max(500),
  downgrades_mrr_delta: z.number().min(0).max(500000),
  new_one_time_count: z.number().int().min(0).max(500),
  new_one_time_amount: z.number().min(0).max(500000),
  moved_one_time_to_recurring_count: z.number().int().min(0).max(100),
  one_time_to_churn_count: z.number().int().min(0).max(100),
  one_time_to_churn_amount: z.number().min(0).max(100000),
  handovers_completed_count: z.number().int().min(0).max(500),
  handovers_completed_mrr: z.number().min(0).max(500000),
  handovers_last_3m_count: z.number().int().min(0).max(1500),
  handovers_last_3m_mrr: z.number().min(0).max(1500000),
  churned_within_3m_of_handover_count: z.number().int().min(0).max(500),
  churned_within_3m_of_handover_mrr: z.number().min(0).max(500000),
  avg_days_first_revenue_to_first_campaign: z.number().min(0).max(365).nullable(),
  avg_days_sample_size: z.number().int().min(0).max(1000),
  open_support_tickets_count: z.number().int().min(0).max(1000),
  tickets_created_in_month_count: z.number().int().min(0).max(1000),
  notes: z.string().max(5000),
});

export const SaveReportSchema = MetricSchema.partial().extend({
  ob_id: z.string().uuid(),
  year: z.number().int().min(2020).max(2100),
  month: z.number().int().min(1).max(12),
});

export const SubmitReportSchema = MetricSchema.extend({
  ob_id: z.string().uuid(),
  year: z.number().int().min(2020).max(2100),
  month: z.number().int().min(1).max(12),
});

export type SaveReportInput = z.infer<typeof SaveReportSchema>;
export type SubmitReportInput = z.infer<typeof SubmitReportSchema>;
