'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Save, Send, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { MetricRow } from '@/components/metric-row';
import { toast } from 'sonner';
import { METRIC_DEFINITIONS, CATEGORY_LABELS, getMetricsByCategory } from '@/lib/metric-definitions';
import { computeExpectedAccounts, validateCrossMetrics, validateForSubmission } from '@/lib/validation';
import type { OnboardingReport } from '@/lib/types';

export default function ReportEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { obId, year, month } = params;

  const [report, setReport] = useState<Partial<OnboardingReport> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [obId, year, month]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/reports/${obId}/${year}/${month}`);
      const data = await response.json();
      setReport(data);
    } catch (error) {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!report) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/reports/${obId}/${year}/${month}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error('Failed to save');
      }

      const data = await response.json();
      setReport(data);
      toast.success('Draft saved successfully');
    } catch (error) {
      toast.error('Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!report) return;

    const validation = validateForSubmission(report);
    if (!validation.valid) {
      toast.error('Cannot submit', {
        description: validation.errors[0],
      });
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`/api/reports/${obId}/${year}/${month}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error('Failed to submit');
      }

      const data = await response.json();
      setReport(data);
      toast.success('Report submitted successfully');
    } catch (error) {
      toast.error('Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMetricChange = (key: string, field: 'count' | 'mrr', value: number) => {
    if (!report) return;

    const fieldKey = field === 'count' ? `${key}_count` : `${key}_mrr`;
    setReport({
      ...report,
      [fieldKey]: value,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Report not found</p>
      </div>
    );
  }

  const metricsByCategory = getMetricsByCategory();
  const { expectedCount, expectedMRR } = computeExpectedAccounts(report);
  const validationIssues = validateCrossMetrics(report);
  const isSubmitted = report.state === 'submitted';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Monthly Report - {new Date(Number(year), Number(month) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Onboarding Manager Report</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={isSubmitted ? 'default' : 'secondary'}>
                {isSubmitted ? 'Submitted' : 'Draft'}
              </Badge>
              <Button
                onClick={handleSave}
                disabled={saving || isSubmitted}
                variant="outline"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Draft
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting || isSubmitted}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Submit Final
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(metricsByCategory).map(([category, metrics]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="text-lg">{CATEGORY_LABELS[category]}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-12 gap-4 mb-2 pb-2 border-b-2 border-gray-200">
                    <div className="col-span-5 text-xs font-medium text-gray-500 uppercase">Metric</div>
                    <div className="col-span-3 text-xs font-medium text-gray-500 uppercase">Count</div>
                    <div className="col-span-4 text-xs font-medium text-gray-500 uppercase">MRR / Amount</div>
                  </div>
                  {metrics.map((metric) => (
                    <MetricRow
                      key={metric.key}
                      metric={metric}
                      countValue={report[`${metric.key}_count` as keyof OnboardingReport] as number}
                      mrrValue={report[`${metric.key}_mrr` as keyof OnboardingReport] as number || report[`${metric.key}_amount` as keyof OnboardingReport] as number}
                      onCountChange={(value) => handleMetricChange(metric.key, 'count', value)}
                      onMRRChange={(value) => handleMetricChange(metric.key, 'mrr', value)}
                      disabled={isSubmitted}
                    />
                  ))}
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={report.notes || ''}
                  onChange={(e) => setReport({ ...report, notes: e.target.value })}
                  placeholder="Add any additional context, explanations, or observations..."
                  rows={4}
                  disabled={isSubmitted}
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Verification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  {validationIssues.length === 0 ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">Expected Accounts</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Count: {expectedCount !== null ? expectedCount : 'N/A'}
                    </p>
                    <p className="text-xs text-gray-500">
                      MRR: ${expectedMRR !== null ? expectedMRR.toFixed(2) : 'N/A'}
                    </p>
                  </div>
                </div>

                {validationIssues.map((issue, idx) => (
                  <Alert key={idx} variant={issue.severity === 'error' ? 'destructive' : 'default'}>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle className="text-sm">{issue.severity === 'error' ? 'Error' : 'Warning'}</AlertTitle>
                    <AlertDescription className="text-xs">{issue.message}</AlertDescription>
                  </Alert>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
