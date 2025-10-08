export interface MetricDefinition {
  key: string;
  label: string;
  description: string;
  hasCount: boolean;
  hasMRR: boolean;
  hasAmount: boolean;
  category: 'customer_base' | 'churn' | 'growth' | 'one_time' | 'handovers' | 'operations';
  required: boolean;
  countPlaceholder?: string;
  mrrPlaceholder?: string;
}

export const METRIC_DEFINITIONS: MetricDefinition[] = [
  {
    key: 'customers_on_1st',
    label: 'Customers on 1st of Month',
    description: 'Total number of active recurring customers at the beginning of this month (as of 1st day). This is your starting customer base before any new signups or churn.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'customer_base',
    required: true,
    countPlaceholder: 'e.g., 45',
    mrrPlaceholder: 'e.g., 18500.00',
  },
  {
    key: 'new_customers',
    label: 'New Customers',
    description: 'Customers who signed up for recurring plans this month and are still active at month end. Does not include customers who signed up and churned in the same month.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'growth',
    required: true,
    countPlaceholder: 'e.g., 12',
    mrrPlaceholder: 'e.g., 4800.00',
  },
  {
    key: 'churned',
    label: 'Churned Customers',
    description: 'Customers who cancelled or failed to renew their recurring subscription this month. Includes voluntary cancellations and payment failures that resulted in account closure.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'churn',
    required: true,
    countPlaceholder: 'e.g., 3',
    mrrPlaceholder: 'e.g., 1200.00',
  },
  {
    key: 'moved_out',
    label: 'Moved Out',
    description: 'Customers who were transferred to another Onboarding Manager or team this month. They remain active customers but are no longer in your portfolio.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'churn',
    required: false,
    countPlaceholder: 'e.g., 2',
    mrrPlaceholder: 'e.g., 800.00',
  },
  {
    key: 'came_and_churned',
    label: 'Came & Churned (Same Month)',
    description: 'Customers who signed up this month but also churned within the same month before month end. These are excluded from New Customers count.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'churn',
    required: false,
    countPlaceholder: 'e.g., 1',
    mrrPlaceholder: 'e.g., 400.00',
  },
  {
    key: 'expansions',
    label: 'Expansions',
    description: 'Existing customers who upgraded their plan or added features this month. Count is number of expansion events, MRR is the incremental increase in monthly recurring revenue.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'growth',
    required: false,
    countPlaceholder: 'e.g., 8',
    mrrPlaceholder: 'e.g., 3200.00',
  },
  {
    key: 'downgrades',
    label: 'Downgrades',
    description: 'Existing customers who downgraded their plan or removed features this month. Count is number of downgrade events, MRR is the decrease in monthly recurring revenue.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'churn',
    required: false,
    countPlaceholder: 'e.g., 2',
    mrrPlaceholder: 'e.g., 600.00',
  },
  {
    key: 'new_one_time',
    label: 'New One-Time Customers',
    description: 'Customers who made a one-time purchase this month (not on a recurring subscription). Amount is the total one-time revenue from new one-time customers.',
    hasCount: true,
    hasMRR: false,
    hasAmount: true,
    category: 'one_time',
    required: false,
    countPlaceholder: 'e.g., 5',
    mrrPlaceholder: 'e.g., 2500.00',
  },
  {
    key: 'moved_one_time_to_recurring',
    label: 'One-Time → Recurring',
    description: 'One-time customers who converted to recurring subscriptions this month. Count only (their new MRR is captured in New Customers).',
    hasCount: true,
    hasMRR: false,
    hasAmount: false,
    category: 'one_time',
    required: false,
    countPlaceholder: 'e.g., 3',
  },
  {
    key: 'one_time_to_churn',
    label: 'One-Time → Churned',
    description: 'One-time customers who churned this month without converting to recurring. Amount represents lost one-time revenue potential.',
    hasCount: true,
    hasMRR: false,
    hasAmount: true,
    category: 'one_time',
    required: false,
    countPlaceholder: 'e.g., 1',
    mrrPlaceholder: 'e.g., 500.00',
  },
  {
    key: 'handovers_completed',
    label: 'Handovers Completed (This Month)',
    description: 'Customers who completed the onboarding process and were handed over to Account Management this month. These customers are now managed by the AM team.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'handovers',
    required: true,
    countPlaceholder: 'e.g., 10',
    mrrPlaceholder: 'e.g., 4000.00',
  },
  {
    key: 'handovers_last_3m',
    label: 'Total Handovers (Last 3 Months)',
    description: 'Cumulative count of all customers handed over in the last 3 months (including this month). Used to track handover cohort size for retention analysis.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'handovers',
    required: false,
    countPlaceholder: 'e.g., 28',
    mrrPlaceholder: 'e.g., 11200.00',
  },
  {
    key: 'churned_within_3m_of_handover',
    label: 'Churned Within 3M of Handover',
    description: 'Customers from the last 3 months of handovers who churned this month. This metric helps measure post-handover retention quality.',
    hasCount: true,
    hasMRR: true,
    hasAmount: false,
    category: 'handovers',
    required: false,
    countPlaceholder: 'e.g., 2',
    mrrPlaceholder: 'e.g., 800.00',
  },
  {
    key: 'avg_days_first_revenue_to_first_campaign',
    label: 'Avg Days: First Revenue → First Campaign',
    description: 'Average number of days from when a customer generates their first revenue to when they send their first email campaign. Lower is better. Provide sample size for statistical validity.',
    hasCount: false,
    hasMRR: true,
    hasAmount: false,
    category: 'operations',
    required: false,
    countPlaceholder: 'e.g., 12',
    mrrPlaceholder: 'e.g., 14.5',
  },
  {
    key: 'open_support_tickets',
    label: 'Open Support Tickets',
    description: 'Number of support tickets that are currently open at the end of this month. Does not include resolved tickets.',
    hasCount: true,
    hasMRR: false,
    hasAmount: false,
    category: 'operations',
    required: false,
    countPlaceholder: 'e.g., 8',
  },
  {
    key: 'tickets_created_in_month',
    label: 'Tickets Created This Month',
    description: 'Total number of new support tickets created during this month, regardless of their current status (open or resolved).',
    hasCount: true,
    hasMRR: false,
    hasAmount: false,
    category: 'operations',
    required: false,
    countPlaceholder: 'e.g., 15',
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  customer_base: 'Customer Base',
  growth: 'Growth & Expansion',
  churn: 'Churn & Attrition',
  one_time: 'One-Time Customers',
  handovers: 'Handovers & Transitions',
  operations: 'Operations & Support',
};

export function getMetricsByCategory() {
  const categories: Record<string, MetricDefinition[]> = {};

  METRIC_DEFINITIONS.forEach((metric) => {
    if (!categories[metric.category]) {
      categories[metric.category] = [];
    }
    categories[metric.category].push(metric);
  });

  return categories;
}

export function getRequiredMetrics() {
  return METRIC_DEFINITIONS.filter((m) => m.required);
}

export function validateRequiredFields(report: Partial<Record<string, any>>): string[] {
  const errors: string[] = [];
  const requiredMetrics = getRequiredMetrics();

  requiredMetrics.forEach((metric) => {
    if (metric.hasCount) {
      const countKey = `${metric.key}_count`;
      if (report[countKey] === undefined || report[countKey] === null) {
        errors.push(`${metric.label} count is required`);
      }
    }
    if (metric.hasMRR) {
      const mrrKey = `${metric.key}_mrr`;
      if (report[mrrKey] === undefined || report[mrrKey] === null) {
        errors.push(`${metric.label} MRR is required`);
      }
    }
  });

  return errors;
}
