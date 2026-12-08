import { useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { evaluateTodayDecision, DECISION_THRESHOLDS, type DecisionResult } from '../../lib/agri/decision'
import { formatINR } from '../../services/utils'
import { CROP_NAMES } from '../../data/crops'

export function TodaysDecisionTab() {
  const [cropName, setCropName] = useState('Tomato')
  const [currentModalPrice, setCurrentModalPrice] = useState(2750)
  const [breakEvenPrice, setBreakEvenPrice] = useState(2000)
  const [rainExpectedNext3Days, setRainExpectedNext3Days] = useState(false)
  const [weatherCondition, setWeatherCondition] = useState('Partly cloudy, dry')
  const [daysOfCover, setDaysOfCover] = useState(22)
  const [expiryRisk, setExpiryRisk] = useState<'low' | 'medium' | 'high'>('low')
  const [isSampleData, setIsSampleData] = useState(false)

  const [rulesModalOpen, setRulesModalOpen] = useState(false)

  const result: DecisionResult = evaluateTodayDecision({
    cropName,
    currentModalPrice,
    breakEvenPrice,
    rainExpectedNext3Days,
    weatherCondition,
    daysOfCover,
    expiryRisk,
    isSampleData,
  })

  const runDemoFarmer = () => {
    setCropName('Onion')
    setCurrentModalPrice(2900)
    setBreakEvenPrice(1900)
    setRainExpectedNext3Days(true)
    setWeatherCondition('Incoming rain & high humidity warning')
    setDaysOfCover(12)
    setExpiryRisk('medium')
    setIsSampleData(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-forest/30 bg-gradient-to-br from-white via-soft-sage/40 to-white p-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-[11px] font-extrabold text-white uppercase tracking-wider">
            <Sparkles size={13} /> Agri Mode · Headline Decision Engine
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-ink">Today's Decision Support</h2>
          <p className="mt-1 text-xs text-muted">
            Synthesizing market pricing margins, IMD weather forecasts, and Godown stock cover into clear selling guidance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={runDemoFarmer} variant="outline" className="gap-1.5 text-xs font-bold text-forest border-forest/40 hover:bg-forest/10">
            <RefreshCw size={14} /> Run demo farmer (5s)
          </Button>
          <Button onClick={() => setRulesModalOpen(true)} variant="ghost" className="gap-1.5 text-xs text-muted hover:text-ink">
            <HelpCircle size={15} /> How this was decided
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Large Decision Card */}
        <Card className={`border-2 p-6 shadow-xl ${
          result.outcome === 'SELL NOW'
            ? 'border-emerald-600 bg-gradient-to-br from-emerald-50/80 via-white to-emerald-50/40'
            : result.outcome === 'WAIT FOR BETTER MARKET'
              ? 'border-amber-600 bg-gradient-to-br from-amber-50/80 via-white to-amber-50/40'
              : 'border-forest bg-gradient-to-br from-soft-sage/40 via-white to-white'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-4">
            <div className="flex items-center gap-2">
              <Badge tone={result.dataSourceBadge.includes('Live') ? 'success' : 'warning'}>
                {result.dataSourceBadge}
              </Badge>
              <Badge tone={result.confidence === 'High' ? 'success' : result.confidence === 'Medium' ? 'warning' : 'critical'}>
                Confidence: {result.confidence}
              </Badge>
            </div>
            <span className="text-xs font-bold text-muted">Crop: <strong className="text-ink">{cropName}</strong></span>
          </div>

          <div className="mt-6">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted">Recommended Strategy</p>
            <h3 className={`mt-2 text-3xl sm:text-4xl font-black tracking-tight ${
              result.outcome === 'SELL NOW' ? 'text-emerald-800' : result.outcome === 'WAIT FOR BETTER MARKET' ? 'text-amber-800' : 'text-forest'
            }`}>
              {result.outcome}
            </h3>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-ink/90">
              {result.recommendedAction}
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-white/95 p-4 shadow-xs">
            <p className="text-xs font-extrabold text-ink mb-3">Ranked Signal Breakdown & Exact Metrics:</p>
            <div className="space-y-2.5">
              {result.reasons.map((reason) => (
                <div key={reason.id} className="flex items-center justify-between rounded-xl border border-line/70 bg-soft-sage/30 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    {reason.impact === 'positive' ? (
                      <TrendingUp size={15} className="text-emerald-700 shrink-0" />
                    ) : reason.impact === 'negative' ? (
                      <TrendingDown size={15} className="text-alert shrink-0" />
                    ) : (
                      <Info size={15} className="text-forest shrink-0" />
                    )}
                    <span className="font-semibold text-ink">{reason.text}</span>
                  </div>
                  <span className="font-extrabold text-forest">{reason.metric}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Interactive Input Form */}
        <Card>
          <CardHeader
            title="Farm & Market Inputs"
            description="Adjust price, weather, and Godown storage signals to test decision outputs."
            icon={<ShieldCheck size={18} />}
          />
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Crop">
                <Select value={cropName} onChange={(e) => setCropName(e.target.value)} options={CROP_NAMES.map((c) => ({ value: c, label: c }))} />
              </Field>
              <Field label="Days of Cover">
                <Input type="number" min="1" value={daysOfCover} onChange={(e) => setDaysOfCover(Number(e.target.value))} />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Current Modal Price (₹/qtl)">
                <Input type="number" min="100" value={currentModalPrice} onChange={(e) => setCurrentModalPrice(Number(e.target.value))} />
              </Field>
              <Field label="Your Break-Even (₹/qtl)">
                <Input type="number" min="100" value={breakEvenPrice} onChange={(e) => setBreakEvenPrice(Number(e.target.value))} />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Weather Condition">
                <Input value={weatherCondition} onChange={(e) => setWeatherCondition(e.target.value)} placeholder="e.g. Rainy, Sunny" />
              </Field>
              <Field label="Expiry Risk">
                <Select
                  value={expiryRisk}
                  onChange={(e) => setExpiryRisk(e.target.value as any)}
                  options={[
                    { value: 'low', label: 'Low Risk' },
                    { value: 'medium', label: 'Medium Risk' },
                    { value: 'high', label: 'High Spoilage Risk' },
                  ]}
                />
              </Field>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-line/70 bg-white/60 p-3.5 text-xs">
              <div>
                <p className="font-bold text-ink">Rain expected next 3 days?</p>
                <p className="text-[11px] text-muted">Impacts open-air transport and drying.</p>
              </div>
              <input
                type="checkbox"
                checked={rainExpectedNext3Days}
                onChange={(e) => setRainExpectedNext3Days(e.target.checked)}
                className="size-5 accent-[#344B35] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-line/70 bg-white/60 p-3.5 text-xs">
              <div>
                <p className="font-bold text-ink">Use Sample / Demo Data Mode</p>
                <p className="text-[11px] text-muted">Simulates missing live feeds (lowers confidence).</p>
              </div>
              <input
                type="checkbox"
                checked={isSampleData}
                onChange={(e) => setIsSampleData(e.target.checked)}
                className="size-5 accent-[#344B35] cursor-pointer"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Rules Popover / Modal */}
      <Modal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        title="How Today's Decision Was Calculated"
        description="Transparent rules and threshold constants from decision.ts."
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl bg-soft-sage/40 p-4">
            <p className="font-extrabold text-ink mb-1">Evaluation Formula & Thresholds:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-muted">
              <li><strong>Minimum Margin for Sell:</strong> Modal price must exceed break-even by at least 15% ({DECISION_THRESHOLDS.MIN_MARGIN_FOR_SELL_PCT * 100}%).</li>
              <li><strong>Critical Stock Cover:</strong> Godown inventory below {DECISION_THRESHOLDS.CRITICAL_DAYS_OF_COVER} days triggers urgent review.</li>
              <li><strong>Weather Impact:</strong> Rain indicators or IMD rain warnings prohibit transport and favor immediate secure dispatch or hold.</li>
              <li><strong>Confidence Grading:</strong> High when all signals align; Medium when market margin conflicts with weather/stock; Low when demo sample data is flagged.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line/70 p-4">
            <p className="font-extrabold text-ink mb-2">Rules Triggered in Current Evaluation:</p>
            <div className="space-y-1.5">
              {result.rulesTriggered.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-2 text-forest">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => setRulesModalOpen(false)}>Got it</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
