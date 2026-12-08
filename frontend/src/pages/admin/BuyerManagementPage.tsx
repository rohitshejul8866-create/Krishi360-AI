import { Building2, Handshake, ShieldCheck, Store } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { DemoNote } from '../../components/common/DemoNote'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { StatCard } from '../../components/common/StatCard'
import { useApp } from '../../services/store'
import { formatINR } from '../../services/utils'

export function BuyerManagementPage() {
  const { collectiveLots, buyerDemands, orderMilestones } = useApp()

  const matchedLots = collectiveLots.filter((l) => l.status === 'matched')

  return (
    <div>
      <PageHeader
        eyebrow="Admin Portal · Marketplace Oversight & Supply Chain Audit"
        title="Buyer & Collective Contract Management"
        description="Consolidated audit of all registered buyer profiles, active procurement contracts, associated farmer FPO groups, and supply chain transparency records."
        badge={<DemoNote label="Admin Supply Chain Audit" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Buyer Demands" value={buyerDemands.length} detail="Active marketplace requests" icon={<Store size={18} />} />
        <StatCard label="FPO Collective Lots" value={collectiveLots.length} detail="Aggregate farmer produce" icon={<Building2 size={18} />} />
        <StatCard label="Matched Contracts" value={matchedLots.length} detail="Secured by buyers" icon={<Handshake size={18} />} tone="forest" />
        <StatCard label="Active Orders" value={orderMilestones.length} detail="Weighing & settlement" icon={<Building2 size={18} />} />
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader
            title="Admin Supply Chain Audit Table"
            description="Consolidated view linking institutional buyers, active procurement contracts, and associated farmer FPO groups."
            icon={<ShieldCheck size={18} />}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-soft-sage/40 text-muted">
                <tr>
                  <th className="p-3 font-extrabold">Buyer Enterprise</th>
                  <th className="p-3 font-extrabold">Crop & Volume</th>
                  <th className="p-3 font-extrabold">Associated Farmer FPO</th>
                  <th className="p-3 font-extrabold">Target Price</th>
                  <th className="p-3 font-extrabold">Supply Chain Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {collectiveLots.map((lot) => (
                  <tr key={lot.id} className="hover:bg-soft-sage/20">
                    <td className="p-3 font-bold text-ink">{lot.buyerName || 'Unassigned Market Demand'}</td>
                    <td className="p-3 font-medium text-ink">{lot.quantityQuintals} qtl of {lot.crop} ({lot.qualityGrade})</td>
                    <td className="p-3 font-semibold text-forest">{lot.fpoName} ({lot.location})</td>
                    <td className="p-3 font-bold text-ink">{formatINR(lot.targetPricePerQtl)} / qtl</td>
                    <td className="p-3">
                      <Badge tone={lot.status === 'matched' ? 'success' : 'warning'}>
                        {lot.status === 'matched' ? 'Contract Settled & Audited' : 'Open Lot'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Matched FPO Contracts"
            description="Collective produce lots successfully secured by institutional buyers."
            icon={<Handshake size={18} />}
          />
          <div className="space-y-3">
            {matchedLots.map((lot) => (
              <div key={lot.id} className="rounded-2xl border border-line/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-ink">{lot.fpoName}</span>
                  <Badge tone="success">Contract Active</Badge>
                </div>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {lot.quantityQuintals} Quintals of {lot.crop} ({lot.qualityGrade})
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>Buyer: <strong className="text-ink">{lot.buyerName}</strong></span>
                  <span>Target: <strong className="text-ink">{formatINR(lot.targetPricePerQtl)} / qtl</strong></span>
                </div>
              </div>
            ))}
            {matchedLots.length === 0 ? <p className="py-8 text-center text-xs text-muted">No matched contracts yet.</p> : null}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Active Buyer Demands"
            description="All produce requirements currently posted by verified enterprise buyers."
            icon={<Store size={18} />}
          />
          <div className="space-y-3">
            {buyerDemands.map((d) => (
              <div key={d.id} className="rounded-2xl border border-line/70 bg-white/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-forest">{d.buyerName}</span>
                  <Badge tone="success">Net {d.paymentTimelineDays} days</Badge>
                </div>
                <p className="mt-2 text-xs font-semibold text-ink">
                  Buying {d.requiredQuantityQuintals} qtl of {d.crop} ({d.gradeNeeded})
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted">
                  <span>Max Offer: <strong className="text-ink">{formatINR(d.maxPricePerQtl)} / qtl</strong></span>
                  <span>Delivery: <strong className="text-ink">{d.location}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
