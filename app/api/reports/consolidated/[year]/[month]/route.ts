import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { ConsolidatedMetrics } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { year: string; month: string } }
) {
  try {
    const { year, month } = params;
    const searchParams = request.nextUrl.searchParams;
    const includeDrafts = searchParams.get('includeDrafts') === 'true';

    let query = supabase
      .from('onboarding_reports')
      .select('*')
      .eq('year', parseInt(year))
      .eq('month', parseInt(month));

    if (!includeDrafts) {
      query = query.eq('state', 'submitted');
    }

    const { data: reports, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!reports || reports.length === 0) {
      return NextResponse.json({
        year: parseInt(year),
        month: parseInt(month),
        total_customers_on_1st: 0,
        total_customers_on_1st_mrr: 0,
        total_new_customers: 0,
        total_new_customers_mrr: 0,
        total_churned: 0,
        total_churned_mrr: 0,
        total_moved_out: 0,
        total_moved_out_mrr: 0,
        total_came_and_churned: 0,
        total_came_and_churned_mrr: 0,
        total_expansions_mrr_delta: 0,
        total_downgrades_mrr_delta: 0,
        total_new_one_time: 0,
        total_new_one_time_amount: 0,
        total_handovers_completed: 0,
        total_handovers_completed_mrr: 0,
        net_new_mrr: 0,
        churn_rate: 0,
        reports_submitted_count: 0,
        reports_draft_count: 0,
        reports: [],
      });
    }

    const consolidated: ConsolidatedMetrics = {
      year: parseInt(year),
      month: parseInt(month),
      total_customers_on_1st: reports.reduce((sum, r) => sum + r.customers_on_1st_count, 0),
      total_customers_on_1st_mrr: reports.reduce((sum, r) => sum + Number(r.customers_on_1st_mrr), 0),
      total_new_customers: reports.reduce((sum, r) => sum + r.new_customers_count, 0),
      total_new_customers_mrr: reports.reduce((sum, r) => sum + Number(r.new_customers_mrr), 0),
      total_churned: reports.reduce((sum, r) => sum + r.churned_count, 0),
      total_churned_mrr: reports.reduce((sum, r) => sum + Number(r.churned_mrr), 0),
      total_moved_out: reports.reduce((sum, r) => sum + r.moved_out_count, 0),
      total_moved_out_mrr: reports.reduce((sum, r) => sum + Number(r.moved_out_mrr), 0),
      total_came_and_churned: reports.reduce((sum, r) => sum + r.came_and_churned_count, 0),
      total_came_and_churned_mrr: reports.reduce((sum, r) => sum + Number(r.came_and_churned_mrr), 0),
      total_expansions_mrr_delta: reports.reduce((sum, r) => sum + Number(r.expansions_mrr_delta), 0),
      total_downgrades_mrr_delta: reports.reduce((sum, r) => sum + Number(r.downgrades_mrr_delta), 0),
      total_new_one_time: reports.reduce((sum, r) => sum + r.new_one_time_count, 0),
      total_new_one_time_amount: reports.reduce((sum, r) => sum + Number(r.new_one_time_amount), 0),
      total_handovers_completed: reports.reduce((sum, r) => sum + r.handovers_completed_count, 0),
      total_handovers_completed_mrr: reports.reduce((sum, r) => sum + Number(r.handovers_completed_mrr), 0),
      net_new_mrr: 0,
      churn_rate: 0,
      reports_submitted_count: reports.filter((r) => r.state === 'submitted').length,
      reports_draft_count: reports.filter((r) => r.state === 'draft').length,
    };

    consolidated.net_new_mrr =
      consolidated.total_new_customers_mrr +
      consolidated.total_expansions_mrr_delta -
      consolidated.total_downgrades_mrr_delta -
      consolidated.total_churned_mrr;

    const totalCustomerBase =
      consolidated.total_customers_on_1st + consolidated.total_new_customers;
    consolidated.churn_rate =
      totalCustomerBase > 0
        ? (consolidated.total_churned / totalCustomerBase) * 100
        : 0;

    const { data: managers } = await supabase
      .from('onboarding_managers')
      .select('id, name, email')
      .in('id', reports.map((r) => r.ob_id));

    const reportsWithManagers = reports.map((report) => {
      const manager = managers?.find((m) => m.id === report.ob_id);
      return {
        ...report,
        manager_name: manager?.name || 'Unknown',
      };
    });

    return NextResponse.json({
      ...consolidated,
      reports: reportsWithManagers,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch consolidated metrics' },
      { status: 500 }
    );
  }
}
