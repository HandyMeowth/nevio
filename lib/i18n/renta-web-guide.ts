import type { UiLocale } from "@/lib/i18n/locale";
import type { GuideRowId } from "@/features/taxes/renta-web-guide";

export const rentaWebGuideText: Record<
  UiLocale,
  { title: string; intro: string; prefilled: string; type: string; rows: Record<GuideRowId, { where: string; what: string }> }
> = {
  es: {
    title: "Dónde va cada cifra en Renta Web",
    intro: "En Renta Web, entra en «Apartados declaración» y sigue la ruta de cada fila. Lo marcado «Lo trae Hacienda» ya viene de tus datos fiscales: compruébalo con la cifra de NEVIO. Los nombres de los menús pueden cambiar un poco de un año a otro.",
    prefilled: "Lo trae Hacienda",
    type: "Escríbelo tú",
    rows: {
      activity: { where: "Datos económicos › Rendimientos de actividades económicas en estimación directa", what: "Importa los libros registro (XLSX) de NEVIO: rellenan ingresos y gastos. El rendimiento neto debe parecerse a este." },
      instalments: { where: "Datos económicos › Actividades económicas › Pagos fraccionados", what: "Los modelos 130 que ingresaste en el año." },
      employment: { where: "Datos económicos › Rendimientos del trabajo", what: "Íntegros, cotizaciones y retenciones de cada pagador, como en tu certificado." },
      savings: { where: "Datos económicos › Rendimientos del capital mobiliario", what: "Intereses, dividendos y rendimientos de bonos con sus retenciones." },
      gains: { where: "Datos económicos › Ganancias y pérdidas patrimoniales › Transmisión de acciones o fondos", what: "Cada venta con su fecha y valor de compra y de venta: usa el cálculo de NEVIO. Revisa las que Hacienda ya trae." },
      rental: { where: "Datos económicos › Bienes inmuebles", what: "El inmueble alquilado: días, ingresos, gastos, amortización y la reducción que corresponde." },
      donations: { where: "Deducciones › Deducciones generales › Donativos", what: "Lo donado a cada entidad, y si es recurrente." },
      family: { where: "Deducciones familiares (maternidad, discapacidad y familia numerosa)", what: "Marca las que cumples: Renta Web calcula el importe." },
      regional: { where: "Deducciones autonómicas", what: "Cada deducción de tu comunidad que cumples, con sus datos." },
      joint: { where: "Al terminar, en el resumen de la declaración", what: "Renta Web también calcula la conjunta: elige la que NEVIO te indica más barata, y compruébalo." },
    },
  },
  en: {
    title: "Where each figure goes in Renta Web",
    intro: "In Renta Web, open “Apartados declaración” and follow the path of each row. Rows marked “The tax agency fills it” come from your tax data: check them against NEVIO's figure. Menu names can change slightly from one year to the next.",
    prefilled: "The tax agency fills it",
    type: "You type it",
    rows: {
      activity: { where: "Datos económicos › Rendimientos de actividades económicas en estimación directa", what: "Import NEVIO's record books (XLSX): they fill income and expenses. The net income should be close to this one." },
      instalments: { where: "Datos económicos › Actividades económicas › Pagos fraccionados", what: "The Modelo 130 payments you made in the year." },
      employment: { where: "Datos económicos › Rendimientos del trabajo", what: "Gross pay, contributions and withholdings for each payer, as on your certificate." },
      savings: { where: "Datos económicos › Rendimientos del capital mobiliario", what: "Interest, dividends and bond yields with their withholdings." },
      gains: { where: "Datos económicos › Ganancias y pérdidas patrimoniales › Transmisión de acciones o fondos", what: "Each sale with its dates and purchase and sale values: use NEVIO's calculation. Check those the agency already lists." },
      rental: { where: "Datos económicos › Bienes inmuebles", what: "The rented property: days, income, costs, amortisation and the reduction that applies." },
      donations: { where: "Deducciones › Deducciones generales › Donativos", what: "What you gave to each entity, and whether it recurs." },
      family: { where: "Deducciones familiares (maternidad, discapacidad y familia numerosa)", what: "Tick those you meet: Renta Web works out the amount." },
      regional: { where: "Deducciones autonómicas", what: "Each credit of your community that you meet, with its details." },
      joint: { where: "At the end, in the return summary", what: "Renta Web also works out the joint return: pick the one NEVIO shows as cheaper, and check it." },
    },
  },
};
