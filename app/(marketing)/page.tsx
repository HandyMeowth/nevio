import type { Metadata } from "next";
import Link from "next/link";
import { MarketingHeader } from "@/components/layout/MarketingHeader";

export const metadata: Metadata = {
  title: {
    absolute: "NEVIO — Your financial life, under control",
  },
};

const questions = [
  {
    title: "What is my real financial situation?",
    text: "A single view of personal and professional cash flow, with the period labeled.",
  },
  {
    title: "How much have I earned and spent?",
    text: "Imported activity, after transfers and duplicates are kept out of the totals.",
  },
  {
    title: "What should I anticipate?",
    text: "Tax and social-security estimates from versioned rules, shown as estimates.",
  },
  {
    title: "What needs attention, and by when?",
    text: "Obligations tied to documents and payments, without pretending a debit is a receipt.",
  },
  {
    title: "What is the next sensible step?",
    text: "A copilot that explains known facts and asks when evidence is missing.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pb-16 pt-6 sm:px-8">
      <MarketingHeader />
      <main id="main" className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section>
          <p className="text-sm font-medium text-brand-action">Spain first. Not active yet.</p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold leading-[1.05] tracking-tight text-navy sm:text-6xl">
            Your financial life, under control.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            NEVIO is a financial, tax and administrative copilot for people who are employed, self-employed, or both.
            This foundation does not calculate tax, read a document, or connect a bank.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/overview"
              className="inline-flex h-12 items-center justify-center rounded-[10px] bg-brand-action px-6 text-sm font-semibold text-white hover:bg-[#5840e0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              View the empty overview
            </Link>
            <Link
              href="/settings"
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-line bg-surface px-6 text-sm font-semibold text-ink hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Check configuration
            </Link>
          </div>
        </section>

        <aside className="rounded-3xl bg-navy p-6 text-white">
          <h2 className="text-2xl font-semibold">In this build</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-white/80">
            <li>Application shell and navigation</li>
            <li>Empty overview, with no invented figures</li>
            <li>Environment checks that never print secrets</li>
            <li>Supabase clients prepared, and unused until configured</li>
          </ul>
          <h2 className="mt-8 text-2xl font-semibold">Not in this build</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-white/80">
            <li>Accounts, CSV import, and document upload</li>
            <li>Spain tax or social-security calculations</li>
            <li>Open Banking, AEAT, TGSS, or filing</li>
            <li>An AI copilot</li>
          </ul>
        </aside>
      </main>

      <section aria-labelledby="questions-heading" className="mt-20">
        <h2 id="questions-heading" className="text-3xl font-semibold tracking-tight text-navy">
          Five questions the product is being built to answer
        </h2>
        <p className="mt-3 max-w-2xl text-muted">Direction for later sprints. These are not live tools.</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {questions.map((question, index) => (
            <li key={question.title} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-navy">0{index + 1}</p>
              <h3 className="mt-3 text-2xl font-semibold text-navy">{question.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{question.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-16 border-t border-line pt-6 text-sm leading-6 text-muted">
        <p>A Stackedge product. NEVIO does not provide legal, tax, or investment advice.</p>
        <p className="mt-1">Nothing in this preview is a calculation or a supported-country claim.</p>
      </footer>
    </div>
  );
}
