'use client';

import {
  BarChart,
  Bar,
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

export default function BalanceSheetChart({ items }: Props) {
  const bs = items.filter((i) => i.sj_div === 'BS');
  if (!bs.length) return null;

  const key_accounts = ['자산총계', '부채총계', '자본총계'];
  const filtered = bs.filter((i) => key_accounts.includes(i.account_nm));

  if (!filtered.length) return null;

  const sample = filtered[0];
  const allPeriods: { key: 'thstrm' | 'frmtrm' | 'bfefrmtrm'; label: string }[] = [
    { key: 'bfefrmtrm', label: sample.bfefrmtrm_nm || '전전기' },
    { key: 'frmtrm', label: sample.frmtrm_nm || '전기' },
    { key: 'thstrm', label: sample.thstrm_nm || '당기' },
  ];
  const periods = allPeriods.filter((p) => p.key !== 'bfefrmtrm' || sample.bfefrmtrm_nm);

  const data = periods.map((period) => {
    const row: Record<string, number | string> = { period: period.label };
    key_accounts.forEach((account) => {
      const item = filtered.find((i) => i.account_nm === account);
      if (!item) return;
      const amtKey = `${period.key}_amount` as keyof FinancialItem;
      row[account] = parseAmount(item[amtKey] as string);
    });
    return row;
  });

  const COLORS: Record<string, string> = {
    자산총계: '#3b82f6',
    부채총계: '#ef4444',
    자본총계: '#10b981',
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-1">재무상태표</h3>
      <p className="text-sm text-gray-500 mb-6">자산 · 부채 · 자본 3기 비교</p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tickFormatter={formatAxis} tick={{ fontSize: 11, fill: '#6b7280' }} width={70} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          {key_accounts.map((account) => (
            <Bar key={account} dataKey={account} fill={COLORS[account]} radius={[4, 4, 0, 0]} maxBarSize={60} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
