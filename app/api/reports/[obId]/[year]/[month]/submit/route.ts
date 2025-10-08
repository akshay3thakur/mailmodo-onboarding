import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateForSubmission } from '@/lib/validation';
import type { AuditEntry } from '@/lib/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { obId: string; year: string; month: string } }
) {
  try {
    const { obId, year, month } = params;
    const body = await request.json();

    const { data: existingReport, error: fetchError } = await supabase
      .from('onboarding_reports')
      .select('*')
      .eq('ob_id', obId)
      .eq('year', parseInt(year))
      .eq('month', parseInt(month))
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    if (!existingReport) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const validation = validateForSubmission(existingReport);

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const currentAudit = (existingReport.audit as AuditEntry[]) || [];
    const newAuditEntry: AuditEntry = {
      by: body.submitted_by || 'system',
      at: new Date().toISOString(),
      action: 'submit',
      changes: {},
    };

    const updatedAudit = [...currentAudit, newAuditEntry];

    const { data, error } = await supabase
      .from('onboarding_reports')
      .update({
        state: 'submitted',
        submitted_at: new Date().toISOString(),
        audit: updatedAudit,
      })
      .eq('id', existingReport.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to submit report' }, { status: 500 });
  }
}
