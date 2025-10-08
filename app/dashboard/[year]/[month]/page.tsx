'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, TrendingUp, TrendingDown, Users, DollarSign, FileText } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MonthYearPicker } from '@/components/month-year-picker';
import { toast } from 'sonner';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ConsolidatedMetrics } from '@/lib/types';
import { formatCurrency } from '@/lib/validation';

export default function ConsolidatedDashboardPage() {
  const params = useParams();
  const [year, setYear] = useState(Number(params.year));
  const [month, setMonth] = useState(Number(params.month));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [year, month]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/reports/consolidated/${year}/${month}`);
      const result = await response.json();
      setData(result);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleMonthYearChange = (newYear: number, newMonth: number) => {
    setYear(newYear);
    setMonth(newMonth);
    window.history.pushState({}, '', `/dashboard/${newYear}/${newMonth}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  const pieData = [
    { name: 'Recurring MRR', value: data.total_customers_on_1st_mrr + data.total_new_customers_mrr, color: '#3b82f6' },
    { name: 'One-Time', value: data.total_new_one_time_amount, color: '#10b981' },
  ];

  const barData = [
    {
      name: 'New',
      count: data.total_new_customers,
      mrr: data.total_new_customers_mrr,
    },
    {
      name: 'Churned',
      count: data.total_churned,
      mrr: data.total_churned_mrr,
    },
    {
      name: 'Handovers',
      count: data.total_handovers_completed,
      mrr: data.total_handovers_completed_mrr,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Consolidated Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">All Onboarding Manager Reports</p>
            </div>
            <MonthYearPicker
              year={year}
              month={month}
              onChange={handleMonthYearChange}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.total_customers_on_1st}</div>
              <p className="text-xs text-gray-500 mt-1">Starting customer base</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Customers</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{data.total_new_customers}</div>
              <p className="text-xs text-gray-500 mt-1">{formatCurrency(data.total_new_customers_mrr)} MRR</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Churned</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{data.total_churned}</div>
              <p className="text-xs text-gray-500 mt-1">{formatCurrency(data.total_churned_mrr)} lost</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net New MRR</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${data.net_new_mrr >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(data.net_new_mrr)}
              </div>
              <p className="text-xs text-gray-500 mt-1">Churn rate: {data.churn_rate.toFixed(1)}%</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Mix</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer Movement</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => value.toFixed(0)} />
                  <Legend />
                  <Bar dataKey="count" fill="#3b82f6" name="Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Reports by Onboarding Manager</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                {data.reports_submitted_count} submitted, {data.reports_draft_count} draft
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.reports && data.reports.length > 0 ? (
                data.reports.map((report: any) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex-1">
                        <p className="font-medium">{report.manager_name}</p>
                        <p className="text-sm text-gray-500">
                          {report.new_customers_count} new, {report.churned_count} churned, {formatCurrency(report.new_customers_mrr)} MRR
                        </p>
                      </div>
                      <Badge variant={report.state === 'submitted' ? 'default' : 'secondary'}>
                        {report.state}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/reports/${report.ob_id}/${report.year}/${report.month}`}>
                        View
                      </Link>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">No reports available for this month</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
