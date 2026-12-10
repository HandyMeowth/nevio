import type { Channel, HaciendaCheck, HaciendaCheckId } from "@/features/taxes/hacienda-view";
import type { UiLocale } from "@/lib/i18n/locale";

type Money = (minor: number) => string;

export type HaciendaViewText = {
  title: string;
  intro: string;
  allGood: string;
  toCheck: (count: number) => string;
  reported: string;
  own: string;
  incomeMatch: string;
  noInvoices: string;
  clientsTitle: string;
  channel: Record<Channel, string>;
  noChannel: string;
  checks: Record<HaciendaCheckId, { title: string; body: (check: HaciendaCheck, money: Money) => string }>;
  caveat: string;
  sources: string;
};

export const haciendaViewText: Record<UiLocale, HaciendaViewText> = {
  es: {
    title: "Lo que Hacienda ya sabe de ti",
    intro: "Tus clientes también declaran lo que te pagan. NEVIO compara lo que ellos dicen con tus cifras antes de que presentes.",
    allGood: "Todo cuadra",
    toCheck: (count) => (count === 1 ? "1 punto a revisar" : `${count} puntos a revisar`),
    reported: "Lo que declaran tus clientes",
    own: "Lo que declaras tú",
    incomeMatch: "Tus ingresos cubren lo que declaran tus clientes.",
    noInvoices: "Aún no has emitido facturas este año en NEVIO. Cuando las emitas, verás aquí por dónde se entera Hacienda de cada cliente.",
    clientsTitle: "Por dónde se entera Hacienda",
    channel: { "190": "Modelo 190: te retiene IRPF", "349": "Modelo 349: cliente de la UE", "347": "Modelo 347: más de 3.005,06 € al año" },
    noChannel: "Nadie lo declara por ti",
    checks: {
      incomeBelowReported: {
        title: "Declaras menos ingresos de los que declaran tus clientes",
        body: (check, money) => `Tus clientes declaran ${money(check.figures.reportedMinor)} y tus cifras suman ${money(check.figures.ownMinor)}. Es la diferencia que más cartas de Hacienda genera: revisa qué cobros faltan por etiquetar.`,
      },
      withholdingGap: {
        title: "Las retenciones no coinciden",
        body: (check, money) => `Tus facturas llevan ${money(check.figures.reportedMinor)} de retención y tus cifras cuentan ${money(check.figures.ownMinor)}. Tu cliente declara la suya en el Modelo 190.`,
      },
      withoutDocument: {
        title: "Gastos con IVA deducido y sin factura",
        body: (check) => `${check.figures.count} ${check.figures.count === 1 ? "gasto no tiene" : "gastos no tienen"} documento adjunto. Sin factura completa, Hacienda puede negar la deducción.`,
      },
      intraEu: {
        title: "Tienes clientes de otros países de la UE",
        body: (check, money) => `${money(check.figures.baseMinor)} facturados sin IVA a ${check.figures.clients} ${check.figures.clients === 1 ? "cliente" : "clientes"}. Hacienda espera tu Modelo 349 y lo cruza con lo que declara tu cliente en su país.`,
      },
    },
    caveat: "NEVIO solo ve las facturas emitidas aquí. No tiene acceso a los datos de Hacienda ni presenta nada.",
    sources: "Fuentes:",
  },
  en: {
    title: "What the tax agency already knows about you",
    intro: "Your clients also report what they pay you. NEVIO compares what they say with your figures before you file.",
    allGood: "Everything matches",
    toCheck: (count) => (count === 1 ? "1 point to check" : `${count} points to check`),
    reported: "What your clients report",
    own: "What you declare",
    incomeMatch: "Your income covers what your clients report.",
    noInvoices: "You have not issued an invoice in NEVIO this year. Once you do, you will see here how the tax agency hears about each client.",
    clientsTitle: "How the tax agency finds out",
    channel: { "190": "Modelo 190: withholds your income tax", "349": "Modelo 349: EU client", "347": "Modelo 347: over 3,005.06 EUR a year" },
    noChannel: "Nobody reports it for you",
    checks: {
      incomeBelowReported: {
        title: "You declare less income than your clients report",
        body: (check, money) => `Your clients report ${money(check.figures.reportedMinor)} and your figures add up to ${money(check.figures.ownMinor)}. This gap is the one that triggers most letters: check which receipts are not labelled yet.`,
      },
      withholdingGap: {
        title: "The withholdings do not match",
        body: (check, money) => `Your invoices carry ${money(check.figures.reportedMinor)} of withholding and your figures count ${money(check.figures.ownMinor)}. Your client reports theirs on Modelo 190.`,
      },
      withoutDocument: {
        title: "Expenses with VAT deducted and no invoice",
        body: (check) => `${check.figures.count} ${check.figures.count === 1 ? "expense has" : "expenses have"} no document attached. Without a complete invoice the tax agency can refuse the deduction.`,
      },
      intraEu: {
        title: "You have clients in other EU countries",
        body: (check, money) => `${money(check.figures.baseMinor)} invoiced without VAT to ${check.figures.clients} ${check.figures.clients === 1 ? "client" : "clients"}. The tax agency expects your Modelo 349 and matches it with what your client reports at home.`,
      },
    },
    caveat: "NEVIO only sees the invoices issued here. It has no access to the tax agency's data and files nothing.",
    sources: "Sources:",
  },
};
