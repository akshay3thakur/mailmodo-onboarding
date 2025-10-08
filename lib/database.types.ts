export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      onboarding_managers: {
        Row: {
          id: string
          name: string
          email: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string | null
          created_at?: string
        }
      }
      onboarding_reports: {
        Row: {
          id: string
          ob_id: string
          year: number
          month: number
          customers_on_1st_count: number
          customers_on_1st_mrr: number
          churned_count: number
          churned_mrr: number
          moved_out_count: number
          moved_out_mrr: number
          new_customers_count: number
          new_customers_mrr: number
          came_and_churned_count: number
          came_and_churned_mrr: number
          expansions_count: number
          expansions_mrr_delta: number
          downgrades_count: number
          downgrades_mrr_delta: number
          new_one_time_count: number
          new_one_time_amount: number
          moved_one_time_to_recurring_count: number
          one_time_to_churn_count: number
          one_time_to_churn_amount: number
          handovers_completed_count: number
          handovers_completed_mrr: number
          handovers_last_3m_count: number
          handovers_last_3m_mrr: number
          churned_within_3m_of_handover_count: number
          churned_within_3m_of_handover_mrr: number
          avg_days_first_revenue_to_first_campaign: number | null
          avg_days_sample_size: number
          open_support_tickets_count: number
          tickets_created_in_month_count: number
          accounts_as_of_next_month_count: number | null
          accounts_as_of_next_month_mrr: number | null
          notes: string
          attachments: Json
          raw_lists: Json
          state: 'draft' | 'submitted'
          saved_at: string | null
          submitted_at: string | null
          audit: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ob_id: string
          year: number
          month: number
          customers_on_1st_count?: number
          customers_on_1st_mrr?: number
          churned_count?: number
          churned_mrr?: number
          moved_out_count?: number
          moved_out_mrr?: number
          new_customers_count?: number
          new_customers_mrr?: number
          came_and_churned_count?: number
          came_and_churned_mrr?: number
          expansions_count?: number
          expansions_mrr_delta?: number
          downgrades_count?: number
          downgrades_mrr_delta?: number
          new_one_time_count?: number
          new_one_time_amount?: number
          moved_one_time_to_recurring_count?: number
          one_time_to_churn_count?: number
          one_time_to_churn_amount?: number
          handovers_completed_count?: number
          handovers_completed_mrr?: number
          handovers_last_3m_count?: number
          handovers_last_3m_mrr?: number
          churned_within_3m_of_handover_count?: number
          churned_within_3m_of_handover_mrr?: number
          avg_days_first_revenue_to_first_campaign?: number | null
          avg_days_sample_size?: number
          open_support_tickets_count?: number
          tickets_created_in_month_count?: number
          accounts_as_of_next_month_count?: number | null
          accounts_as_of_next_month_mrr?: number | null
          notes?: string
          attachments?: Json
          raw_lists?: Json
          state?: 'draft' | 'submitted'
          saved_at?: string | null
          submitted_at?: string | null
          audit?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          ob_id?: string
          year?: number
          month?: number
          customers_on_1st_count?: number
          customers_on_1st_mrr?: number
          churned_count?: number
          churned_mrr?: number
          moved_out_count?: number
          moved_out_mrr?: number
          new_customers_count?: number
          new_customers_mrr?: number
          came_and_churned_count?: number
          came_and_churned_mrr?: number
          expansions_count?: number
          expansions_mrr_delta?: number
          downgrades_count?: number
          downgrades_mrr_delta?: number
          new_one_time_count?: number
          new_one_time_amount?: number
          moved_one_time_to_recurring_count?: number
          one_time_to_churn_count?: number
          one_time_to_churn_amount?: number
          handovers_completed_count?: number
          handovers_completed_mrr?: number
          handovers_last_3m_count?: number
          handovers_last_3m_mrr?: number
          churned_within_3m_of_handover_count?: number
          churned_within_3m_of_handover_mrr?: number
          avg_days_first_revenue_to_first_campaign?: number | null
          avg_days_sample_size?: number
          open_support_tickets_count?: number
          tickets_created_in_month_count?: number
          accounts_as_of_next_month_count?: number | null
          accounts_as_of_next_month_mrr?: number | null
          notes?: string
          attachments?: Json
          raw_lists?: Json
          state?: 'draft' | 'submitted'
          saved_at?: string | null
          submitted_at?: string | null
          audit?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
