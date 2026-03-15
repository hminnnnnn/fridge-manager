interface ExpiryBannerProps {
  expiringCount: number
  expiredCount: number
}

export function ExpiryBanner({ expiringCount, expiredCount }: ExpiryBannerProps) {
  if (expiringCount === 0 && expiredCount === 0) return null

  return (
    <div className="space-y-2">
      {expiredCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          ⚠️ <strong>{expiredCount}개</strong> 재료의 유통기한이 지났어요!
        </div>
      )}
      {expiringCount > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 text-sm text-orange-700">
          ⏰ <strong>{expiringCount}개</strong> 재료의 유통기한이 임박해요!
        </div>
      )}
    </div>
  )
}
