'use client';

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { FinancialItem, parseAmount } from '@/lib/openDart';

interface Props {
  items: FinancialItem[];
}

function formatAxis(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000_000) return `${(value / 1_000_000_000_000).toFixed(0)}조`;
  if (abs >= 100_000_000) return `${(value / 100_000_000).toFixed(0)}억`;
  return value.toLocaleString('ko-KR');
}

interface TooltipPayload {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: p.color }} />
          {p.name}: <strong>{formatAxis(p.value)}</strong>
        </p>
      ))}
    </div>
  );
}

export default function IncomeStatementChart({ items }: Props) {
  const is = items.filter((i) => i.sj_div === 'IS');
  if (!is.length) return null;

  const key_accounts = ['매출액', '영업이익', '당기순이익(손실)'];
  const filtered = is.filter(
    (i) => key_accounts.includes(i.account_nm) || i.account_nm === '당기순이익'
  );

  const deduped = key_accounts.map((name) => {
    const candidates = filtered.filter(
      (i) => i.account_nm === name || (name === '당기순이익(손실)' && i.account_nm === '당기순이익')
    );
    return candidates[0];
  }).filter(Boolean) as FinancialItem[];

  if (!deduped.length) return null;

  const sample = deduped[0];
  const allPeriods: { key: 'thstrm' | 'frmtrm' | 'bfefrmtrm'; label: string }[] = [
    { key: 'bfefrmtrm', label: sample.bfefrmtrm_nm || '전전기' },
    { key: 'frmtrm', label: sample.frmtrm_nm || '전기' },
    { key: 'thstrm', label: sample.thstrm_nm || '당기' },
  ];
  const periods = allPeriods.filter((p) => p.key !== 'bfefrmtrm' || sample.bfefrmtrm_nm);

  const data = periods.map((period) => {
    const row: Record<string, number | string> = { period: period.label };
    deduped.forEach((item) => {
      const displayName =
        item.account_nm === '당기순이익(손실)' || item.account_nm === '당기순이익'
          ? '당기순이익'
          : item.account_nm;
      const amtKey = `${period.key}_amount` as keyof FinancialItem;
      row[displayName] = parseAmount(item[amtKey] as string);
    });
    return row;
  });

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-1">손익계산서</h3>
      <p className="text-sm text-gray-500 mb-6">매출 · 영업이익 · 순이익 추이</p>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tickFormatter={formatAxis} tick={{ fontSize: 11, fill: '#6b7280' }} width={70} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="매출액" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={60} />
          <Line
            type="monotone"
            dataKey="영업이익"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={{ r: 5, fill: '#f59e0b' }}
            activeDot={{ r: 7 }}
          />
          <Line
            type="monotone"
            dataKey="당기순이익"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={{ r: 5, fill: '#10b981' }}
            activeDot={{ r: 7 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
