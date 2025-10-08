import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { SaveReportSchema } from '@/lib/types';
import type { AuditEntry } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { obId: string; year: string; month: string } }
) {
  try {
    const { obId, year, month } = params;

    const { data, error } = await supabase
      .from('onboarding_reports')
      .select('*')
      .eq('ob_id', obId)
      .eq('year', parseInt(year))
      .eq('month', parseInt(month))
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({
        ob_id: obId,
        year: parseInt(year),
        month: parseInt(month),
        state: 'draft',
        notes: '',
        attachments: [],
        audit: [],
        customers_on_1st_count: 0,
        customers_on_1st_mrr: 0,
        churned_count: 0,
        churned_mrr: 0,
        moved_out_count: 0,
        moved_out_mrr: 0,
        new_customers_count: 0,
        new_customers_mrr: 0,
        came_and_churned_count: 0,
        came_and_churned_mrr: 0,
        expansions_count: 0,
        expansions_mrr_delta: 0,
        downgrades_count: 0,
        downgrades_mrr_delta: 0,
        new_one_time_count: 0,
        new_one_time_amount: 0,
        moved_one_time_to_recurring_count: 0,
        one_time_to_churn_count: 0,
        one_time_to_churn_amount: 0,
        handovers_completed_count: 0,
        handovers_completed_mrr: 0,
        handovers_last_3m_count: 0,
        handovers_last_3m_mrr: 0,
        churned_within_3m_of_handover_count: 0,
        churned_within_3m_of_handover_mrr: 0,
        avg_days_first_revenue_to_first_campaign: null,
        avg_days_sample_size: 0,
        open_support_tickets_count: 0,
        tickets_created_in_month_count: 0,
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { obId: string; year: string; month: string } }
) {
  try {
    const { obId, year, month } = params;
    const body = await request.json();

    const validation = SaveReportSchema.safeParse({
      ...body,
      ob_id: obId,
      year: parseInt(year),
      month: parseInt(month),
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { data: existingReport } = await supabase
      .from('onboarding_reports')
      .select('*')
      .eq('ob_id', obId)
      .eq('year', parseInt(year))
      .eq('month', parseInt(month))
      .maybeSingle();

    const currentAudit = (existingReport?.audit as AuditEntry[]) || [];
    const changes: Record<string, { old: any; new: any }> = {};

    Object.keys(body).forEach((key) => {
      if (existingReport && existingReport[key] !== body[key]) {
        changes[key] = {
          old: existingReport[key],
          new: body[key],
        };
      }
    });

    const newAuditEntry: AuditEntry = {
      by: body.saved_by || 'system',
      at: new Date().toISOString(),
      action: 'save',
      changes,
    };

    const updatedAudit = [...currentAudit, newAuditEntry];

    const reportData = {
      ...body,
      ob_id: obId,
      year: parseInt(year),
      month: parseInt(month),
      saved_at: new Date().toISOString(),
      audit: updatedAudit,
    };

    if (existingReport) {
      const { data, error } = await supabase
        .from('onboarding_reports')
        .update(reportData)
        .eq('id', existingReport.id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json(data);
    } else {
      const { data, error } = await supabase
        .from('onboarding_reports')
        .insert(reportData)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json(data, { status: 201 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save report' }, { status: 500 });
  }
}
