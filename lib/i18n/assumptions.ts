import type { UiLocale } from "@/lib/i18n/locale";
import { translateMessage } from "@/lib/i18n/messages";

/**
 * Spanish text for the assumption lines that the tax rules and the calculations return in English.
 * The English line is the key. A line without an entry is shown in English, never dropped.
 */
const spanish: Record<string, string> = {
  // Rental income
  "Interest on the loan and repair costs count only up to the rent received; the rest moves to the next four years. NEVIO does not carry it.":
    "Los intereses del préstamo y las reparaciones solo cuentan hasta el alquiler cobrado; el exceso pasa a los cuatro años siguientes. NEVIO no lo arrastra.",
  "The reduction applies only to a positive net income from renting a home as the tenant's permanent home: 60% for contracts signed before 26 May 2023, otherwise 50%, 60% after renovation works, 70% for a young tenant in a stressed area, 90% when the rent was lowered by 5% in a stressed area.":
    "La reducción solo se aplica a un rendimiento neto positivo del alquiler de vivienda habitual del inquilino: 60 % en contratos firmados antes del 26 de mayo de 2023; si no, 50 %, 60 % tras obras de rehabilitación, 70 % con inquilino joven en zona tensionada, 90 % si se bajó el alquiler un 5 % en zona tensionada.",
  "Holiday and seasonal lets get no reduction.":
    "El alquiler turístico o de temporada no tiene reducción.",
  // Tax credits and the joint return
  "Gifts to entities under Ley 49/2002 give 80% back on the first 250 EUR and 40% on the rest, 45% after three years of equal or larger gifts to the same entity. The gifts counted never exceed 10% of the taxable base.":
    "Los donativos a entidades de la Ley 49/2002 deducen el 80 % de los primeros 250 EUR y el 40 % del resto, el 45 % si llevas tres años donando a la misma entidad igual o más. Lo donado cuenta como mucho hasta el 10 % de la base liquidable.",
  "The credits for donations and the community's own credits can bring the tax down to zero, not below. The state family credits (maternity, large family, disabled dependants) are paid even beyond the tax.":
    "Las deducciones por donativos y las autonómicas pueden dejar la cuota en cero, no por debajo. Las deducciones familiares del Estado (maternidad, familia numerosa, personas con discapacidad a cargo) se cobran aunque superen la cuota.",
  "A married couple filing jointly reduces the taxable base by 3,400 EUR, and counts one personal allowance for the couple instead of one each.":
    "Un matrimonio en declaración conjunta reduce la base en 3.400 EUR y cuenta un solo mínimo personal para los dos en lugar de uno cada uno.",
  "Gifts to the activities the budget law names as priority, which carry 5 more points, are not modelled.":
    "No se tienen en cuenta las actividades prioritarias de mecenazgo, que suman 5 puntos más.",
  "It applies only the tax credits you entered: check each one meets its conditions.":
    "Solo aplica las deducciones que has indicado: comprueba que cumples las condiciones de cada una.",
  // Employment income
  "The net income from employment is the gross pay on the withholding certificate less the employee's Social Security contributions and the 2,000 EUR flat expense.":
    "El rendimiento neto del trabajo es el íntegro del certificado de retenciones menos tus cotizaciones a la Seguridad Social y los 2.000 EUR de otros gastos.",
  "The reduction for employment income is lost when income other than employment, such as the activity's net income, is above 6,500 EUR. This is the usual case for people who are employees and self-employed at the same time.":
    "La reducción por rendimientos del trabajo se pierde si las rentas distintas del trabajo, como el rendimiento neto de la actividad, superan 6.500 EUR. Es lo habitual cuando se es asalariado y autónomo a la vez.",
  "The extra expenses for moving for a job, for a disability, union fees and legal defence are not modelled.":
    "No se tienen en cuenta los gastos adicionales por movilidad geográfica o discapacidad, las cuotas sindicales ni la defensa jurídica.",
  // New activity reduction
  "A person who starts an economic activity under direct estimation can reduce the positive net income by 20% in the first year it is positive and in the next year, on at most 100,000 EUR of net income.":
    "Quien inicia una actividad económica en estimación directa puede reducir un 20 % el rendimiento neto positivo en el primer año en que sea positivo y en el siguiente, sobre un máximo de 100.000 EUR de rendimiento.",
  "It does not apply when the person carried on an economic activity in the year before the start, or when more than half of the income comes from the person or company they worked for as an employee the year before.":
    "No se aplica si ejerciste otra actividad económica el año anterior al inicio, ni si más de la mitad de tus ingresos vienen de la persona o empresa para la que trabajaste como asalariado el año anterior.",
  "NEVIO shows the saving as a possibility. It does not apply the reduction to the estimates, because it cannot check those conditions.":
    "NEVIO muestra el ahorro como una posibilidad. No aplica la reducción en las estimaciones, porque no puede comprobar esas condiciones.",
  // VAT deduction checks and reduced contribution
  "Since 2023, anyone registered as self-employed (RETA) at any time in the year must file the yearly income tax return, whatever the amount of their income.":
    "Desde 2023, quien haya estado de alta como autónomo (RETA) en algún momento del año debe presentar la declaración anual de la Renta, sea cual sea la cuantía de sus rendimientos.",
  "The return is filed with form D-100. The return for 2025 was filed from 8 April to 30 June 2026. The dates for the 2026 return are not published yet.":
    "La declaración se presenta con el modelo D-100. La Renta 2025 se presentó del 8 de abril al 30 de junio de 2026. Las fechas de la Renta 2026 aún no están publicadas.",
  "NEVIO estimates the tax of the yearly return from the activity you recorded, your community of residence and the household you declared. It does not know your savings income, your tax credits, or any income you did not record.":
    "NEVIO estima el impuesto de la declaración anual a partir de la actividad que has registrado, tu comunidad de residencia y la situación familiar que has declarado. No conoce tus rentas del ahorro, tus deducciones ni los ingresos que no hayas registrado.",
  "The savings base counts only what you entered: NEVIO does not read interest, dividends or capital gains from your bank, and it knows nothing you did not tell it.":
    "La base del ahorro solo cuenta lo que hayas indicado: NEVIO no lee de tu banco los intereses, los dividendos ni las ganancias patrimoniales, y no sabe nada que no le hayas dicho.",
  "It applies no tax credits: neither the state ones nor those your community grants.":
    "No aplica ninguna deducción: ni las estatales ni las que concede tu comunidad.",
  "It assumes you file on your own rather than jointly with a spouse.":
    "Supone que declaras de forma individual, no conjunta con tu cónyuge.",
  "The personal allowance is your community's for the regional half of the tax and the state's for the state half, which is how the law splits them.":
    "El mínimo personal y familiar es el de tu comunidad para la parte autonómica del impuesto y el del Estado para la parte estatal, tal y como los separa la ley.",
  "A child counts in full only when the other parent does not claim the same child. Say so for each child, or the estimate counts them twice over the two returns.":
    "Un hijo cuenta entero solo si el otro progenitor no lo aplica también. Indícalo en cada hijo; si no, la estimación lo cuenta dos veces entre las dos declaraciones.",
  "You have not said what you already paid in quarterly Modelo 130 instalments, so the estimate counts none. Each one you paid comes off what is left, or adds to what you get back.":
    "No has indicado cuánto has ingresado ya en los pagos fraccionados del Modelo 130, así que la estimación no cuenta ninguno. Cada pago que hiciste resta de lo que queda por pagar, o suma a lo que te devuelven.",
  "Your savings income is recorded but not yet taxed in this estimate: interest, dividends and capital gains follow their own scale, which NEVIO does not apply yet.":
    "Tus rentas del ahorro están guardadas pero esta estimación aún no las grava: los intereses, los dividendos y las ganancias patrimoniales siguen su propia escala, que NEVIO todavía no aplica.",
  "You have not said which modality your activity falls under. NEVIO assumes estimación directa simplificada, the one that applies unless you give it up, and takes the flat item for hard-to-document expenses.":
    "No has indicado en qué modalidad tributa tu actividad. NEVIO supone estimación directa simplificada, la que se aplica salvo renuncia, y resta los gastos de difícil justificación.",
  "Half of the savings scale, applied twice: the state half and the community half carry the same figures, because no community sets its own scale on savings. Added up, the rates run from 19 % to 30 %.":
    "La mitad de la escala del ahorro, que se aplica dos veces: la parte estatal y la autonómica llevan las mismas cifras, porque ninguna comunidad fija su propia escala sobre el ahorro. Sumadas, los tipos van del 19 % al 30 %.",
  "The top band reached 15 % per half for 2025 and is unchanged for 2026. It was 14 % in 2024, so a figure of 28 % at the top belongs to an older year.":
    "El tramo más alto llegó al 15 % por mitad en 2025 y no cambia en 2026. Era del 14 % en 2024, así que un 28 % en el tramo superior corresponde a un año anterior.",
  "The personal allowance that the general base could not absorb comes off this base before the scale applies, which the AEAT states as 'la parte que no corresponda con el mínimo personal y familiar'.":
    "El mínimo personal y familiar que la base general no haya podido absorber se resta de esta base antes de aplicar la escala: es «la parte que no corresponda con el mínimo personal y familiar» de la AEAT.",
  "The state scale of the general taxable base, which is the same in the fifteen common-regime communities. The community scale is a separate rule and is added to this one.":
    "La escala estatal de la base liquidable general, igual en las quince comunidades de régimen común. La escala autonómica es una regla aparte y se suma a esta.",
  "The scale has not changed since Law 11/2020 added the band above 300.000 euros. Checked against the AEAT practical manual on 4 December 2026.":
    "La escala no ha cambiado desde que la Ley 11/2020 añadió el tramo por encima de 300.000 euros. Comprobada en el manual práctico de la AEAT el 4 de diciembre de 2026.",
  "The Basque Country and Navarre raise their own income tax and are not covered.":
    "El País Vasco y Navarra tienen su propio IRPF y no están cubiertos.",
  "The savings scale, which taxes interest, dividends and capital gains, is a different scale and is not here.":
    "La escala del ahorro, que grava intereses, dividendos y ganancias patrimoniales, es distinta y no está aquí.",
  "People who contribute in 2026 both as self-employed and as employees are entitled to a refund of 50% of the amount by which their contributions for common contingencies exceed 17,323.68 EUR.":
    "Quienes coticen en 2026 como autónomos y como asalariados tienen derecho al reintegro del 50 % del exceso en que sus cotizaciones por contingencias comunes superen 17.323,68 EUR.",
  "The contributions counted are those of the self-employed scheme and those of the employee scheme, including the employer's share. The refund cannot exceed 50% of the contributions paid in the self-employed scheme for common contingencies.":
    "Se cuentan las cotizaciones del régimen de autónomos y las del régimen por cuenta ajena, incluida la aportación de la empresa. El reintegro no puede superar el 50 % de las cuotas ingresadas en el régimen de autónomos por contingencias comunes.",
  "The Seguridad Social pays the refund within four months of the yearly regularisation, or later when it needs data from the person.":
    "La Seguridad Social abona el reintegro en un plazo máximo de cuatro meses desde la regularización anual, o más tarde si necesita datos del interesado.",
  "NEVIO states this next to the contribution estimate. It does not compute the refund: it does not know the contributions of the employment.":
    "NEVIO lo indica junto a la estimación de la cuota. No calcula el reintegro: no conoce las cotizaciones del empleo.",
  "NEVIO treats all VAT paid on business expenses as deductible. These checks point out where that may be too much. They change no figure.":
    "NEVIO trata como deducible todo el IVA pagado en los gastos de la actividad. Estos avisos señalan dónde puede ser demasiado. No cambian ninguna cifra.",
  "VAT paid is deducted only when you hold the complete invoice. NEVIO points out business expenses with VAT and no attached document.":
    "El IVA soportado solo se deduce si tienes la factura completa. NEVIO señala los gastos de la actividad con IVA y sin documento asociado.",
  "A car used both for the activity and in private is presumed used for the activity at 50%. NEVIO points out transport expenses with VAT. It does not know which car they belong to.":
    "Un turismo usado en la actividad y en privado se presume afecto a la actividad al 50 %. NEVIO señala los gastos de transporte con IVA. No sabe a qué vehículo corresponden.",
  "VAT on goods given to clients as a courtesy is not deductible. NEVIO cannot recognise these expenses: you check them yourself.":
    "El IVA de los bienes regalados a clientes como atención no es deducible. NEVIO no puede reconocer estos gastos: los revisas tú.",
  "Other limits of the VAT law are not covered.":
    "No se cubren otros límites de la ley del IVA.",
  "A reduced contribution of 80 EUR a month applies in the first 12 months of a registration as self-employed, and for 24 months when the yearly net income is below the minimum wage (SMI).":
    "Se aplica una cuota reducida de 80 EUR al mes durante los 12 primeros meses de alta como autónomo, y durante 24 meses si los rendimientos netos anuales son inferiores al salario mínimo (SMI).",
  "NEVIO states this next to the contribution estimate. It does not apply it: the estimate shows the ordinary range.":
    "NEVIO lo indica junto a la estimación de la cuota. No lo aplica: la estimación muestra la horquilla ordinaria.",
  "NEVIO does not check who is entitled to it, how to ask for it, or the amount of the minimum wage. Other amounts that may be added to the 80 EUR are not covered.":
    "NEVIO no comprueba quién tiene derecho, cómo se solicita ni el importe del salario mínimo. No se cubren otros importes que puedan sumarse a los 80 EUR.",
  "The longer periods for people with a disability and for victims of gender violence or terrorism are not covered.":
    "No se cubren los periodos más largos para personas con discapacidad y víctimas de violencia de género o de terrorismo.",
  // Modelo 130
  "Box 04 is 20% of box 03 when box 03 is positive, and zero when box 03 is not positive.":
    "La casilla 04 es el 20 % de la casilla 03 cuando esta es positiva, y cero cuando no lo es.",
  "Percentages are rounded to the cent, half up.": "Los porcentajes se redondean al céntimo, con el medio céntimo hacia arriba.",
  "No higher voluntary percentage is applied.": "No se aplica ningún porcentaje voluntario superior.",
  "The reduction is 100 EUR at or below 9,000 EUR of previous-year net activity income, 75 EUR at or below 10,000 EUR, 50 EUR at or below 11,000 EUR, and 25 EUR at or below 12,000 EUR.":
    "La reducción es de 100 EUR con un rendimiento neto de la actividad del año anterior de hasta 9.000 EUR, de 75 EUR hasta 10.000 EUR, de 50 EUR hasta 11.000 EUR y de 25 EUR hasta 12.000 EUR.",
  "Previous-year net activity income above 12,000 EUR gives a reduction of zero.":
    "Con un rendimiento neto de la actividad del año anterior superior a 12.000 EUR, la reducción es cero.",
  "With no activity in the previous year, the previous-year net income counts as zero, so the reduction is 100 EUR. The official instructions say so for box 13.":
    "Sin actividad el año anterior, el rendimiento neto de ese año cuenta como cero, así que la reducción es de 100 EUR. Lo indican las instrucciones oficiales de la casilla 13.",
  "A previous-year loss is at or below 9,000 EUR, so the reduction is 100 EUR.":
    "Una pérdida el año anterior queda por debajo de 9.000 EUR, así que la reducción es de 100 EUR.",
  "The flat item is 10% of positive net income before the item, with a yearly cap of 3,000 EUR.":
    "La partida a tanto alzado es el 10 % del rendimiento neto positivo previo, con un límite anual de 3.000 EUR.",
  "The flat item is 5% of positive net income before the item, with a yearly cap of 2,000 EUR.":
    "La partida a tanto alzado es el 5 % del rendimiento neto positivo previo, con un límite anual de 2.000 EUR.",
  "The yearly cap applies to the cumulative amount.": "El límite anual se aplica al importe acumulado.",
  "The flat item is not combined with the reduction for economically dependent self-employed workers. This estimate does not apply that reduction.":
    "La partida a tanto alzado no se combina con la reducción para autónomos económicamente dependientes. Esta estimación no aplica esa reducción.",
  "The simplified-modality flat item is not applied.": "No se aplica la partida a tanto alzado de la estimación directa simplificada.",
  "Boxes 11, 16, and 18 are zero. Farming, the home-loan deduction, and a complementary return are out of scope.":
    "Las casillas 11, 16 y 18 son cero. Quedan fuera las actividades agrícolas, la deducción por préstamo de vivienda y la declaración complementaria.",
  "Box 05 is the sum of positive box 07 amounts from quarters 1 to 3. Negative box 07 amounts are ignored. A quarter marked not filed adds nothing. Earlier box 16 amounts are treated as zero.":
    "La casilla 05 es la suma de los importes positivos de la casilla 07 de los trimestres 1 a 3. Los importes negativos de la casilla 07 se ignoran. Un trimestre marcado como no presentado no suma nada. Los importes anteriores de la casilla 16 se consideran cero.",
  "Box 15 applies only when box 14 is positive, and it never exceeds box 14. When box 14 is negative, box 17 equals box 14.":
    "La casilla 15 solo se aplica cuando la casilla 14 es positiva, y nunca la supera. Cuando la casilla 14 es negativa, la casilla 17 es igual a la casilla 14.",
  "No income is covered by the reduction of article 32.1 of the income-tax law. There is no farming, livestock, forestry, or fishing activity. The activity is not in Ceuta, Melilla, or La Palma. The Basque Country and Navarre are out of scope.":
    "Ningún ingreso tiene la reducción del artículo 32.1 de la Ley del IRPF. No hay actividad agrícola, ganadera, forestal ni pesquera. La actividad no está en Ceuta, Melilla ni La Palma. El País Vasco y Navarra quedan fuera.",
  "The figures are cumulative from 1 January to 31 December 2026, for all activities together.":
    "Las cifras son acumuladas del 1 de enero al 31 de diciembre de 2026, para todas las actividades en conjunto.",
  "This estimate uses the figures you entered. NEVIO does not decide which expenses are deductible.":
    "Esta estimación usa las cifras que has indicado. NEVIO no decide qué gastos son deducibles.",
  "Real Decreto-ley 43/2026 has to be validated by Congress within thirty days of 25 November 2026.":
    "El Real Decreto-ley 43/2026 debe ser convalidado por el Congreso en los treinta días siguientes al 25 de noviembre de 2026.",

  // Modelo 303
  "The figures come from bank movements you marked as business, split with the VAT and the withholding you stated. A movement without those details, or not in EUR, is left out.":
    "Las cifras salen de los movimientos bancarios que marcaste como actividad, separados con el IVA y la retención que indicaste. Un movimiento sin esos datos, o que no esté en EUR, queda fuera.",
  "A movement is placed in the quarter of its bank date. The return follows the invoice date, so a movement can belong to another quarter.":
    "Cada movimiento se sitúa en el trimestre de su fecha bancaria. La declaración sigue la fecha de la factura, así que un movimiento puede corresponder a otro trimestre.",
  "All the VAT paid on business movements is treated as deductible, as current purchases. NEVIO does not know whether an expense is deductible, or in what share.":
    "Todo el IVA soportado en los movimientos de actividad se trata como deducible, como operaciones corrientes. NEVIO no sabe si un gasto es deducible ni en qué proporción.",
  "Receipts stated as \"No VAT\" are in no box here. Exempt and non-Spanish operations have their own boxes, which are not modeled.":
    "Los cobros indicados como «Sin IVA» no están en ninguna casilla. Las operaciones exentas y las no sujetas en España tienen sus propias casillas, que no se han modelado.",
  "Official text: boxes 01 to 03 are for 4%, 04 to 06 for 10%, 07 to 09 for 21%. 64 adds the general regime result (46). 66 equals 64 without joint taxation. 78 cannot exceed 66. 87 = 110 - 78. 69 = 66 + 77 - 78 + 68 + 108. 71 = 69 - 70 + 109.":
    "Texto oficial: las casillas 01 a 03 son para el 4 %, 04 a 06 para el 10 % y 07 a 09 para el 21 %. La 64 suma el resultado del régimen general (46). La 66 es igual a la 64 sin tributación conjunta. La 78 no puede superar la 66. 87 = 110 - 78. 69 = 66 + 77 - 78 + 68 + 108. 71 = 69 - 70 + 109.",
  "From the printed form, not from the instruction text: in each group the first box is the base and the last the amount; 28 and 29 are current domestic purchases; 27 is the total charged; 45 the total deductible; 46 = 27 - 45.":
    "Según el formulario impreso, no el texto de las instrucciones: en cada grupo la primera casilla es la base y la última la cuota; 28 y 29 son operaciones interiores corrientes; 27 es el total devengado; 45 el total a deducir; 46 = 27 - 45.",
  "Boxes 77, 68, 108, 70 and 109 are zero here: no import VAT, no Basque or Navarre regularization, no corrective return.":
    "Las casillas 77, 68, 108, 70 y 109 son cero aquí: sin IVA a la importación, sin regularización del País Vasco o Navarra, sin autoliquidación rectificativa.",
  "Reverse charge on services bought (inversión del sujeto pasivo), at the general 21% rate: from an EU supplier in boxes 10-11 and deducted in 36-37; from outside the EU in boxes 12-13 and deducted in 28-29. The result does not move. Not modeled: the 0% rate, intra-community acquisitions of goods, reverse charge on domestic operations, investment goods, the equivalence surcharge, the simplified regime, the cash-accounting scheme, the pro rata, and the annual boxes of the last period.":
    "Inversión del sujeto pasivo en servicios comprados, al tipo general del 21 %: de un proveedor de la UE en las casillas 10-11 y deducida en 36-37; de fuera de la UE en las casillas 12-13 y deducida en 28-29. El resultado no cambia. No modelado: el tipo del 0 %, las adquisiciones intracomunitarias de bienes, la inversión del sujeto pasivo en operaciones interiores, los bienes de inversión, el recargo de equivalencia, el régimen simplificado, el criterio de caja, la prorrata y las casillas anuales del último periodo.",
  "This is an estimate. NEVIO files nothing.": "Es una estimación. NEVIO no presenta nada.",

  // Yearly income tax
  "The flat item for hard-to-document expenses reached its yearly cap.":
    "La partida de gastos de difícil justificación ha llegado a su límite anual.",
};

/** An assumption or a pending-basis reason in the reader's language. Unknown lines come back unchanged. */
export function translateLine(line: string, locale: UiLocale): string {
  if (locale === "en") {
    return line;
  }
  return spanish[line] ?? translateMessage(line, locale);
}

/** English assumption lines that have a Spanish text. Used by the test that checks coverage. */
export const translatedLines: readonly string[] = Object.keys(spanish);
