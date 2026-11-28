import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BellPlus,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Handshake,
  IndianRupee,
  MapPin,
  PackageCheck,
  Scale,
  Store,
  Trash2,
  TrendingUp,
  Truck,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { DemoNote } from '../../components/common/DemoNote'
import { FilterBar } from '../../components/common/FilterBar'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { DataTable } from '../../components/ui/Table'
import type { Column } from '../../components/ui/Table'
import { TrendChart } from '../../components/charts/TrendChart'
import { StatCard } from '../../components/common/StatCard'
import { KrishiFarmMap } from '../../components/maps/KrishiFarmMap'
import { useApp } from '../../services/store'
import { useToast } from '../../context/ToastContext'
import { mandiService } from '../../services/mandiService'
import { formatDate, formatINR } from '../../services/utils'
import { CROP_NAMES } from '../../data/crops'
import type { CollectiveLot, MandiPrice, OrderMilestone } from '../../types'

export function MandiSmartPage() {
  const {
    farms,
    customCrops,
    mandiPrices,
    mandiAlerts,
    collectiveLots,
    buyerDemands,
    orderMilestones,
    addMandiAlert,
    removeMandiAlert,
    createCollectiveLot,
    matchLotWithBuyer,
    advanceMilestone,
  } = useApp()
  const { show } = useToast()

  const activeFarm = farms[0]
  const farmerCrops = useMemo(
    () => new Set([...(activeFarm?.plots.map((p) => p.crop) ?? []), ...customCrops, 'Tomato', 'Onion', 'Wheat', 'Grapes']),
    [activeFarm, customCrops],
  )

  const [activeTab, setActiveTab] = useState<'discovery' | 'collective' | 'orders' | 'grading'>('discovery')

  // Price Discovery state
  const [crop, setCrop] = useState('Tomato')
  const [state, setState] = useState('All states')
  const [district, setDistrict] = useState('All districts')
  const [query, setQuery] = useState('')
  const [quantity, setQuantity] = useState(25)
  const [transport, setTransport] = useState(3500)
  const [handling, setHandling] = useState(500)

  // Price Alert modal
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertCrop, setAlertCrop] = useState('Tomato')
  const [alertDistrict, setAlertDistrict] = useState('Nashik')
  const [targetPrice, setTargetPrice] = useState(1900)
  const [savingAlert, setSavingAlert] = useState(false)

  // Collective Lot modal
  const [lotModalOpen, setLotModalOpen] = useState(false)
  const [fpoName, setFpoName] = useState('Nashik Agro FPO')
  const [lotCrop, setLotCrop] = useState('Onion')
  const [lotQty, setLotQty] = useState(50)
  const [lotGrade, setLotGrade] = useState<CollectiveLot['qualityGrade']>('Grade A (Export)')
  const [lotTarget, setLotTarget] = useState(2400)
  const [lotLocation, setLotLocation] = useState('Lasalgaon, Nashik')
  const [savingLot, setSavingLot] = useState(false)

  const [mandiSearchNonce, setMandiSearchNonce] = useState(0)
  const [foundPlaces, setFoundPlaces] = useState<
    Array<{ id: string; displayName: string; formattedAddress: string; googleMapsURI?: string }>
  >([])

  const mandiSearchQuery =
    `APMC agricultural mandi market ${district !== 'All districts' ? district : ''} ${state !== 'All states' ? state : 'Maharashtra, India'}`.trim()

  const stateOptions = useMemo(() => Array.from(new Set(mandiPrices.map((row) => row.state))).sort(), [mandiPrices])
  const districtOptions = useMemo(() => Array.from(new Set(mandiPrices.map((row) => row.district))).sort(), [mandiPrices])

  const rows = useMemo(
    () => mandiService.filter(mandiPrices, { crop, state, district, query }),
    [mandiPrices, crop, state, district, query],
  )
  const summary = useMemo(() => mandiService.summary(rows), [rows])
  const trend = useMemo(() => mandiService.trend(crop), [crop])
  const estimateGross = quantity * summary.modal
  const estimateNet = estimateGross - transport - handling

  const columns: Column<MandiPrice>[] = [
    {
      key: 'mandi',
      label: 'Mandi Market',
      render: (row) => (
        <div>
          <p className="font-bold text-ink">{row.mandi}</p>
          <p className="text-[11px] text-muted">
            {row.district}, {row.state}
          </p>
        </div>
      ),
    },
    { key: 'min', label: 'Min Price', render: (row) => formatINR(row.minPrice) },
    { key: 'max', label: 'Max Price', render: (row) => formatINR(row.maxPrice) },
    {
      key: 'modal',
      label: 'Modal Price',
      render: (row) => <span className="font-extrabold text-forest">{formatINR(row.modalPrice)}</span>,
    },
    {
      key: 'change',
      label: 'Trend',
      render: (row) => (
        <Badge tone={row.changePct >= 0 ? 'success' : 'critical'}>
          {row.changePct >= 0 ? '+' : ''}
          {row.changePct}%
        </Badge>
      ),
    },
    { key: 'date', label: 'Updated', render: (row) => <span className="text-xs text-muted">{formatDate(row.date)}</span> },
  ]

  const createAlert = async () => {
    if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
      show('Invalid target', 'Enter a positive target price.', 'warning')
      return
    }
    setSavingAlert(true)
    try {
      await addMandiAlert({ crop: alertCrop, district: alertDistrict, targetPrice })
      setAlertOpen(false)
      show('Price alert created', `Alert for ${alertCrop} in ${alertDistrict} saved to database.`, 'success')
    } catch (err) {
      show('Unable to create alert', err instanceof Error ? err.message : 'Backend error.', 'critical')
    } finally {
      setSavingAlert(false)
    }
  }

  const deleteAlert = async (id: string) => {
    try {
      await removeMandiAlert(id)
      show('Alert removed', 'Price alert deleted from database.', 'info')
    } catch (err) {
      show('Unable to remove alert', err instanceof Error ? err.message : 'Backend error.', 'critical')
    }
  }

  const handleCreateLot = async (event: FormEvent) => {
    event.preventDefault()
    if (!fpoName.trim() || lotQty <= 0 || lotTarget <= 0) {
      show('Invalid lot details', 'Please fill in valid quantity and target price.', 'warning')
      return
    }
    setSavingLot(true)
    try {
      await createCollectiveLot({
        fpoName: fpoName.trim(),
        crop: lotCrop,
        quantityQuintals: lotQty,
        qualityGrade: lotGrade,
        targetPricePerQtl: lotTarget,
        location: lotLocation.trim() || 'Nashik',
      })
      setLotModalOpen(false)
      show('Collective Lot Published', 'FPO produce aggregate lot successfully signalled to verified buyers.', 'success')
    } catch (err) {
      show('Unable to publish lot', err instanceof Error ? err.message : 'Database error.', 'critical')
    } finally {
      setSavingLot(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="PS 04 · Farmers • Markets & Fair Income"
        title="MandiLens — Transparent Markets and Collective Selling"
        description="Compare APMC mandi prices, estimate net realizations after transport & handling, coordinate FPO bulk lots, and track delivery and payment milestones."
        badge={<DemoNote label="MandiLens Market Intelligence" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setAlertOpen(true)}>
              <BellPlus size={15} /> Price Alert
            </Button>
            <Button onClick={() => setLotModalOpen(true)}>
              <PackageCheck size={15} /> Publish FPO Lot
            </Button>
          </div>
        }
      />

      <div className="mt-2 flex flex-wrap gap-2 border-b border-line pb-4">
        {[
          { id: 'discovery', label: 'Price Discovery & Net Estimator', icon: <Store size={15} /> },
          { id: 'collective', label: `Collective Selling Hub (${collectiveLots.length})`, icon: <Handshake size={15} /> },
          { id: 'orders', label: `Verified Buyer Orders (${orderMilestones.length})`, icon: <Truck size={15} /> },
          { id: 'grading', label: 'Grading & Buyer Explainer', icon: <FileText size={15} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              activeTab === tab.id ? 'bg-forest text-white shadow-sm' : 'bg-white/80 text-ink hover:bg-soft-sage/50'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'discovery' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Mandis compared" value={summary.mandiCount} detail="Matching current filters" icon={<Store size={18} />} />
            <StatCard label="Lowest minimum" value={formatINR(summary.min)} detail="Sample minimum price" icon={<IndianRupee size={18} />} />
            <StatCard label="Highest maximum" value={formatINR(summary.max)} detail="Sample maximum price" icon={<TrendingUp size={18} />} />
            <StatCard label="Average modal" value={formatINR(summary.modal)} detail="Used in net realization" icon={<Calculator size={18} />} tone="forest" />
          </div>

          <FilterBar
            search={query}
            onSearch={setQuery}
            placeholder="Search mandi, district or state…"
            selects={[
              {
                label: 'Crop',
                value: crop,
                onChange: setCrop,
                options: [{ value: 'All crops', label: 'All crops' }, ...CROP_NAMES.map((name) => ({ value: name, label: name }))],
              },
              {
                label: 'State',
                value: state,
                onChange: setState,
                options: [{ value: 'All states', label: 'All states' }, ...stateOptions.map((name) => ({ value: name, label: name }))],
              },
              {
                label: 'District',
                value: district,
                onChange: setDistrict,
                options: [{ value: 'All districts', label: 'All districts' }, ...districtOptions.map((name) => ({ value: name, label: name }))],
              },
            ]}
            onReset={() => {
              setCrop('Tomato')
              setState('All states')
              setDistrict('All districts')
              setQuery('')
            }}
          />

          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            <Card>
              <CardHeader
                title="Mandi price comparison table"
                description="Comparing modal, min and max prices with price change indicators."
                icon={<Store size={18} />}
                action={<DemoNote label="Sample APMC dataset" />}
              />
              <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} compact={false} />
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader title="Modal price trend" description={`Historical sample trend for ${crop}.`} icon={<TrendingUp size={18} />} />
                <TrendChart data={trend} xKey="day" yKey="price" name="Modal price (₹/qtl)" height={220} />
              </Card>

              <Card className="border-forest/30 bg-gradient-to-br from-white via-soft-sage/30 to-white">
                <CardHeader
                  title="Net Realization Estimator"
                  description="Calculate net payout after transport, handling, and commission deductions."
                  icon={<Calculator size={18} />}
                />
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    <Field label="Qty (qtl)">
                      <Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                    </Field>
                    <Field label="Transport (₹)">
                      <Input type="number" min="0" value={transport} onChange={(e) => setTransport(Number(e.target.value))} />
                    </Field>
                    <Field label="Handling (₹)">
                      <Input type="number" min="0" value={handling} onChange={(e) => setHandling(Number(e.target.value))} />
                    </Field>
                  </div>

                  <div className="rounded-2xl bg-forest p-4 text-white shadow-sm">
                    <div className="flex items-center justify-between text-xs text-white/80">
                      <span>Gross estimate ({quantity} qtl @ {formatINR(summary.modal)}/qtl)</span>
                      <span className="font-bold">{formatINR(estimateGross)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-amber-200">
                      <span>Deductions (Transport + Handling)</span>
                      <span className="font-bold">− {formatINR(transport + handling)}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-sage">Net Realization</span>
                      <span className="text-lg font-extrabold text-white">{formatINR(estimateNet)}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted">
                    Transparent cost breakdown prevents distress sales by factoring freight and weighing commissions into farmgate earnings.
                  </p>
                </div>
              </Card>
            </div>
          </div>

          <Card className="mt-6">
            <CardHeader
              title="Google Maps APMC Mandi Finder"
              description="Discover verified wholesale markets, weighbridges, and transport providers near you."
              icon={<MapPin size={18} />}
              action={
                <Button variant="outline" onClick={() => setMandiSearchNonce((n) => n + 1)}>
                  <MapPin size={14} /> Locate Markets in {district !== 'All districts' ? district : state !== 'All states' ? state : 'India'}
                </Button>
              }
            />
            <KrishiFarmMap
              markers={[]}
              enablePlaceSearch
              defaultSearchQuery={mandiSearchQuery}
              autoSearchNonce={mandiSearchNonce}
              searchPlaceholder="Search APMC Mandi or wholesale market..."
              onPlacesFound={(places) => setFoundPlaces(places)}
            />
            {foundPlaces.length > 0 ? (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {foundPlaces.map((place) => (
                  <div key={place.id} className="rounded-xl border border-line/70 bg-white/70 p-3 text-xs">
                    <p className="font-bold text-ink">{place.displayName}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{place.formattedAddress}</p>
                    {place.googleMapsURI ? (
                      <a
                        href={place.googleMapsURI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline"
                      >
                        Directions on Google Maps <ExternalLink size={11} />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      )}

      {activeTab === 'collective' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-forest/30 bg-soft-sage/40 p-5">
            <div>
              <h2 className="text-base font-extrabold text-ink">FPO & Farmer Group Aggregation Hub</h2>
              <p className="mt-0.5 text-xs text-muted">
                Combine smallholder produce into bulk lots (50+ quintals) to secure institutional buyer contracts, better grading premiums, and reduced logistics overhead.
              </p>
            </div>
            <Button onClick={() => setLotModalOpen(true)}>
              <PackageCheck size={16} /> Publish New FPO Lot
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collectiveLots.map((lot) => (
              <Card key={lot.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={lot.status === 'matched' ? 'success' : 'warning'}>
                      {lot.status === 'matched' ? 'Matched with Buyer' : 'Open for Bidding'}
                    </Badge>
                    <span className="text-[11px] font-bold text-muted">{lot.createdAt}</span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-ink">{lot.fpoName}</h3>
                  <p className="text-xs font-semibold text-forest">
                    {lot.crop} · {lot.quantityQuintals} Quintals
                  </p>
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between rounded-xl bg-soft-sage/40 px-3 py-2">
                      <span className="text-muted">Quality Grade</span>
                      <span className="font-bold text-ink">{lot.qualityGrade}</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-soft-sage/40 px-3 py-2">
                      <span className="text-muted">Target Price</span>
                      <span className="font-extrabold text-forest">{formatINR(lot.targetPricePerQtl)} / qtl</span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-soft-sage/40 px-3 py-2">
                      <span className="text-muted">Location</span>
                      <span className="font-bold text-ink">{lot.location}</span>
                    </div>
                    {lot.buyerName ? (
                      <div className="flex justify-between rounded-xl bg-emerald-50 px-3 py-2 text-emerald-900">
                        <span className="font-semibold">Matched Buyer</span>
                        <span className="font-extrabold">{lot.buyerName}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  {lot.status === 'open' ? (
                    <Button
                      className="w-full text-xs"
                      onClick={() => {
                        const buyer = prompt('Enter verified buyer name to match this FPO lot:', 'Reliance Fresh Mart')
                        if (buyer) void matchLotWithBuyer(lot.id, buyer)
                      }}
                    >
                      <Handshake size={14} /> Match with Buyer
                    </Button>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-100 py-2 text-xs font-bold text-emerald-900">
                      <CheckCircle2 size={14} /> Contract Active & Milestones Tracked
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader
                title="Verified Buyer Demand Board"
                description="Active institutional requirements looking for bulk agricultural produce."
                icon={<Store size={18} />}
              />
              <div className="space-y-3">
                {buyerDemands.map((demand) => {
                  const isMatchedToFarm = farmerCrops.has(demand.crop)
                  return (
                    <div
                      key={demand.id}
                      className={`rounded-2xl border p-4 ${
                        isMatchedToFarm ? 'border-forest bg-soft-sage/35 shadow-xs' : 'border-line/70 bg-white/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-forest">{demand.buyerName}</span>
                        {isMatchedToFarm ? (
                          <Badge tone="success">✓ Matched to your farm ({demand.crop})</Badge>
                        ) : (
                          <Badge tone="info">Payment in {demand.paymentTimelineDays} days</Badge>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-extrabold text-ink">
                        Required: {demand.requiredQuantityQuintals} qtl of {demand.crop} ({demand.gradeNeeded})
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                        <span>
                          Max Buyer Offer: <strong className="text-ink">{formatINR(demand.maxPricePerQtl)} / qtl</strong>
                        </span>
                        <span>
                          Delivery Hub: <strong className="text-ink">{demand.location}</strong>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Order Milestone & Weighing Tracker"
                description="Real-time tracking of weighing records, transit status, and settlement cycles."
                icon={<Truck size={18} />}
              />
              <div className="space-y-4">
                {orderMilestones.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-forest/35 bg-soft-sage/30 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-ink">{m.crop} · {m.quantity} Quintals</span>
                      <Badge tone={m.status === 'payment_confirmed' ? 'success' : 'warning'}>
                        {m.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-white/80 p-2.5">
                        <span className="text-muted">Weighbridge Record</span>
                        <p className="font-extrabold text-ink">{m.weighingRecordTonnes} Tonnes verified</p>
                      </div>
                      <div className="rounded-xl bg-white/80 p-2.5">
                        <span className="text-muted">Net Realization</span>
                        <p className="font-extrabold text-forest">{formatINR(m.netRealization)}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3 text-xs">
                      <span className="text-muted">Advance status stage:</span>
                      <div className="flex gap-1.5">
                        <select
                          value={m.status}
                          onChange={(e) => void advanceMilestone(m.id, e.target.value as OrderMilestone['status'])}
                          className="rounded-xl border border-line bg-white px-2 py-1 text-xs font-bold text-ink"
                        >
                          <option value="weighing_verified">Weighing Verified</option>
                          <option value="dispatch_scheduled">Dispatch Scheduled</option>
                          <option value="in_transit">In Transit</option>
                          <option value="delivered">Delivered</option>
                          <option value="payment_confirmed">Payment Confirmed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'grading' && (
        <div className="mt-6 space-y-6">
          <Card>
            <CardHeader
              title="Grading & Buyer Quality Standards Explainer"
              description="Understand quality requirements, moisture thresholds, and export grading parameters to maximize market value."
              icon={<FileText size={18} />}
            />
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-line/80 bg-white/80 p-5 shadow-xs">
                <span className="inline-flex rounded-xl bg-emerald-100 p-2.5 text-emerald-800"><Scale size={18} /></span>
                <h3 className="mt-4 text-base font-extrabold text-ink">Grade A (Export Standard)</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Strict sizing uniformity, zero insect or borer damage, spotless skin/peel, and moisture content strictly below 12%. Commands 25-40% price premium in institutional and export markets.
                </p>
              </div>

              <div className="rounded-2xl border border-line/80 bg-white/80 p-5 shadow-xs">
                <span className="inline-flex rounded-xl bg-amber-100 p-2.5 text-amber-800"><Scale size={18} /></span>
                <h3 className="mt-4 text-base font-extrabold text-ink">Grade B (Standard APMC)</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Standard commercial sizing with minor sorting tolerances. Suitable for regional wholesale mandis, retail supermarket chains, and local processing units.
                </p>
              </div>

              <div className="rounded-2xl border border-line/80 bg-white/80 p-5 shadow-xs">
                <span className="inline-flex rounded-xl bg-blue-100 p-2.5 text-blue-800"><Scale size={18} /></span>
                <h3 className="mt-4 text-base font-extrabold text-ink">FAQ (Fair Average Quality)</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Baseline government and APMC procurement standard. Allows standard foreign matter and moisture limits up to 14%. Accepted for MSP and bulk grain storage reserves.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Publish FPO Lot Modal */}
      <Modal open={lotModalOpen} onClose={() => setLotModalOpen(false)} title="Publish FPO Collective Lot" description="Signal aggregate produce quantity and quality grade to verified buyers.">
        <form onSubmit={handleCreateLot} className="space-y-4">
          <Field label="FPO / Farmer Group Name">
            <Input value={fpoName} onChange={(e) => setFpoName(e.target.value)} placeholder="e.g. Nashik Onion Growers FPO" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Crop">
              <Select value={lotCrop} onChange={(e) => setLotCrop(e.target.value)} options={CROP_NAMES.map((c) => ({ value: c, label: c }))} />
            </Field>
            <Field label="Quantity (Quintals)">
              <Input type="number" min="5" value={lotQty} onChange={(e) => setLotQty(Number(e.target.value))} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quality Grade">
              <Select
                value={lotGrade}
                onChange={(e) => setLotGrade(e.target.value as CollectiveLot['qualityGrade'])}
                options={[
                  { value: 'Grade A (Export)', label: 'Grade A (Export)' },
                  { value: 'Grade B (Standard)', label: 'Grade B (Standard)' },
                  { value: 'Fair Average Quality (FAQ)', label: 'Fair Average Quality (FAQ)' },
                ]}
              />
            </Field>
            <Field label="Target Price (₹/qtl)">
              <Input type="number" min="100" value={lotTarget} onChange={(e) => setLotTarget(Number(e.target.value))} />
            </Field>
          </div>
          <Field label="Dispatch Location / Hub">
            <Input value={lotLocation} onChange={(e) => setLotLocation(e.target.value)} placeholder="e.g. Lasalgaon Mandi, Nashik" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setLotModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingLot}>
              {savingLot ? 'Publishing…' : 'Publish Lot'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Price Alert Modal */}
      <Modal open={alertOpen} onClose={() => setAlertOpen(false)} title="Create a price alert" description="Get notified when modal prices reach your target threshold.">
        <div className="space-y-4">
          <Field label="Crop">
            <Select value={alertCrop} onChange={(e) => setAlertCrop(e.target.value)} options={CROP_NAMES.map((name) => ({ value: name, label: name }))} />
          </Field>
          <Field label="District">
            <Select value={alertDistrict} onChange={(e) => setAlertDistrict(e.target.value)} options={districtOptions.map((name) => ({ value: name, label: name }))} />
          </Field>
          <Field label="Target modal price (₹/qtl)">
            <Input type="number" min="1" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value))} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAlertOpen(false)}>Cancel</Button>
            <Button onClick={() => void createAlert()} disabled={savingAlert}>{savingAlert ? 'Saving…' : 'Create alert'}</Button>
          </div>
        </div>
      </Modal>

      <Card className="mt-6">
        <CardHeader title="Saved price alerts" description="Active price alerts created from this portal." icon={<BellPlus size={18} />} />
        <div className="space-y-2">
          {mandiAlerts.map((alert) => (
            <div key={alert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/70 bg-white/60 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-soft-sage text-forest"><MapPin size={16} /></span>
                <div>
                  <p className="text-sm font-bold text-ink">{alert.crop} · {alert.district}</p>
                  <p className="text-[11px] text-muted">Target {formatINR(alert.targetPrice)} · created {formatDate(alert.createdAt)}</p>
                </div>
              </div>
              <button type="button" onClick={() => void deleteAlert(alert.id)} className="flex size-9 items-center justify-center rounded-xl text-muted hover:bg-[#FBE7E3] hover:text-alert" aria-label="Remove alert"><Trash2 size={15} /></button>
            </div>
          ))}
          {mandiAlerts.length === 0 ? <p className="py-8 text-center text-sm text-muted">No price alerts yet.</p> : null}
        </div>
      </Card>
    </div>
  )
}
