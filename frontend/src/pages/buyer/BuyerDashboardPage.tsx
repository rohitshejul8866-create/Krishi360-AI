import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Building2,
  CheckCircle2,
  Handshake,
  IndianRupee,
  PackageCheck,
  Plus,
  Scale,
  Store,
  Truck,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { DemoNote } from '../../components/common/DemoNote'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { StatCard } from '../../components/common/StatCard'
import { useApp } from '../../services/store'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatINR } from '../../services/utils'
import { CROP_NAMES } from '../../data/crops'
import type { BuyerDemand, CollectiveLot } from '../../types'

export function BuyerDashboardPage() {
  const { user } = useAuth()
  const { collectiveLots, buyerDemands, orderMilestones, matchLotWithBuyer } = useApp()
  const { show } = useToast()

  const [demandModalOpen, setDemandModalOpen] = useState(false)
  const [crop, setCrop] = useState('Tomato')
  const [qty, setQty] = useState(40)
  const [grade, setGrade] = useState('Grade B (Standard)')
  const [maxPrice, setMaxPrice] = useState(2700)
  const [paymentDays, setPaymentDays] = useState(7)
  const [location, setLocation] = useState('Mumbai DC')
  const [savingDemand, setSavingDemand] = useState(false)

  // Local buyer demands list
  const [demands, setDemands] = useState<BuyerDemand[]>(buyerDemands)

  const handlePostDemand = (e: FormEvent) => {
    e.preventDefault()
    if (qty <= 0 || maxPrice <= 0) {
      show('Invalid demand', 'Please enter valid quantity and price.', 'warning')
      return
    }
    setSavingDemand(true)
    const newDemand: BuyerDemand = {
      id: `bd-${Date.now()}`,
      buyerName: user?.organisation || user?.name || 'Verified Agro Buyer',
      crop,
      requiredQuantityQuintals: qty,
      gradeNeeded: grade,
      maxPricePerQtl: maxPrice,
      paymentTimelineDays: paymentDays,
      location,
      status: 'active',
    }
    setDemands((prev) => [newDemand, ...prev])
    setDemandModalOpen(false)
    setSavingDemand(false)
    show('Demand Published', 'Your produce demand has been broadcasted to all FPOs and farmer groups.', 'success')
  }

  return (
    <div>
      <PageHeader
        eyebrow="Buyer Portal · Institutional Procurement"
        title={`Welcome, ${user?.name || 'Verified Buyer'}.`}
        description="Manage bulk crop procurement, match FPO collective lots, and oversee delivery weighing and settlement cycles."
        badge={<DemoNote label="Verified Buyer Account" />}
        actions={
          <Button onClick={() => setDemandModalOpen(true)}>
            <Plus size={15} /> Post Produce Demand
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active FPO Lots" value={collectiveLots.length} detail="Open for bidding" icon={<Store size={18} />} />
        <StatCard label="My Posted Demands" value={demands.length} detail="Institutional requirements" icon={<Building2 size={18} />} />
        <StatCard label="Matched Contracts" value={collectiveLots.filter((l) => l.status === 'matched').length} detail="Weighing verified" icon={<Handshake size={18} />} />
        <StatCard label="Active Orders" value={orderMilestones.length} detail="In transit / settlement" icon={<Truck size={18} />} tone="forest" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Available FPO Collective Lots"
            description="Batch-aggregated produce from farmer groups ready for institutional purchase."
            icon={<PackageCheck size={18} />}
          />
          <div className="space-y-3">
            {collectiveLots.map((lot) => (
              <div key={lot.id} className="rounded-2xl border border-line/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-ink">{lot.fpoName}</span>
                  <Badge tone={lot.status === 'matched' ? 'success' : 'warning'}>
                    {lot.status === 'matched' ? 'Matched' : 'Open Lot'}
                  </Badge>
                </div>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {lot.quantityQuintals} Quintals of {lot.crop} ({lot.qualityGrade})
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>Target: <strong className="text-ink">{formatINR(lot.targetPricePerQtl)} / qtl</strong></span>
                  <span>Hub: <strong className="text-ink">{lot.location}</strong></span>
                </div>
                {lot.status === 'open' ? (
                  <div className="mt-4 flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => {
                        void matchLotWithBuyer(lot.id, user?.organisation || user?.name || 'Verified Buyer')
                        show('Lot Matched', `Successfully acquired contract for ${lot.fpoName}`, 'success')
                      }}
                    >
                      <Handshake size={13} /> Secure Contract
                    </Button>
                  </div>
                ) : (
                  <p className="mt-3 text-right text-[11px] font-bold text-emerald-700">
                    ✓ Secured by {lot.buyerName || 'You'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="My Posted Demands & Requirements"
            description="Produce types and grades your enterprise is actively buying."
            icon={<Store size={18} />}
          />
          <div className="space-y-3">
            {demands.map((d) => (
              <div key={d.id} className="rounded-2xl border border-line/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-ink">{d.crop} · {d.requiredQuantityQuintals} qtl</span>
                  <Badge tone="success">Net {d.paymentTimelineDays} days</Badge>
                </div>
                <p className="mt-2 text-xs font-semibold text-muted">Grade needed: <strong className="text-ink">{d.gradeNeeded}</strong></p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span>Max Bid: <strong className="text-forest">{formatINR(d.maxPricePerQtl)} / qtl</strong></span>
                  <span>Delivery: <strong className="text-ink">{d.location}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={demandModalOpen} onClose={() => setDemandModalOpen(false)} title="Post Produce Demand" description="Broadcast your enterprise purchasing requirements to registered FPOs.">
        <form onSubmit={handlePostDemand} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Crop">
              <Select value={crop} onChange={(e) => setCrop(e.target.value)} options={CROP_NAMES.map((c) => ({ value: c, label: c }))} />
            </Field>
            <Field label="Quantity (Quintals)">
              <Input type="number" min="5" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quality Grade">
              <Select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                options={[
                  { value: 'Grade A (Export)', label: 'Grade A (Export)' },
                  { value: 'Grade B (Standard)', label: 'Grade B (Standard)' },
                  { value: 'Fair Average Quality (FAQ)', label: 'Fair Average Quality (FAQ)' },
                ]}
              />
            </Field>
            <Field label="Max Price Offered (₹/qtl)">
              <Input type="number" min="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Payment Cycle (Days)">
              <Input type="number" min="1" value={paymentDays} onChange={(e) => setPaymentDays(Number(e.target.value))} />
            </Field>
            <Field label="Delivery Location">
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Mumbai DC" />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" type="button" onClick={() => setDemandModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingDemand}>
              {savingDemand ? 'Publishing…' : 'Publish Demand'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
