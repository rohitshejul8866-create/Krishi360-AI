import {
  Handshake,
  LayoutDashboard,
  PackageCheck,
  Settings,
  Store,
  UserRound,
} from 'lucide-react'
import { PortalShell } from '../components/navigation/PortalShell'
import type { PortalNavItem } from '../components/navigation/PortalShell'
import { ProtectedRoute } from '../routes/ProtectedRoute'

const navItems: PortalNavItem[] = [
  { label: 'Buyer Dashboard', to: '/buyer/dashboard', icon: LayoutDashboard, group: 'Marketplace' },
  { label: 'Produce Demands', to: '/buyer/demands', icon: Store, group: 'Marketplace' },
  { label: 'FPO Collective Lots', to: '/buyer/lots', icon: PackageCheck, group: 'Marketplace' },
  { label: 'Contracts & Settled', to: '/buyer/contracts', icon: Handshake, group: 'Marketplace' },
  { label: 'Buyer Profile', to: '/buyer/profile', icon: UserRound, group: 'Account' },
  { label: 'Settings', to: '/buyer/settings', icon: Settings, group: 'Account' },
]

export function BuyerLayout() {
  return (
    <ProtectedRoute allowedRole="buyer">
      <PortalShell role="buyer" portalName="Buyer Portal" navItems={navItems} />
    </ProtectedRoute>
  )
}
