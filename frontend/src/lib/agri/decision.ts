export interface DecisionInput {
  cropName: string
  currentModalPrice: number
  breakEvenPrice: number
  rainExpectedNext3Days: boolean
  weatherCondition: string
  daysOfCover: number
  expiryRisk: 'low' | 'medium' | 'high'
  isSampleData: boolean
}

export type DecisionOutcome = 'SELL NOW' | 'HOLD' | 'WAIT FOR BETTER MARKET'
export type ConfidenceLevel = 'High' | 'Medium' | 'Low'

export interface DecisionReason {
  id: string
  text: string
  metric: string
  impact: 'positive' | 'negative' | 'neutral'
}

export interface DecisionResult {
  outcome: DecisionOutcome
  confidence: ConfidenceLevel
  reasons: DecisionReason[]
  recommendedAction: string
  dataSourceBadge: string
  rulesTriggered: string[]
}

export const DECISION_THRESHOLDS = {
  MIN_MARGIN_FOR_SELL_PCT: 0.15, // 15% above break-even
  CRITICAL_DAYS_OF_COVER: 7, // Below 7 days means inventory running low
  EXPIRY_RISK_HIGH: 'high',
  RAIN_DANGER_CONDITIONS: ['rain', 'heavy rain', 'thunderstorm', 'shower', 'wet'],
}

export function evaluateTodayDecision(input: DecisionInput): DecisionResult {
  const rulesTriggered: string[] = []
  const reasons: DecisionReason[] = []

  const marginPct = (input.currentModalPrice - input.breakEvenPrice) / input.breakEvenPrice
  const hasRain =
    input.rainExpectedNext3Days ||
    DECISION_THRESHOLDS.RAIN_DANGER_CONDITIONS.some((cond) => input.weatherCondition.toLowerCase().includes(cond))

  const isLowStock = input.daysOfCover <= DECISION_THRESHOLDS.CRITICAL_DAYS_OF_COVER
  const isHighExpiry = input.expiryRisk === 'high'

  // Evaluate outcomes
  let outcome: DecisionOutcome = 'HOLD'

  if (isHighExpiry || (hasRain && input.daysOfCover <= 14)) {
    outcome = 'SELL NOW'
    rulesTriggered.push('Urgent dispatch due to expiry risk or incoming rain threatening storage.')
  } else if (marginPct >= DECISION_THRESHOLDS.MIN_MARGIN_FOR_SELL_PCT && !hasRain) {
    outcome = 'SELL NOW'
    rulesTriggered.push(`Healthy price margin of ${(marginPct * 100).toFixed(1)}% above break-even with favorable transport weather.`)
  } else if (marginPct < 0.05 && !isHighExpiry && input.daysOfCover > 14) {
    outcome = 'WAIT FOR BETTER MARKET'
    rulesTriggered.push(`Low margin (${(marginPct * 100).toFixed(1)}%) with comfortable inventory cover (${input.daysOfCover} days).`)
  } else {
    outcome = 'HOLD'
    rulesTriggered.push('Balanced market conditions; maintain stock monitoring.')
  }

  // Build reasons with exact metrics
  reasons.push({
    id: 'r-price',
    text: `Current modal price (₹${input.currentModalPrice}) vs. break-even (₹${input.breakEvenPrice})`,
    metric: `${(marginPct * 100).toFixed(1)}% margin`,
    impact: marginPct >= 0.15 ? 'positive' : marginPct > 0 ? 'neutral' : 'negative',
  })

  reasons.push({
    id: 'r-weather',
    text: `Weather forecast (${input.weatherCondition}${hasRain ? ' — Rain warning' : ' — Dry & favorable'})`,
    metric: hasRain ? 'Rain risk detected' : 'Clear for transport',
    impact: hasRain ? 'negative' : 'positive',
  })

  reasons.push({
    id: 'r-stock',
    text: `Godown inventory position (${input.daysOfCover} days cover, ${input.expiryRisk} expiry risk)`,
    metric: `${input.daysOfCover} days stock`,
    impact: isHighExpiry || isLowStock ? 'negative' : 'positive',
  })

  // Confidence determination
  let confidence: ConfidenceLevel = 'High'
  if (input.isSampleData) {
    confidence = 'Low'
    rulesTriggered.push('Sample / mock data detected — confidence downgraded to Low.')
  } else {
    // Check signal alignment
    const priceSignal = marginPct >= 0.15 ? 'sell' : 'hold'
    const weatherSignal = hasRain ? 'sell' : 'hold'
    const stockSignal = isHighExpiry ? 'sell' : 'hold'

    if (priceSignal !== weatherSignal || weatherSignal !== stockSignal) {
      confidence = 'Medium'
      rulesTriggered.push('Conflicting signals between market margin, weather, and stock cover — confidence set to Medium.')
    } else {
      confidence = 'High'
      rulesTriggered.push('All market, weather, and inventory signals align.')
    }
  }

  // Recommended Action
  let recommendedAction = ''
  if (outcome === 'SELL NOW') {
    recommendedAction = `Dispatch ${input.cropName} batch to nearest APMC Mandi immediately to lock in modal pricing before weather or expiry impacts occur.`
  } else if (outcome === 'WAIT FOR BETTER MARKET') {
    recommendedAction = `Hold ${input.cropName} stock in Godown ventilation mode; projected regional demand suggests firmer modal pricing next week.`
  } else {
    recommendedAction = `Maintain standard storage monitoring for ${input.cropName}. Review temperature and humidity daily.`
  }

  return {
    outcome,
    confidence,
    reasons,
    recommendedAction,
    dataSourceBadge: input.isSampleData ? 'Demo Sample Data' : 'Live Verified Feed',
    rulesTriggered,
  }
}
