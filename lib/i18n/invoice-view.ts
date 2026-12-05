import type { UiLocale } from "@/lib/i18n/locale";

export const invoiceViewText: Record<
  UiLocale,
  { collectedShare: (percent: number) => string; daysOpen: (days: number) => string; paid: string; pending: string; rectifying: string; payable: string; totalWithVat: (amount: string) => string; issuer: string; issuerHint: string; clients: string; clientsHint: (count: number) => string }
> = {
  en: {
    collectedShare: (percent) => `${percent}% collected`,
    daysOpen: (days) => (days <= 0 ? "issued today" : days === 1 ? "1 day open" : `${days} days open`),
    paid: "Paid",
    pending: "Pending",
    rectifying: "Rectifying",
    payable: "to collect",
    totalWithVat: (amount) => `Invoice total ${amount}`,
    issuer: "Your details on the invoices",
    issuerHint: "Name, NIF, address, series",
    clients: "Clients",
    clientsHint: (count) => (count === 1 ? "1 client" : `${count} clients`),
  },
  es: {
    collectedShare: (percent) => `${percent} % cobrado`,
    daysOpen: (days) => (days <= 0 ? "emitida hoy" : days === 1 ? "1 día sin cobrar" : `${days} días sin cobrar`),
    paid: "Cobrada",
    pending: "Pendiente",
    rectifying: "Rectificativa",
    payable: "a cobrar",
    totalWithVat: (amount) => `Total factura ${amount}`,
    issuer: "Tus datos en las facturas",
    issuerHint: "Nombre, NIF, dirección, serie",
    clients: "Clientes",
    clientsHint: (count) => (count === 1 ? "1 cliente" : `${count} clientes`),
  },
};
