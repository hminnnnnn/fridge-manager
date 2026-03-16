import { GoogleGenerativeAI } from '@google/generative-ai'
import type { ScannedItem } from './types'

const SCAN_PROMPT = `이 이미지는 온라인 쇼핑앱(쿠팡, 컬리, 와이즐리 등)의 구매 내역 스크린샷입니다.
이미지에서 구매한 식료품 목록을 추출해주세요.

반드시 아래 JSON 형식으로만 응답해주세요:
{
  "items": [
    {
      "name": "상품명",
      "quantity": 수량(숫자),
      "unit": "단위(개/g/ml/팩/봉/병/캔/박스 중 하나)",
      "price": 가격(숫자, 없으면 null),
      "category": "카테고리(육류/해산물/채소/과일/유제품/냉동/양념/음료/기타 중 하나)",
      "storage_type": "보관방식(냉장/냉동/실온 중 하나)"
    }
  ],
  "source_detected": "쇼핑앱(coupang/kurly/wisely/other 중 하나)",
  "confidence": "인식신뢰도(high/medium/low 중 하나)"
}

주의사항:
- 식료품이 아닌 항목(배송비, 할인 등)은 제외
- 수량이 명시되지 않으면 1로 설정
- 카테고리와 보관방식은 상품 특성에 맞게 판단
- JSON만 출력하세요. 다른 텍스트는 포함하지 마세요.`

interface VisionResult {
  items: ScannedItem[]
  source_detected: string
  confidence: string
}

export function parseClaudeResponse(text: string): VisionResult {
  const empty: VisionResult = { items: [], source_detected: 'other', confidence: 'low' }

  try {
    const parsed = JSON.parse(text)
    if (parsed.items && Array.isArray(parsed.items)) return parsed
    return empty
  } catch {
    const match = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
    if (match) {
      try {
        const parsed = JSON.parse(match[1])
        if (parsed.items && Array.isArray(parsed.items)) return parsed
      } catch {
        return empty
      }
    }
    return empty
  }
}

export async function analyzeScreenshot(imageBase64: string, mediaType: string): Promise<VisionResult> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: mediaType,
        data: imageBase64,
      },
    },
    { text: SCAN_PROMPT },
  ])

  const text = result.response.text()
  if (!text) {
    return { items: [], source_detected: 'other', confidence: 'low' }
  }

  return parseClaudeResponse(text)
}
