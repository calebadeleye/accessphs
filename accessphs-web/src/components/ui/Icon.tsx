import {
  Activity,
  AlertTriangle,
  Baby,
  Barcode,
  BedDouble,
  Boxes,
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  FlaskConical,
  History,
  Lock,
  Pill,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  Truck,
  Users,
  Video,
  Wallet,
  Wifi,
  type LucideProps
} from 'lucide-react'
import type { IconName } from '@/content/products'

const map = {
  stethoscope: Stethoscope,
  pill: Pill,
  receipt: Receipt,
  video: Video,
  flask: FlaskConical,
  users: Users,
  clipboard: ClipboardList,
  bed: BedDouble,
  baby: Baby,
  shield: ShieldCheck,
  boxes: Boxes,
  truck: Truck,
  alert: AlertTriangle,
  wallet: Wallet,
  building: Building2,
  file: FileText,
  activity: Activity,
  barcode: Barcode,
  sparkles: Sparkles,
  wifi: Wifi,
  lock: Lock,
  history: History,
  calendar: CalendarDays,
  smartphone: Smartphone
} satisfies Record<IconName, unknown>

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Cmp = map[name]
  return <Cmp aria-hidden strokeWidth={1.75} {...props} />
}

/** Round glass badge holding an icon, from the concept's "Better Health / More Energy" row. */
export function IconBadge({ name, size = 'md' }: { name: IconName; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-16' : size === 'sm' ? 'size-10' : 'size-12'
  const i = size === 'lg' ? 'size-7' : size === 'sm' ? 'size-4.5' : 'size-5.5'
  return (
    <span className={`glass-strong inline-flex ${s} shrink-0 items-center justify-center rounded-full text-ink`}>
      <Icon name={name} className={i} />
    </span>
  )
}
