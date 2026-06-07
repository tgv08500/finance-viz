'use client';

import { useState } from 'react';
import { CorpItem } from '@/app/api/search/route';
import SearchBar from '@/components/SearchBar';
import FinancialDashboard from '@/components/FinancialDashboard';

export default function HomePage() {
  const [selectedCorp, setSelectedCorp] = useState<CorpItem | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">FinanceViz</h1>
            <p className="text-xs text-gray-500 leading-tight hidden sm:block">OpenDART 재무 데이터 시각화 서비스</p>
          </div>
          <div className="ml-auto text-xs text-gray-400 hidden md:block">
            데이터 출처: 금융감독원 전자공시시스템 (DART)
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        {!selectedCorp && (
          <div className="text-center pt-12 pb-4">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              OpenDART 실시간 연동
            </div>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-3 leading-tight">
              기업 재무를<br />
              <span className="text-blue-600">누구나 쉽게</span> 이해하세요
            </h2>
            <p className="text-gray-500 text-lg mb-10 max-w-lg mx-auto">
              3,864개 상장·비상장 기업의 재무 데이터를<br />
              차트와 AI 해설로 한눈에 파악할 수 있습니다.
            </p>
            <div className="flex justify-center">
              <SearchBar onSelect={setSelectedCorp} />
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-10">
              {[
                { icon: '🔍', text: '3,864개 기업 검색' },
                { icon: '📊', text: '재무상태표 · 손익계산서 차트' },
                { icon: '🤖', text: 'Gemini AI 쉬운 해설' },
                { icon: '📅', text: '최근 10년 데이터' },
              ].map((f) => (
                <span key={f.text} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 shadow-sm">
                  <span>{f.icon}</span>
                  {f.text}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Company selected state */}
        {selectedCorp && (
          <div>
            {/* Company header */}
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-2xl font-extrabold text-gray-900">{selectedCorp.corp_name}</h2>
                  {selectedCorp.stock_code && (
                    <span className="bg-blue-100 text-blue-700 text-xs font-mono font-bold px-2.5 py-1 rounded-lg">
                      {selectedCorp.stock_code}
                    </span>
                  )}
                  <span className="bg-gray-100 text-gray-500 text-xs font-mono px-2 py-1 rounded-lg">
                    {selectedCorp.corp_code}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-1">{selectedCorp.corp_eng_name}</p>
              </div>
              <div className="flex items-center gap-2">
                <SearchBar onSelect={setSelectedCorp} />
                <button
                  onClick={() => setSelectedCorp(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                  title="처음으로"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </button>
              </div>
            </div>

            <FinancialDashboard corp={selectedCorp} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-gray-100 bg-white/60 py-6 text-center text-xs text-gray-400">
        <p>데이터 출처: 금융감독원 전자공시시스템(DART) · 본 서비스는 투자 권유 목적이 아닙니다.</p>
        <p className="mt-1">© 2024 FinanceViz. Powered by OpenDART & Gemini AI.</p>
      </footer>
    </div>
  );
}
