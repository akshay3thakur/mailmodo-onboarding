'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, BarChart3, Users, Calendar, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MonthYearPicker } from '@/components/month-year-picker';
import type { OnboardingManager } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [managers, setManagers] = useState<OnboardingManager[]>([]);
  const [selectedManager, setSelectedManager] = useState<string>('');
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(8);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    try {
      const response = await fetch('/api/managers');
      const data = await response.json();
      setManagers(data);
    } catch (error) {
      console.error('Failed to fetch managers');
    } finally {
      setLoading(false);
    }
  };

  const handleViewReport = () => {
    if (selectedManager) {
      router.push(`/reports/${selectedManager}/${year}/${month}`);
    }
  };

  const handleViewDashboard = () => {
    router.push(`/dashboard/${year}/${month}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Mailmodo Onboarding Reports
          </h1>
          <p className="text-lg text-gray-600">
            Track and analyze monthly onboarding metrics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Monthly Report</CardTitle>
              </div>
              <CardDescription>
                Create or edit monthly onboarding metrics for a specific manager
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Onboarding Manager
                    </label>
                    <Select value={selectedManager} onValueChange={setSelectedManager}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select manager" />
                      </SelectTrigger>
                      <SelectContent>
                        {managers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Month & Year
                    </label>
                    <MonthYearPicker
                      year={year}
                      month={month}
                      onChange={(newYear, newMonth) => {
                        setYear(newYear);
                        setMonth(newMonth);
                      }}
                    />
                  </div>

                  <Button
                    onClick={handleViewReport}
                    disabled={!selectedManager}
                    className="w-full"
                  >
                    Open Report
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Consolidated Dashboard</CardTitle>
              </div>
              <CardDescription>
                View aggregated metrics across all onboarding managers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Month & Year
                </label>
                <MonthYearPicker
                  year={year}
                  month={month}
                  onChange={(newYear, newMonth) => {
                    setYear(newYear);
                    setMonth(newMonth);
                  }}
                />
              </div>

              <Button onClick={handleViewDashboard} className="w-full">
                View Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Quick Access - August 2025
            </CardTitle>
            <CardDescription>
              Recently updated reports (sample data)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                </div>
              ) : (
                managers.slice(0, 5).map((manager) => (
                  <Link
                    key={manager.id}
                    href={`/reports/${manager.id}/2025/8`}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{manager.name}</p>
                      <p className="text-sm text-gray-500">August 2025 Report</p>
                    </div>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
