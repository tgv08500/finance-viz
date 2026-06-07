'use client';

import { useState, useCallback } from 'react';
import { CorpItem } from '@/app/api/search/route';
import { FinancialItem, OpenDartResponse, REPORT_CODE_LABELS, ReportCode, parseAmount, formatKRW } from '@/lib/openDart';
import BalanceSheetChart from './BalanceSheetChart';
import IncomeStatementChart from './IncomeStatementChart';
import AIAnalysis from './AIAnalysis';

interface Props {
  corp: CorpItem;
}

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => String(currentYear - 1 - i));
const REPORT_CODES: ReportCode[] = ['11011', '11012', '11013', '11014'];
const STATUS_MESSAGES: Record<string, string> = {
  '013': '해당 기간에 공시된 재무 데이터가 없습니다.',
  '020': 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
  '010': '등록되지 않은 API 키입니다.',
  '011': '사용할 수 없는 API 키입니다.',
};

export default function FinancialDashboard({ corp }: Props) {
  const [year, setYear] = useState(String(currentYear - 1));
  const [reportCode, setReportCode] = useState<ReportCode>('11011');
  const [fsDiv, setFsDiv] = useState<'CFS' | 'OFS'>('CFS');
  const [data, setData] = useState<FinancialItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const filteredItems = data ? data.filter((i) => i.fs_div === fsDiv) : [];

  const hasCFS = data ? data.some((i) => i.fs_div === 'CFS') : false;
  const hasOFS = data ? data.some((i) => i.fs_div === 'OFS') : false;

  const fetchFinancial = useCallback(async () => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const params = new URLSearchParams({
        corp_code: corp.corp_code,
        bsns_year: year,
        reprt_code: reportCode,
      });
      const res = await fetch(`/api/financial?${params}`);
      const json: OpenDartResponse = await res.json();

      if (json.status !== '000') {
        setError(STATUS_MESSAGES[json.status] || json.message || '데이터를 불러오지 못했습니다.');
        return;
      }

      if (!json.list?.length) {
        setError('해당 기간에 데이터가 없습니다.');
        return;
      }

      setData(json.list);
      if (json.list.some((i) => i.fs_div === 'CFS')) setFsDiv('CFS');
      else setFsDiv('OFS');
    } catch {
      setError('네트워크 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  }, [corp.corp_code, year, reportCode]);

  const getKeyMetric = (accountNm: string) => {
    const item = filteredItems.find((i) => i.account_nm === accountNm);
    return item ? parseAmount(item.thstrm_amount) : null;
  };

  const revenue = getKeyMetric('매출액');
  const operatingProfit = getKeyMetric('영업이익');
  const netIncome = getKeyMetric('당기순이익(손실)') ?? getKeyMetric('당기순이익');
  const totalAsset = getKeyMetric('자산총계');
  const totalLiability = getKeyMetric('부채총계');
  const totalEquity = getKeyMetric('자본총계');

  const debtRatio = totalEquity && totalLiability ? (totalLiability / totalEquity) * 100 : null;
  const operatingMargin = revenue && operatingProfit ? (operatingProfit / revenue) * 100 : null;

  return (
    <div className="space-y-6">
      {/* 컨트롤 패널 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">사업연도</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}년</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">보고서 종류</label>
            <select
              value={reportCode}
              onChange={(e) => setReportCode(e.target.value as ReportCode)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {REPORT_CODES.map((code) => (
                <option key={code} value={code}>{REPORT_CODE_LABELS[code]}</option>
              ))}
            </select>
          </div>
          <button
            onClick={fetchFinancial}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl font-semibold text-sm transition-colors shadow-md"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                조회 중...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                재무 데이터 조회
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-700 text-sm flex items-start gap-3">
          <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}

      {data && filteredItems.length > 0 && (
        <>
          {/* 재무제표 탭 */}
          {(hasCFS || hasOFS) && (
            <div className="flex gap-2">
              {hasCFS && (
                <button
                  onClick={() => setFsDiv('CFS')}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${fsDiv === 'CFS' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                >
                  연결재무제표
                </button>
              )}
              {hasOFS && (
                <button
                  onClick={() => setFsDiv('OFS')}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${fsDiv === 'OFS' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                >
                  개별재무제표
                </button>
              )}
            </div>
          )}

          {/* 주요 지표 카드 */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: '매출액', value: revenue, color: 'blue' },
              { label: '영업이익', value: operatingProfit, color: 'yellow' },
              { label: '당기순이익', value: netIncome, color: 'green' },
              { label: '자산총계', value: totalAsset, color: 'indigo' },
              { label: '부채비율', value: debtRatio !== null ? debtRatio : null, isRatio: true, color: debtRatio !== null && debtRatio > 200 ? 'red' : 'slate' },
              { label: '영업이익률', value: operatingMargin, isRatio: true, color: operatingMargin !== null && operatingMargin > 10 ? 'emerald' : 'slate' },
            ].map((metric) => (
              <div key={metric.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="text-xs text-gray-500 font-medium mb-1">{metric.label}</div>
                <div className="text-base font-bold text-gray-800 truncate">
                  {metric.value === null || metric.value === undefined
                    ? '—'
                    : metric.isRatio
                    ? `${metric.value.toFixed(1)}%`
                    : formatKRW(metric.value)}
                </div>
              </div>
            ))}
          </div>

          {/* 차트 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BalanceSheetChart items={filteredItems} />
            <IncomeStatementChart items={filteredItems} />
          </div>

          {/* AI 분석 */}
          <AIAnalysis corpName={corp.corp_name} bsns_year={year} items={filteredItems} />
        </>
      )}
    </div>
  );
}
