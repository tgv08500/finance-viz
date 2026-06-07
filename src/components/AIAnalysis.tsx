'use client';

import { useState } from 'react';
import { FinancialItem } from '@/lib/openDart';

interface Props {
  corpName: string;
  bsns_year: string;
  items: FinancialItem[];
}

export default function AIAnalysis({ corpName, bsns_year, items }: Props) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAnalyze() {
    setLoading(true);
    setText('');
    setError('');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corpName, bsns_year, items }),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error || 'AI 분석 요청 실패');
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setText((prev) => prev + chunk);
      }
    } catch {
      setError('AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  }

  function formatMarkdown(raw: string): string {
    return raw
      .replace(/### (.+)/g, '<h3 class="text-base font-bold text-gray-800 mt-4 mb-1">$1</h3>')
      .replace(/## (.+)/g, '<h2 class="text-lg font-bold text-gray-900 mt-5 mb-2">$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br />');
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            AI 재무 분석
          </h3>
          <p className="text-sm text-gray-500">Gemini 2.0 Flash · 누구나 이해하는 쉬운 해설</p>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white rounded-xl font-semibold text-sm transition-colors shadow-md"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              분석 중...
            </>
          ) : (
            <>
              <span>✨</span>
              AI 분석 시작
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
          {error}
        </div>
      )}

      {!text && !loading && !error && (
        <div className="text-center py-10 text-gray-400">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-sm">버튼을 클릭하면 AI가 재무 데이터를 쉽게 분석해드립니다.</p>
        </div>
      )}

      {text && (
        <div
          className="prose prose-sm max-w-none text-gray-700 leading-relaxed mt-4 space-y-1"
          dangerouslySetInnerHTML={{ __html: formatMarkdown(text) }}
        />
      )}

      {loading && !text && (
        <div className="flex items-center gap-3 py-8 text-purple-500">
          <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">AI가 재무 데이터를 분석하고 있습니다...</span>
        </div>
      )}
    </div>
  );
}
