import { NextRequest, NextResponse } from 'next/server';
import { analyzeFinancials } from '@/lib/gemini';
import { FinancialItem } from '@/lib/openDart';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { corpName, bsns_year, items } = body as {
      corpName: string;
      bsns_year: string;
      items: FinancialItem[];
    };

    if (!corpName || !bsns_year || !items?.length) {
      return NextResponse.json(
        { error: 'corpName, bsns_year, items 필드가 필요합니다.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API 키가 설정되지 않았습니다.' },
        { status: 500 }
      );
    }

    const stream = await analyzeFinancials(corpName, bsns_year, items);
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (err) {
    console.error('Analyze error:', err);
    return NextResponse.json(
      { error: 'AI 분석 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
