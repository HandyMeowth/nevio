import {
  ArrowLeftRight,
  CalendarDays,
  Folder,
  Landmark,
  LayoutDashboard,
  LineChart,
  ReceiptText,
  Settings,
  Shield,
  Sparkles,
  TrendingUp,
  PiggyBank,
  BadgePercent,
  type LucideIcon,
} from "lucide-react";

export const domainIcons = {
  overview: LayoutDashboard,
  activity: LineChart,
  transactions: ArrowLeftRight,
  documents: Folder,
  invoices: ReceiptText,
  taxes: Landmark,
  "social-security": Shield,
  retirement: PiggyBank,
  savings: BadgePercent,
  calendar: CalendarDays,
  forecasts: TrendingUp,
  copilot: Sparkles,
  settings: Settings,
} as const satisfies Record<string, LucideIcon>;

export type DomainIconName = keyof typeof domainIcons;

const tones = {
  brand: "text-brand-action",
  neutral: "text-navy",
  muted: "text-muted",
} as const;

export function DomainIcon({
  name,
  tone = "neutral",
  className = "h-5 w-5",
}: {
  name: DomainIconName;
  tone?: keyof typeof tones;
  className?: string;
}) {
  const Icon = domainIcons[name];
  return <Icon aria-hidden="true" strokeWidth={2} className={`shrink-0 ${tones[tone]} ${className}`} />;
}
