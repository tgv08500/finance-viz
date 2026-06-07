import { NextRequest, NextResponse } from 'next/server';
import { OpenDartResponse } from '@/lib/openDart';

const OPENDART_BASE = 'https://opendart.fss.or.kr/api/fnlttSinglAcnt.json';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const corp_code = searchParams.get('corp_code');
  const bsns_year = searchParams.get('bsns_year');
  const reprt_code = searchParams.get('reprt_code');

  if (!corp_code || !bsns_year || !reprt_code) {
    return NextResponse.json(
      { error: 'corp_code, bsns_year, reprt_code 파라미터가 필요합니다.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENDART_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenDART API 키가 설정되지 않았습니다.' },
      { status: 500 }
    );
  }

  const url = new URL(OPENDART_BASE);
  url.searchParams.set('crtfc_key', apiKey);
  url.searchParams.set('corp_code', corp_code);
  url.searchParams.set('bsns_year', bsns_year);
  url.searchParams.set('reprt_code', reprt_code);

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `OpenDART 응답 오류: ${res.status}` },
        { status: 502 }
      );
    }

    const data: OpenDartResponse = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error('OpenDART fetch error:', err);
    return NextResponse.json(
      { error: 'OpenDART API 호출 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
