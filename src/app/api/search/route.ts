import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export interface CorpItem {
  corp_code: string;
  corp_name: string;
  corp_eng_name: string;
  stock_code: string;
}

let corpData: CorpItem[] | null = null;

function loadCorpData(): CorpItem[] {
  if (corpData) return corpData;
  const filePath = path.join(process.cwd(), 'public', 'corp_data.json');
  const raw = fs.readFileSync(filePath, 'utf-8');
  corpData = JSON.parse(raw) as CorpItem[];
  return corpData;
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (!q || q.length < 1) {
    return NextResponse.json([]);
  }

  try {
    const data = loadCorpData();
    const lower = q.toLowerCase();
    const results = data
      .filter(
        (item) =>
          item.corp_name.includes(q) ||
          item.corp_eng_name.toLowerCase().includes(lower)
      )
      .slice(0, 20);
    return NextResponse.json(results);
  } catch {
    return NextResponse.json({ error: '검색 데이터를 불러오지 못했습니다.' }, { status: 500 });
  }
}
