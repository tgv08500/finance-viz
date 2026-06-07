import { GoogleGenerativeAI } from '@google/generative-ai';
import { FinancialItem, parseAmount, formatKRW } from './openDart';

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.');
  return new GoogleGenerativeAI(key);
}

function buildPrompt(
  corpName: string,
  bsns_year: string,
  items: FinancialItem[]
): string {
  const bs = items.filter((i) => i.sj_div === 'BS');
  const is = items.filter((i) => i.sj_div === 'IS');

  const findAmount = (list: FinancialItem[], name: string) => {
    const item = list.find((i) => i.account_nm === name);
    return item ? parseAmount(item.thstrm_amount) : 0;
  };

  const totalAsset = findAmount(bs, '자산총계');
  const totalLiability = findAmount(bs, '부채총계');
  const totalEquity = findAmount(bs, '자본총계');
  const revenue = findAmount(is, '매출액');
  const operatingProfit = findAmount(is, '영업이익');
  const netIncome =
    findAmount(is, '당기순이익(손실)') || findAmount(is, '당기순이익');

  const debtRatio = totalEquity > 0 ? ((totalLiability / totalEquity) * 100).toFixed(1) : 'N/A';
  const operatingMargin = revenue > 0 ? ((operatingProfit / revenue) * 100).toFixed(1) : 'N/A';
  const netMargin = revenue > 0 ? ((netIncome / revenue) * 100).toFixed(1) : 'N/A';

  const bsSummary = bs
    .map((i) => `  - ${i.account_nm}: ${i.thstrm_amount}원 (${i.currency})`)
    .join('\n');
  const isSummary = is
    .map((i) => `  - ${i.account_nm}: ${i.thstrm_amount}원 (${i.currency})`)
    .join('\n');

  return `당신은 친절한 재무 분석 전문가입니다.
아래 ${corpName}의 ${bsns_year}년 재무 데이터를 바탕으로, 금융 지식이 없는 일반인도 쉽게 이해할 수 있도록 한국어로 분석해 주세요.

## 주요 지표 요약
- 자산총계: ${formatKRW(totalAsset)}
- 부채총계: ${formatKRW(totalLiability)}
- 자본총계: ${formatKRW(totalEquity)}
- 매출액: ${formatKRW(revenue)}
- 영업이익: ${formatKRW(operatingProfit)}
- 당기순이익: ${formatKRW(netIncome)}
- 부채비율: ${debtRatio}%
- 영업이익률: ${operatingMargin}%
- 순이익률: ${netMargin}%

## 재무상태표 세부
${bsSummary}

## 손익계산서 세부
${isSummary}

다음 형식으로 분석해 주세요:

### 1. 한눈에 보는 재무 건강 상태 (⭐ 별점 포함)
### 2. 재무상태 쉽게 풀이 (자산, 부채, 자본 설명)
### 3. 수익성 분석 (매출 대비 이익 비율 등 쉬운 언어로)
### 4. 주목할 점 & 투자자에게 시사하는 바
### 5. 한 줄 총평

쉽고 친근한 언어를 사용하고, 숫자는 조/억 단위로 표현하세요. 전문 용어는 쉬운 설명을 괄호 안에 포함하세요.`;
}

export async function analyzeFinancials(
  corpName: string,
  bsns_year: string,
  items: FinancialItem[]
): Promise<ReadableStream<Uint8Array>> {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const prompt = buildPrompt(corpName, bsns_year, items);

  const result = await model.generateContentStream(prompt);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
      } catch (err) {
        console.error('Gemini stream error:', err);
      } finally {
        controller.close();
      }
    },
  });

  return stream;
}
