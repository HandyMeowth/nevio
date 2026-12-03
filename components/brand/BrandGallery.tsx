import Image from "next/image";
import Link from "next/link";
import { DomainIcon, type DomainIconName } from "@/components/brand/domain-icons";
import { Logo } from "@/components/brand/Logo";
import { Mascot } from "@/components/brand/Mascot";
import { brandAssets, mascotPoses, type AssetReadiness } from "@/lib/brand/assets";
import { brandColorUsage } from "@/lib/brand/tokens";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";

const readinessLabel: Record<AssetReadiness, string> = {
  ready: "Ready",
  interim: "Interim",
  missing: "Needs production",
};

const iconNames: DomainIconName[] = [
  "overview",
  "activity",
  "transactions",
  "documents",
  "taxes",
  "social-security",
  "calendar",
  "forecasts",
  "copilot",
  "settings",
];

export function BrandGallery() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Logo tagline />
        <Link href="/" className="text-sm font-semibold text-navy underline decoration-line underline-offset-4">
          Back to the introduction
        </Link>
      </header>

      <main id="main" className="mt-12 space-y-16">
        <section className="max-w-3xl">
          <p className="text-sm font-medium text-brand-action">Internal preview</p>
          <h1 className="mt-3 text-5xl font-bold leading-[1.05] tracking-tight text-navy sm:text-6xl">Brand foundation</h1>
          <p className="mt-5 text-lg leading-8 text-muted">
            Your financial life, under control. Colors, type, and the N symbol are ready to reuse. The beaver poses stay empty until the approved renders exist.
          </p>
        </section>

        <section aria-labelledby="logo-heading" className="space-y-6">
          <div>
            <h2 id="logo-heading" className="text-3xl font-semibold tracking-tight text-navy">Logo</h2>
            <p className="mt-2 max-w-2xl text-muted">The mark in the interface is the vector N plus Inter. Lockup files that still use live text are marked interim.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="flex min-h-36 items-center p-6">
              <Logo variant="primary" />
            </Card>
            <Card className="flex min-h-36 items-center bg-navy p-6">
              <Logo variant="light" />
            </Card>
            <Card className="flex min-h-36 items-center p-6">
              <Logo variant="dark" />
            </Card>
            <Card className="flex min-h-36 items-center gap-6 p-6">
              <Logo presentation="symbol" markSize={16} />
              <Logo presentation="symbol" markSize={32} />
              <Logo presentation="symbol" markSize={64} />
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="flex min-h-24 items-center p-5">
              <Image src="/brand/logo/nevio-logo-primary.svg" alt="Primary logo export" width={176} height={40} className="h-10 w-auto" unoptimized />
            </Card>
            <Card className="flex min-h-24 items-center p-5">
              <Image src="/brand/logo/nevio-logo-dark.svg" alt="Dark logo export" width={176} height={40} className="h-10 w-auto" unoptimized />
            </Card>
            <Card className="flex min-h-24 items-center bg-navy p-5">
              <Image src="/brand/logo/nevio-logo-light.svg" alt="Light logo export" width={176} height={40} className="h-10 w-auto" unoptimized />
            </Card>
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <figure>
              <Image src="/brand/favicon/favicon.svg" alt="NEVIO favicon at 16 pixels" width={16} height={16} className="h-4 w-4" unoptimized />
              <figcaption className="mt-2 text-xs font-medium text-muted">16 px</figcaption>
            </figure>
            <figure>
              <Image src="/brand/favicon/favicon.svg" alt="NEVIO favicon at 32 pixels" width={32} height={32} className="h-8 w-8" unoptimized />
              <figcaption className="mt-2 text-xs font-medium text-muted">32 px</figcaption>
            </figure>
            <figure>
              <Image src="/brand/logo/nevio-symbol.svg" alt="NEVIO symbol" width={64} height={64} className="h-16 w-16" unoptimized />
              <figcaption className="mt-2 text-xs font-medium text-muted">Symbol file</figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="color-heading" className="space-y-6">
          <div>
            <h2 id="color-heading" className="text-3xl font-semibold tracking-tight text-navy">Color</h2>
            <p className="mt-2 max-w-2xl text-muted">Violet is the action color. Sage is positive. Coral is attention or destructive, and only then.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brandColorUsage.map((color) => (
              <li key={color.token}>
                <Card className="overflow-hidden">
                  <div className="h-16 border-b border-line" style={{ backgroundColor: color.hex }} />
                  <div className="p-4">
                    <p className="text-sm font-semibold text-navy">{color.token}</p>
                    <p className="mt-1 font-medium text-muted tabular-nums">{color.hex}</p>
                    <p className="mt-2 text-sm leading-6 text-ink">{color.usage}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="type-heading" className="space-y-6">
          <h2 id="type-heading" className="text-3xl font-semibold tracking-tight text-navy">Typography</h2>
          <Card className="space-y-6 p-6">
            <p className="text-5xl font-bold leading-[1.05] tracking-tight text-navy">Display heading</p>
            <h3 className="text-4xl font-extrabold tracking-tight text-navy">Page heading</h3>
            <h3 className="text-2xl font-semibold text-navy">Section heading</h3>
            <h3 className="text-xl font-semibold text-navy">Subsection heading</h3>
            <p className="max-w-2xl text-base leading-7 text-ink">
              Headings are in Sora and body copy stays in Inter, in sentence case, with a calm line height. Technical ideas are explained in plain language.
            </p>
            <p className="text-sm font-medium text-muted">Label and metadata</p>
            <p className="text-3xl font-semibold tracking-tight text-navy tabular-nums">1,250.00 · 1,250.00</p>
            <p className="text-sm text-muted">Numeric rows use tabular figures so columns stay aligned. These digits are a type specimen, not a financial record.</p>
          </Card>
        </section>

        <section aria-labelledby="components-heading" className="space-y-6">
          <h2 id="components-heading" className="text-3xl font-semibold tracking-tight text-navy">Components</h2>
          <Card className="space-y-4 p-6">
            <h3 className="text-xl font-semibold text-navy">Buttons</h3>
            <div className="flex flex-wrap gap-3">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="tertiary">Tertiary</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="space-y-4 p-6">
              <h3 className="text-xl font-semibold text-navy">Inputs</h3>
              <label className="block text-sm font-medium text-navy" htmlFor="brand-email">
                Email
              </label>
              <Input id="brand-email" name="email" type="email" placeholder="name@example.com" autoComplete="email" />
              <label className="block text-sm font-medium text-coral-ink" htmlFor="brand-invalid">
                Reference
              </label>
              <Input id="brand-invalid" name="reference" defaultValue="Missing reference" aria-invalid="true" aria-describedby="brand-invalid-error" />
              <p id="brand-invalid-error" className="text-sm text-coral-ink">
                Enter the reference printed on the notice.
              </p>
            </Card>
            <Card className="space-y-4 p-6 shadow-popover">
              <h3 className="text-xl font-semibold text-navy">Badges and card</h3>
              <div className="flex flex-wrap gap-2">
                <Badge>Neutral</Badge>
                <Badge variant="brand">Brand</Badge>
                <Badge variant="positive">Confirmed</Badge>
                <Badge variant="attention">Needs attention</Badge>
              </div>
              <p className="text-sm leading-6 text-muted">White surface, subtle border, restrained shadow. This panel uses the popover shadow.</p>
            </Card>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-navy">Table</h3>
            <p className="mt-2 mb-4 text-sm text-muted">Alignment specimen. No amounts from a ledger.</p>
            <Table>
              <thead>
                <tr>
                  <Th>Token</Th>
                  <Th>Status</Th>
                  <Th numeric>Sample column</Th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <Td>brand-action</Td>
                  <Td>Ready</Td>
                  <Td numeric>—</Td>
                </tr>
                <tr>
                  <Td>sage-ink</Td>
                  <Td>Ready</Td>
                  <Td numeric>—</Td>
                </tr>
                <tr>
                  <Td>Beaver poses</Td>
                  <Td>Needs production</Td>
                  <Td numeric>—</Td>
                </tr>
              </tbody>
            </Table>
          </div>
        </section>

        <section aria-labelledby="icon-heading" className="space-y-6">
          <div>
            <h2 id="icon-heading" className="text-3xl font-semibold tracking-tight text-navy">Icons</h2>
            <p className="mt-2 max-w-2xl text-muted">Lucide, 2 px stroke. Violet marks a selected or brand action. Navy is neutral.</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {iconNames.map((name) => (
              <li key={name}>
                <Card className="flex items-center gap-3 p-4">
                  <DomainIcon name={name} tone={name === "copilot" ? "brand" : "neutral"} />
                  <span className="text-sm font-medium text-navy capitalize">{name.replaceAll("-", " ")}</span>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mascot-heading" className="space-y-6">
          <div>
            <h2 id="mascot-heading" className="text-3xl font-semibold tracking-tight text-navy">Mascot</h2>
            <p className="mt-2 max-w-2xl text-muted">
              The character is the approved beaver: caramel fur, cream muzzle, purple hoodie, and the N symbol. These slots are reserved. No substitute animal is drawn here.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {mascotPoses.map((pose) => (
              <li key={pose.id} className="space-y-3">
                <Mascot pose={pose.id} className="aspect-square w-full" />
                <p className="text-sm leading-6 text-muted">{pose.placement}</p>
              </li>
            ))}
          </ul>
          <Card className="grid items-center gap-6 p-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
            <Mascot pose="helper" size={128} />
            <div>
              <h3 className="text-2xl font-semibold text-navy">Empty state placement</h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                One short explanation and one useful action. The helper pose stands with the message. It does not sit beside financial figures.
              </p>
            </div>
            <Link href="/overview" className={buttonClassName("primary", "w-full lg:w-auto")}>
              Open the empty overview
            </Link>
          </Card>
        </section>

        <section aria-labelledby="assets-heading" className="space-y-6 pb-8">
          <div>
            <h2 id="assets-heading" className="text-3xl font-semibold tracking-tight text-navy">Asset inventory</h2>
            <p className="mt-2 max-w-2xl text-muted">Ready files are vector or rasterized from that vector. Missing files still need a production pass.</p>
          </div>
          <Table>
            <thead>
              <tr>
                <Th>File</Th>
                <Th>Status</Th>
                <Th>Note</Th>
              </tr>
            </thead>
            <tbody>
              {brandAssets.map((asset) => (
                <tr key={asset.file}>
                  <Td>
                    <code className="text-xs text-navy">{asset.file.replace("public/", "")}</code>
                  </Td>
                  <Td>{readinessLabel[asset.readiness]}</Td>
                  <Td>{asset.note}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </section>
      </main>
    </div>
  );
}
