'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { CorpItem } from '@/app/api/search/route';

interface SearchBarProps {
  onSelect: (corp: CorpItem) => void;
}

export default function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CorpItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<CorpItem | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const fetchResults = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data: CorpItem[] = await res.json();
      setResults(data);
      setOpen(data.length > 0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchResults(query), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchResults]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSelect(corp: CorpItem) {
    setSelected(corp);
    setQuery(corp.corp_name);
    setOpen(false);
    onSelect(corp);
  }

  function handleClear() {
    setQuery('');
    setSelected(null);
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-xl">
      <div className="flex items-center gap-2 bg-white border-2 border-blue-200 rounded-2xl px-4 py-3 shadow-md focus-within:border-blue-500 transition-colors">
        <svg className="w-5 h-5 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          className="flex-1 outline-none text-gray-800 text-base placeholder-gray-400 bg-transparent"
          placeholder="회사명 또는 영문명으로 검색 (예: 삼성전자)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          onFocus={() => { if (results.length > 0) setOpen(true); }}
        />
        {loading && (
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0" />
        )}
        {(query || selected) && !loading && (
          <button onClick={handleClear} className="text-gray-400 hover:text-gray-600 shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl max-h-72 overflow-y-auto">
          {results.map((corp) => (
            <li
              key={corp.corp_code}
              className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
              onMouseDown={() => handleSelect(corp)}
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-800 truncate">{corp.corp_name}</div>
                <div className="text-xs text-gray-400 truncate">{corp.corp_eng_name}</div>
              </div>
              <div className="text-right shrink-0">
                {corp.stock_code && (
                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-mono">
                    {corp.stock_code}
                  </span>
                )}
                <div className="text-xs text-gray-400 mt-0.5 font-mono">{corp.corp_code}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>
            <strong>{selected.corp_name}</strong> 선택됨
            {selected.stock_code && ` · 종목코드 ${selected.stock_code}`}
            {' · corp_code '}
            <code className="font-mono bg-gray-100 px-1 rounded">{selected.corp_code}</code>
          </span>
        </div>
      )}
    </div>
  );
}
