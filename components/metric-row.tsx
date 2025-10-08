'use client';

import { Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { CurrencyInput } from './currency-input';
import type { MetricDefinition } from '@/lib/metric-definitions';

interface MetricRowProps {
  metric: MetricDefinition;
  countValue?: number;
  mrrValue?: number;
  onCountChange?: (value: number) => void;
  onMRRChange?: (value: number) => void;
  disabled?: boolean;
  error?: string;
}

export function MetricRow({
  metric,
  countValue = 0,
  mrrValue = 0,
  onCountChange,
  onMRRChange,
  disabled = false,
  error,
}: MetricRowProps) {
  return (
    <div className="grid grid-cols-12 gap-4 py-3 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
      <div className="col-span-5 flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="text-gray-400 hover:text-gray-600 transition-colors">
                <Info className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <p className="text-sm">{metric.description}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <div>
          <span className="text-sm font-medium text-gray-900">{metric.label}</span>
          {metric.required && <span className="text-red-500 ml-1">*</span>}
        </div>
      </div>

      {metric.hasCount && (
        <div className="col-span-3">
          <Input
            type="number"
            value={countValue || ''}
            onChange={(e) => onCountChange?.(parseInt(e.target.value) || 0)}
            placeholder={metric.countPlaceholder || '0'}
            disabled={disabled}
            min="0"
            className={error ? 'border-red-500' : ''}
          />
        </div>
      )}

      {metric.hasMRR && (
        <div className="col-span-4">
          {metric.key === 'avg_days_first_revenue_to_first_campaign' ? (
            <Input
              type="number"
              value={mrrValue || ''}
              onChange={(e) => onMRRChange?.(parseFloat(e.target.value) || 0)}
              placeholder={metric.mrrPlaceholder || '0.0'}
              disabled={disabled}
              step="0.1"
              min="0"
              className={error ? 'border-red-500' : ''}
            />
          ) : (
            <CurrencyInput
              value={mrrValue}
              onChange={(value) => onMRRChange?.(value)}
              placeholder={metric.mrrPlaceholder || '$0.00'}
              disabled={disabled}
              className={error ? 'border-red-500' : ''}
            />
          )}
        </div>
      )}

      {metric.hasAmount && (
        <div className="col-span-4">
          <CurrencyInput
            value={mrrValue}
            onChange={(value) => onMRRChange?.(value)}
            placeholder={metric.mrrPlaceholder || '$0.00'}
            disabled={disabled}
            className={error ? 'border-red-500' : ''}
          />
        </div>
      )}

      {!metric.hasCount && !metric.hasMRR && !metric.hasAmount && (
        <div className="col-span-7" />
      )}
    </div>
  );
}
