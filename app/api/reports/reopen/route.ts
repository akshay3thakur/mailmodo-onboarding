import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { AuditEntry } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportId } = body;

    if (!reportId) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
    }

    const { data: existingReport, error: fetchError } = await supabase
      .from('onboarding_reports')
      .select('*')
      .eq('id', reportId)
      .single();

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    if (existingReport.state !== 'submitted') {
      return NextResponse.json(
        { error: 'Only submitted reports can be reopened' },
        { status: 400 }
      );
    }

    const currentAudit = (existingReport.audit as AuditEntry[]) || [];
    const newAuditEntry: AuditEntry = {
      by: body.reopened_by || 'admin',
      at: new Date().toISOString(),
      action: 'reopen',
      changes: {},
    };

    const updatedAudit = [...currentAudit, newAuditEntry];

    const { data, error } = await supabase
      .from('onboarding_reports')
      .update({
        state: 'draft',
        audit: updatedAudit,
      })
      .eq('id', reportId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reopen report' }, { status: 500 });
  }
}
