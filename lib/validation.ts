import type { OnboardingReport } from './types';

export interface ValidationIssue {
  field: string;
  message: string;
  severity: 'error' | 'warning';
  suggestion?: string;
}

export function computeExpectedAccounts(report: Partial<OnboardingReport>): {
  expectedCount: number | null;
  expectedMRR: number | null;
} {
  const {
    customers_on_1st_count = 0,
    customers_on_1st_mrr = 0,
    new_customers_count = 0,
    new_customers_mrr = 0,
    churned_count = 0,
    churned_mrr = 0,
    moved_out_count = 0,
    moved_out_mrr = 0,
    came_and_churned_count = 0,
    came_and_churned_mrr = 0,
    handovers_completed_count = 0,
    handovers_completed_mrr = 0,
  } = report;

  const expectedCount =
    customers_on_1st_count +
    new_customers_count -
    churned_count -
    moved_out_count -
    came_and_churned_count -
    handovers_completed_count;

  const expectedMRR =
    customers_on_1st_mrr +
    new_customers_mrr -
    churned_mrr -
    moved_out_mrr -
    came_and_churned_mrr -
    handovers_completed_mrr;

  return {
    expectedCount: expectedCount >= 0 ? expectedCount : null,
    expectedMRR: expectedMRR >= 0 ? expectedMRR : null,
  };
}

export function validateCrossMetrics(
  report: Partial<OnboardingReport>
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const tolerance = 2;

  const { expectedCount, expectedMRR } = computeExpectedAccounts(report);

  if (expectedCount !== null && report.accounts_as_of_next_month_count !== null && report.accounts_as_of_next_month_count !== undefined) {
    const diff = Math.abs(expectedCount - report.accounts_as_of_next_month_count);
    if (diff > tolerance) {
      issues.push({
        field: 'accounts_as_of_next_month_count',
        message: `Account balance mismatch: Expected ${expectedCount} but got ${report.accounts_as_of_next_month_count} (difference: ${diff})`,
        severity: 'warning',
        suggestion: `Verify your counts. Formula: Customers on 1st + New - Churned - Moved Out - Came&Churned - Handovers = ${expectedCount}`,
      });
    }
  }

  if (expectedMRR !== null && report.accounts_as_of_next_month_mrr !== null && report.accounts_as_of_next_month_mrr !== undefined) {
    const diff = Math.abs(expectedMRR - report.accounts_as_of_next_month_mrr);
    const percentDiff = (diff / Math.max(expectedMRR, report.accounts_as_of_next_month_mrr)) * 100;
    if (percentDiff > 5) {
      issues.push({
        field: 'accounts_as_of_next_month_mrr',
        message: `MRR balance mismatch: Expected $${expectedMRR.toFixed(2)} but got $${report.accounts_as_of_next_month_mrr.toFixed(2)} (${percentDiff.toFixed(1)}% difference)`,
        severity: 'warning',
        suggestion: `Check MRR calculations. Expected MRR should account for expansions and downgrades too.`,
      });
    }
  }

  if (report.churned_count && report.churned_count > 0 && !report.notes) {
    issues.push({
      field: 'notes',
      message: 'Please add notes explaining churn reasons when churn count > 0',
      severity: 'warning',
    });
  }

  if (
    report.avg_days_first_revenue_to_first_campaign !== undefined &&
    report.avg_days_first_revenue_to_first_campaign !== null &&
    report.avg_days_sample_size === 0
  ) {
    issues.push({
      field: 'avg_days_sample_size',
      message: 'Please provide sample size when reporting average days',
      severity: 'warning',
    });
  }

  if (
    report.churned_within_3m_of_handover_count &&
    report.handovers_last_3m_count &&
    report.churned_within_3m_of_handover_count > report.handovers_last_3m_count
  ) {
    issues.push({
      field: 'churned_within_3m_of_handover_count',
      message: 'Churned within 3M cannot exceed total handovers in last 3M',
      severity: 'error',
    });
  }

  return issues;
}

export function validateForSubmission(
  report: Partial<OnboardingReport>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const requiredFields: Array<keyof OnboardingReport> = [
    'customers_on_1st_count',
    'customers_on_1st_mrr',
    'new_customers_count',
    'new_customers_mrr',
    'churned_count',
    'churned_mrr',
    'handovers_completed_count',
    'handovers_completed_mrr',
  ];

  requiredFields.forEach((field) => {
    if (report[field] === undefined || report[field] === null) {
      errors.push(`${field.replace(/_/g, ' ')} is required for submission`);
    }
  });

  const crossMetricIssues = validateCrossMetrics(report);
  const criticalIssues = crossMetricIssues.filter((i) => i.severity === 'error');

  if (criticalIssues.length > 0) {
    errors.push(...criticalIssues.map((i) => i.message));
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}
