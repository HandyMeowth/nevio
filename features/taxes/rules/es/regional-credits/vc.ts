import type { RegionalCreditsValue } from "@/features/taxes/regional-credits";
import type { TaxRule } from "@/features/taxes/rules/types";
import { regionalCreditsAssumptions, regionalCreditsPending, regionalCreditsSubject } from "@/features/taxes/rules/es/regional-credits/shared";

const consultedOn = "2026-12-10";
const folderUrl =
  "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunitat-valenciana";

/** Read by the savings screen too, so its card and this list cannot drift apart. */
export const vcRent = { percent: 20, maxMinor: 80_000, youngPercent: 25, youngMaxMinor: 95_000, maxAge: 35, taperFromMinor: 2_700_000, baseLimitMinor: 3_000_000 } as const;

/** Most Valencian credits: whole up to 27,000 EUR of base on a single return, falling to nothing at 30,000 EUR. */
const standardLimit = { baseLimitMinor: vcRent.baseLimitMinor, taperFromMinor: vcRent.taperFromMinor } as const;
/** The health and music credits: whole up to 54,000 EUR, nothing above 60,000 EUR. */
const healthLimit = { baseLimitMinor: 6_000_000, taperFromMinor: 5_400_000 } as const;

/**
 * Comunitat Valenciana: the thirty-nine credits of the 2025 manual, in its order. Its page also lists two notes
 * on how gifts are documented, which are not credits and are left out.
 */
export const regionalCreditsVc2026: TaxRule<RegionalCreditsValue> = {
  id: "es.irpf.regional-credits.vc.2026",
  jurisdiction: "ES",
  subject: regionalCreditsSubject,
  version: consultedOn,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  value: {
    community: "VC",
    manualYear: 2025,
    folderUrl,
    credits: [
      {
        id: "vc.birth",
        category: "family",
        title: { es: "Por nacimiento, adopción, delegación de guarda con fines de adopción o acogimiento familiar", en: "Birth, adoption, pre-adoption custody or foster care" },
        who: {
          es: "El año del nacimiento o la adopción y los dos siguientes; en acogimiento, mientras dure y con más de 183 días en el año. 600 € por el primer hijo, 750 € por el segundo y 900 € por el tercero o siguientes.",
          en: "The year of the birth or adoption and the two after it; for fostering, while it lasts and with more than 183 days in the year. 600 € for the first child, 750 € for the second and 900 € for the third or later.",
        },
        amount: {"kind": "fixed", "amountMinor": 60000, "per": "recent-child"},
        shared: true,
        ...standardLimit,
        page: "nacimiento-adopcion-delegacion-guarda-acogimiento-familiar",
      },
      {
        id: "vc.multiple-birth",
        category: "family",
        title: { es: "Por nacimiento o adopción múltiples", en: "Multiple births or adoptions" },
        who: {
          es: "Parto múltiple, o dos o más adopciones en la misma fecha, en el año. Si varios declarantes tienen derecho, se reparte a partes iguales.",
          en: "A multiple birth, or two or more adoptions on the same date, in the year. If several filers have the right, it is split equally.",
        },
        amount: {"kind": "fixed", "amountMinor": 24600},
        ...standardLimit,
        page: "nacimiento-adopcion-multiples",
      },
      {
        id: "vc.birth-disability",
        category: "family",
        title: { es: "Por nacimiento, adopción, acogimiento o delegación de guarda de personas con discapacidad", en: "Birth, adoption or fostering of a child with a disability" },
        who: {
          es: "Hijo nacido, adoptado o acogido en el año con una discapacidad física o sensorial del 65 % o más, o intelectual o mental del 33 % o más. 303 € si tiene un hermano con discapacidad. Se reparte entre quienes tienen derecho.",
          en: "A child born, adopted or fostered in the year with a physical or sensory disability of 65% or more, or an intellectual or mental one of 33% or more. 303 € if a sibling has a disability. Split between those with the right.",
        },
        amount: {"kind": "fixed", "amountMinor": 24600},
        ...standardLimit,
        page: "nacimiento-adopcion-acogimiento-delegacion-guarda-discapacidad",
      },
      {
        id: "vc.large-family",
        category: "family",
        title: { es: "Por familia numerosa o monoparental", en: "Large or single-parent families" },
        who: {
          es: "Tener el título de familia numerosa o monoparental a 31 de diciembre. 660 € en categoría especial, con un límite de renta más alto: 35.000 € en individual. Entre convivientes con derecho se reparte a partes iguales.",
          en: "Holding the large-family or single-parent title on 31 December. 660 € in the special category, with a higher income limit: 35,000 € on a single return. Split equally between those who live together and have the right.",
        },
        amount: {"kind": "fixed", "amountMinor": 33000},
        baseLimitMinor: 3500000,
        taperFromMinor: 2700000,
        page: "familia-numerosa-monoparental",
      },
      {
        id: "vc.nursery",
        category: "family",
        title: { es: "Por las cantidades destinadas a la custodia no ocasional en guarderías y centros de primer ciclo de educación infantil de hijos e hijas o personas adoptadas o acogidas o con delegación de guarda con fines de adopción, menores de tres años", en: "Nursery and early-years care of children under three" },
        who: {
          es: "Hasta 297 € por cada menor de tres años. Los padres o acogedores trabajan por cuenta propia o ajena, y se paga con tarjeta, transferencia, cheque nominativo o ingreso en cuenta.",
          en: "Up to 297 € for each child under three. The parents or carers work, employed or self-employed, and payment is by card, transfer, named cheque or bank deposit.",
        },
        amount: {"kind": "percent", "percent": 15, "of": {"es": "lo pagado a la guardería", "en": "the nursery fees"}, "maxMinor": 29700},
        ...standardLimit,
        page: "cantidades-destinadas-custodia-no-ocasional-guarderias",
      },
      {
        id: "vc.work-family",
        category: "family",
        title: { es: "Por conciliación del trabajo con la vida familiar", en: "Balancing work and family life" },
        who: {
          es: "Por cada hijo o menor acogido mayor de tres años y menor de cinco. La madre o la persona que lo cuida está de alta en la Seguridad Social o en una mutualidad por una actividad. Se calcula por meses y no pasa de lo cotizado.",
          en: "For each child or foster child over three and under five. The mother or carer is registered with Social Security or a mutual fund for an activity. Worked out by months and never above the contributions paid.",
        },
        amount: {"kind": "fixed", "amountMinor": 46000},
        ...standardLimit,
        page: "conciliacion-trabajo-vida-familiar",
      },
      {
        id: "vc.disability-65",
        category: "other",
        title: { es: "Por contribuyentes con discapacidad, en grado igual o superior al 33 por 100, de edad igual o superior a 65 años", en: "Taxpayers aged 65 or over with a disability of 33% or more" },
        who: {
          es: "Tener 65 años o más y una discapacidad del 33 % o más, sin cobrar por ella prestaciones exentas del IRPF.",
          en: "Being 65 or over with a disability of 33% or more, without receiving benefits for it that are exempt from income tax.",
        },
        amount: {"kind": "fixed", "amountMinor": 19700},
        ...standardLimit,
        page: "contribuyentes-discapacidad-grado-igual-superior",
      },
      {
        id: "vc.ascendants",
        category: "family",
        title: { es: "Por ascendientes mayores de 75 años o mayores de 65 años con discapacidad", en: "Parents or grandparents over 75, or over 65 with a disability" },
        who: {
          es: "Por cada ascendiente que convive contigo al menos medio año y no tiene rentas de más de 8.000 €. No se suma a la deducción por contratar a una persona empleada de hogar.",
          en: "For each parent or grandparent who lives with you at least half the year and has no income above 8,000 €. It cannot be added to the credit for employing a household worker.",
        },
        amount: {"kind": "fixed", "amountMinor": 19700},
        ...standardLimit,
        page: "ascendientes-mayores-75-anos-mayores-discapacidad",
      },
      {
        id: "vc.home-help",
        category: "family",
        title: { es: "Por contratar de manera indefinida a personas afiliadas en el Sistema Especial de Empleados de Hogar del Régimen General de la Seguridad Social para el cuidado de personas", en: "Employing a household worker on a permanent contract to care for people" },
        who: {
          es: "Para cuidar a menores de cinco años o a ascendientes mayores de 75 años, o de 65 con discapacidad. Hasta 660 € con un menor, 1.100 € con dos o más o en familia monoparental, 330 € con un ascendiente y 550 € con dos o más.",
          en: "To care for children under five or for parents over 75, or over 65 with a disability. Up to 660 € with one child, 1,100 € with two or more or for a single-parent family, 330 € with one ascendant and 550 € with two or more.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "las cuotas de Seguridad Social que pagas por esa persona", "en": "the Social Security contributions you pay for that person"}, "maxMinor": 110000},
        ...standardLimit,
        page: "contratar-manera-indefinida-personas-afiliadas",
      },
      {
        id: "vc.landlord",
        category: "housing",
        title: { es: "Por obtención de rentas derivadas de arrendamientos de vivienda, cuya renta no supere el precio de referencia de los alquileres privados de la Comunitat Valenciana (deducción del arrendador)", en: "Letting a home at or below the reference rent (landlord's credit)" },
        who: {
          es: "Para quien alquila una vivienda con un contrato iniciado en el año, como residencia habitual del inquilino, a un precio que no supera el de referencia, con la fianza depositada en la Generalitat.",
          en: "For the landlord of a home with a contract that began in the year, as the tenant's main home, at a rent not above the reference price, with the deposit lodged with the Generalitat.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "los rendimientos íntegros del alquiler", "en": "the gross rental income"}, "basisMaxMinor": 330000},
        page: "obtencion-rentas-derivadas-arrendamientos-vivienda",
      },
      {
        id: "vc.first-home-young",
        category: "housing",
        title: { es: "Por primera adquisición de su vivienda habitual por contribuyentes de edad igual o inferior a 35 años", en: "First home bought at 35 or under" },
        who: {
          es: "Tener 35 años o menos a 31 de diciembre y comprar tu primera vivienda habitual. No cuentan los intereses. Se paga con tarjeta, transferencia, cheque nominativo o ingreso en cuenta.",
          en: "Being 35 or under on 31 December and buying your first home. Interest does not count. Payment is by card, transfer, named cheque or bank deposit.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año por la compra", "en": "what you paid in the year for the purchase"}},
        maxAge: 35,
        ageIsOnlyRoute: true,
        ...standardLimit,
        page: "primera-adquisicion-vivienda-habitual-igual-anos",
      },
      {
        id: "vc.home-disability",
        category: "housing",
        title: { es: "Por adquisición de vivienda habitual por personas con discapacidad", en: "Buying a home with a disability" },
        who: {
          es: "Tener una discapacidad del 65 % o más, o intelectual o mental del 33 % o más reconocida de forma permanente. No cuentan los intereses.",
          en: "Having a disability of 65% or more, or a permanently recognised intellectual or mental one of 33% or more. Interest does not count.",
        },
        amount: {"kind": "percent", "percent": 5, "of": {"es": "lo pagado en el año por la compra", "en": "what you paid in the year for the purchase"}},
        ...standardLimit,
        page: "adquisicion-vivienda-habitual-personas-discapacidad",
      },
      {
        id: "vc.home-public-aid",
        category: "housing",
        title: { es: "Por cantidades destinadas a la adquisición o rehabilitación de vivienda habitual, procedentes de ayudas públicas", en: "Public aid spent on buying or renovating your home" },
        who: {
          es: "Haber recibido una ayuda pública para comprar o rehabilitar tu vivienda habitual. Puedes elegir entre 112 € o aplicar a la ayuda el tipo medio autonómico. No se suma, por las mismas cantidades, a las deducciones de jóvenes o de discapacidad.",
          en: "Having received public aid to buy or renovate your home. You choose between 112 € and applying the community's average rate to the aid. It cannot be added, for the same amounts, to the credits for young people or disability.",
        },
        amount: {"kind": "fixed", "amountMinor": 11200},
        page: "cantidades-destinadas-adquisicion-rehabilitacion-vivienda",
      },
      {
        id: "vc.rent",
        category: "housing",
        title: { es: "Por arrendamiento o pago por la cesión en uso de la vivienda habitual", en: "Rent of your home" },
        who: {
          es: "Contrato de un año o más, pagado con tarjeta, transferencia, cheque nominativo o ingreso en cuenta. 25 % y hasta 950 € con 35 años o menos, con una discapacidad o siendo víctima de violencia de género; 30 % y hasta 1.100 € con dos de esas condiciones.",
          en: "A contract of a year or more, paid by card, transfer, named cheque or bank deposit. 25% and up to 950 € at 35 or under, with a disability or as a victim of gender-based violence; 30% and up to 1,100 € with two of those conditions.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo pagado por el alquiler", "en": "the rent paid"}, "fact": "home-rent", "maxMinor": 80000, "young": {"maxAge": 35, "percent": 25, "maxMinor": 95000}},
        ...standardLimit,
        page: "arrendamiento-pago-cesion-uso-vivienda-habitual",
      },
      {
        id: "vc.rent-other-town",
        category: "housing",
        title: { es: "Por arrendamiento de una vivienda, como consecuencia de la realización de una actividad, por cuenta propia o ajena, en distinto municipio", en: "Renting a home in another town because of your work" },
        who: {
          es: "Alquilar una vivienda a más de 50 km de la tuya por tu trabajo o tu actividad, sin que la pague tu empleador. Se calcula por días.",
          en: "Renting a home more than 50 km from yours because of your job or activity, not paid for by your employer. Worked out by days.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "lo pagado por ese alquiler", "en": "that rent"}, "maxMinor": 22400},
        ...standardLimit,
        page: "arrendamiento-vivienda-distinto-municipio",
      },
      {
        id: "vc.renewables",
        category: "housing",
        title: { es: "Por cantidades invertidas en instalaciones de autoconsumo o de generación de energía eléctrica o térmica a través de fuentes renovables", en: "Solar and other renewable energy installations at home" },
        who: {
          es: "Instalaciones en tu vivienda habitual en la Comunitat Valenciana. 20 % en segundas residencias. No cuenta la parte subvencionada.",
          en: "Installations in your home in the Comunitat Valenciana. 20% for second homes. The subsidised part does not count.",
        },
        amount: {"kind": "percent", "percent": 40, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "basisMaxMinor": 880000},
        page: "cantidades-invertidas-instalaciones-autoconsumo-generacion-termica",
      },
      {
        id: "vc.donations-environment",
        category: "donations",
        title: { es: "Por donaciones con finalidad ecológica", en: "Gifts for the environment" },
        who: {
          es: "Donaciones a la Generalitat, a las corporaciones locales, a sus entidades con fines ambientales o a fundaciones y asociaciones de utilidad pública dedicadas solo al medio ambiente e inscritas en la Comunitat Valenciana.",
          en: "Gifts to the Generalitat, local councils, their environmental bodies or public-interest foundations and associations devoted solely to the environment and registered in the Comunitat Valenciana.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 250 € y 25 % del resto", "en": "20% of the first 250 € and 25% of the rest"}},
        page: "donaciones-finalidad-ecologica",
      },
      {
        id: "vc.donations-heritage-goods",
        category: "donations",
        title: { es: "Por donaciones de bienes integrantes del Patrimonio Cultural Valenciano", en: "Gifts of items of Valencian cultural heritage" },
        who: {
          es: "Donación de bienes inscritos en el Inventario General del Patrimonio Cultural Valenciano a entidades sin ánimo de lucro, a la Generalitat, a entidades locales, a universidades o a centros de investigación.",
          en: "Giving items on the general inventory of Valencian cultural heritage to non-profit bodies, the Generalitat, local bodies, universities or research centres.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 250 € y 25 % del resto", "en": "20% of the first 250 € and 25% of the rest"}},
        page: "donaciones-bienes-integrantes-patrimonio-cultural-valenciano",
      },
      {
        id: "vc.donations-heritage-works",
        category: "donations",
        title: { es: "Por donativos para la conservación, reparación y restauración de bienes integrantes del Patrimonio Cultural Valenciano", en: "Gifts to conserve or restore Valencian cultural heritage" },
        who: {
          es: "Donativos a entidades sin ánimo de lucro valencianas, a la Generalitat y su sector público, a entidades locales, a universidades o a centros de investigación y de enseñanzas artísticas.",
          en: "Gifts to Valencian non-profit bodies, the Generalitat and its public sector, local bodies, universities or research and arts-education centres.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 250 € y 25 % del resto", "en": "20% of the first 250 € and 25% of the rest"}},
        page: "donativos-conservacion-reparacion-restauracion-bienes",
      },
      {
        id: "vc.heritage-owner",
        category: "other",
        title: { es: "Por cantidades destinadas por sus titulares a la conservación, reparación y restauración de bienes integrantes del Patrimonio Cultural Valenciano", en: "Owners who conserve or restore their Valencian heritage property" },
        who: {
          es: "Ser titular de un bien del Patrimonio Cultural Valenciano y pagar su conservación, reparación o restauración con tarjeta, transferencia, cheque nominativo o ingreso en cuenta.",
          en: "Owning an item of Valencian cultural heritage and paying for its conservation, repair or restoration by card, transfer, named cheque or bank deposit.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 250 € y 25 % del resto", "en": "20% of the first 250 € and 25% of the rest"}},
        page: "cantidades-destinadas-titulares-conservacion___",
      },
      {
        id: "vc.donations-language",
        category: "donations",
        title: { es: "Por donaciones destinadas al fomento de la Lengua Valenciana", en: "Gifts to promote the Valencian language" },
        who: {
          es: "Donaciones a la Generalitat y su sector público, a entidades locales, a universidades, a centros superiores de enseñanzas artísticas o a entidades del censo de fomento del valenciano.",
          en: "Gifts to the Generalitat and its public sector, local bodies, universities, higher arts-education centres or bodies on the register for promoting Valencian.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 250 € y 25 % del resto", "en": "20% of the first 250 € and 25% of the rest"}},
        page: "donaciones-destinadas-fomento-lengua-valenciana",
      },
      {
        id: "vc.donations-culture",
        category: "donations",
        title: { es: "Por donaciones o cesiones de uso o comodatos para otros fines de carácter cultural, científico o deportivo no profesional", en: "Gifts or loans for cultural, scientific or amateur-sport purposes" },
        who: {
          es: "Donaciones o cesiones de uso a entidades valencianas sin ánimo de lucro, a la Generalitat, a entidades locales, a universidades, a museos o a quienes desarrollan proyectos no profesionales de interés social.",
          en: "Gifts or loans for use to Valencian non-profit bodies, the Generalitat, local bodies, universities, museums or people running non-professional projects of social interest.",
        },
        amount: {"kind": "formula", "text": {"es": "25 % en proyectos de interés social; en donaciones a entidades de la Ley 49/2002, 20 % de los primeros 250 € y 25 % del resto", "en": "25% for projects of social interest; for gifts to bodies under Ley 49/2002, 20% of the first 250 € and 25% of the rest"}},
        page: "donaciones-cesiones-uso-comodatos-otros-fines",
      },
      {
        id: "vc.two-children",
        category: "family",
        title: { es: "Por contribuyentes con dos o más descendientes", en: "Taxpayers with two or more children" },
        who: {
          es: "Dos o más descendientes que dan derecho al mínimo estatal por descendientes. La suma de tus bases, las de esos descendientes y las de quienes declaran contigo no puede pasar de 30.000 €.",
          en: "Two or more children who give the right to the state allowance for descendants. Your bases, those children's and those of anyone filing with you cannot exceed 30,000 € together.",
        },
        amount: {"kind": "formula", "text": {"es": "10 % de tu cuota íntegra autonómica, una vez restadas las demás deducciones", "en": "10% of the community's tax, once the other credits are taken off"}},
        page: "contribuyentes-dos-descendientes",
      },
      {
        id: "vc.mortgage-cost-rise",
        category: "housing",
        title: { es: "Por el incremento de los costes de la financiación ajena en la inversión de la vivienda habitual", en: "Higher financing costs on your home" },
        who: {
          es: "Préstamo por la compra, la rehabilitación o la adecuación por discapacidad de tu vivienda habitual. No se suma a la deducción estatal por vivienda.",
          en: "A loan to buy, renovate or adapt your home for a disability. It cannot be added to the state housing credit.",
        },
        amount: {"kind": "percent", "percent": 50, "of": {"es": "lo que han subido los costes de financiación respecto al año anterior", "en": "the rise in financing costs over the previous year"}, "maxMinor": 10000},
        ...standardLimit,
        page: "incremento-costes-financiacion-ajena",
      },
      {
        id: "vc.school-supplies",
        category: "education",
        title: { es: "Por cantidades destinadas a la adquisición de material escolar", en: "School supplies" },
        who: {
          es: "Por cada hijo o menor acogido en Educación Primaria, ESO o educación especial, si estás en paro e inscrito como demandante de empleo. Se calcula por días.",
          en: "For each child or foster child in primary, compulsory secondary or special education, if you are unemployed and registered as a jobseeker. Worked out by days.",
        },
        amount: {"kind": "fixed", "amountMinor": 11000},
        ...standardLimit,
        page: "cantidades-destinadas-adquisicion-material-escolar",
      },
      {
        id: "vc.home-works",
        category: "housing",
        title: { es: "Por obras de conservación o mejora de la calidad, sostenibilidad y accesibilidad en la vivienda habitual, efectuadas en el período", en: "Works to conserve or improve your home, done in the year" },
        who: {
          es: "Obras en tu vivienda habitual de las que subvencionan los planes estatales, pagadas por banco o con tarjeta e indicando el NIF de quien las hace. 50 % si mejoran la accesibilidad de una persona con discapacidad del 33 % o más.",
          en: "Works on your home of the kind state plans subsidise, paid through a bank or by card and giving the contractor's tax number. 50% if they improve access for a person with a disability of 33% or more.",
        },
        amount: {"kind": "percent", "percent": 20, "of": {"es": "lo pagado por las obras", "en": "the cost of the works"}, "basisMaxMinor": 550000},
        ...standardLimit,
        page: "obras-conservacion-mejora-calidad-sostenibilidad___",
      },
      {
        id: "vc.home-works-2014",
        category: "housing",
        title: { es: "Por obras de conservación o mejora de la calidad, sostenibilidad y accesibilidad en la vivienda habitual efectuadas en 2014 y 2015", en: "Works on your home done in 2014 and 2015" },
        who: {
          es: "Solo para pagos que aún haces por obras de 2014 o 2015. Base liquidable inferior a 25.000 € en individual. Con una base máxima de 4.500 € al año y 5.000 € en total por vivienda.",
          en: "Only for payments you still make for works of 2014 or 2015. Taxable base under 25,000 € on a single return. With a base of 4,500 € a year and 5,000 € in all per home at most.",
        },
        amount: {"kind": "formula", "text": {"es": "10 % de lo pagado por obras de 2014 y 25 % por obras de 2015", "en": "10% of payments for works of 2014 and 25% for works of 2015"}},
        page: "obras-conservacion-mejora-calidad-2014-2015",
      },
      {
        id: "vc.culture-pass",
        category: "other",
        title: { es: "Por cantidades destinadas a abonos culturales", en: "Cultural season tickets" },
        who: {
          es: "Abonos de empresas o instituciones adheridas al convenio con la Generalitat, pagados con tarjeta, transferencia, cheque nominativo o ingreso en cuenta. Con rentas inferiores a 50.000 €.",
          en: "Season tickets of companies or institutions signed up to the agreement with the Generalitat, paid by card, transfer, named cheque or bank deposit. With income under 50,000 €.",
        },
        amount: {"kind": "percent", "percent": 21, "of": {"es": "lo pagado por los abonos", "en": "the cost of the season tickets"}, "basisMaxMinor": 16500},
        baseLimitMinor: 4999999,
        page: "cantidades-destinadas-abonos-culturales",
      },
      {
        id: "vc.vehicles",
        category: "other",
        title: { es: "Por adquisición de vehículos nuevos pertenecientes a las categorías incluidas en la Orden 5/2020, de 8 de junio", en: "New bicycles and personal mobility vehicles" },
        who: {
          es: "Bicicletas, bicicletas eléctricas, kits de electrificación y vehículos de movilidad personal, uno por contribuyente y a tu nombre en la factura. La base máxima va de 495 € a 1.540 € según el tipo.",
          en: "Bicycles, electric bicycles, electrification kits and personal mobility vehicles, one per taxpayer and with your name on the invoice. The base that counts goes from 495 € to 1,540 € depending on the type.",
        },
        amount: {"kind": "percent", "percent": 10, "of": {"es": "el precio del vehículo", "en": "the price of the vehicle"}, "basisMaxMinor": 154000},
        ...standardLimit,
        page: "adquisicion-vehiculos-nuevos-pertenecientes-categorias-2020",
      },
      {
        id: "vc.new-companies",
        category: "investment",
        title: { es: "Por inversión en adquisición de acciones o participaciones sociales en entidades nuevas o de reciente creación", en: "Investment in shares of new or recently created companies" },
        who: {
          es: "Sociedad con domicilio social y fiscal en la Comunitat Valenciana, con actividad económica y una persona empleada a jornada completa, todo ello durante tres años. La inversión se mantiene tres años. El límite sube a 15.000 € en los casos con el porcentaje incrementado.",
          en: "A company with its registered office and tax domicile in the Comunitat Valenciana, with an economic activity and one full-time employee, all for three years. The investment is kept three years. The ceiling rises to 15,000 € in the cases with the higher rate.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "lo invertido en el año", "en": "the amount invested in the year"}, "maxMinor": 660000},
        page: "inversion-adquisicion-acciones-participaciones-entidades",
      },
      {
        id: "vc.depopulation",
        category: "other",
        title: { es: "Por residir habitualmente en un municipio en riesgo de despoblamiento", en: "Living in a municipality at risk of depopulation" },
        who: {
          es: "Residir en un municipio beneficiario del fondo valenciano contra el despoblamiento en el año o en el anterior. Más 132 € con un descendiente, 198 € con dos y 264 € con tres o más. No se suma, por el mismo descendiente, a las deducciones por nacimiento o discapacidad.",
          en: "Living in a municipality that benefits from the Valencian fund against depopulation in the year or the one before. Plus 132 € with one child, 198 € with two and 264 € with three or more. It cannot be added, for the same child, to the birth or disability credits.",
        },
        amount: {"kind": "fixed", "amountMinor": 33000},
        page: "residir-habitualmente-municipio-riesgo-despoblamiento",
      },
      {
        id: "vc.fertility",
        category: "other",
        title: { es: "Por las cantidades satisfechas en tratamientos de fertilidad realizados en clínicas o centros autorizados", en: "Fertility treatment in authorised clinics" },
        who: {
          es: "Para la mujer que recibe el tratamiento, con entre 40 y 45 años a 31 de diciembre.",
          en: "For the woman who receives the treatment, aged 40 to 45 on 31 December.",
        },
        amount: {"kind": "fixed", "amountMinor": 10000},
        ...standardLimit,
        page: "cantidades-satisfechas-tratamientos-fertilidad",
      },
      {
        id: "vc.health",
        category: "other",
        title: { es: "Por cantidades satisfechas en determinados gastos de salud", en: "Certain health costs" },
        who: {
          es: "Hasta 150 € en salud bucodental no estética, 150 € en salud mental y 100 € en gafas graduadas, lentillas y sus soluciones. Además, 100 € por enfermedades crónicas de alta complejidad o raras, daño cerebral o alzhéimer (150 € en familias numerosas o monoparentales). Con factura y justificante de pago; no cuentan los seguros médicos.",
          en: "Up to 150 € for non-cosmetic dental care, 150 € for mental health and 100 € for prescription glasses, contact lenses and their solutions. Also 100 € for complex chronic or rare illnesses, brain damage or Alzheimer's (150 € for large or single-parent families). With an invoice and proof of payment; health insurance does not count.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos de salud", "en": "those health costs"}, "maxMinor": 40000},
        ...healthLimit,
        page: "cantidades-satisfechas-determinados-gastos-salud",
      },
      {
        id: "vc.sport",
        category: "other",
        title: { es: "Por cantidades satisfechas en gastos asociados a la práctica del deporte y actividades saludables", en: "Sport and healthy activities" },
        who: {
          es: "Con factura y justificante de pago. 50 % con más de 65 años o una discapacidad del 33 % o más; 100 % con más de 75 años o una discapacidad del 65 % o más.",
          en: "With an invoice and proof of payment. 50% over 65 or with a disability of 33% or more; 100% over 75 or with a disability of 65% or more.",
        },
        amount: {"kind": "percent", "percent": 30, "of": {"es": "esos gastos", "en": "those costs"}, "maxMinor": 15000},
        baseLimitMinor: 6000000,
        page: "cantidades-satisfechas-gastos-asociados-practica-saludables",
      },
      {
        id: "vc.music",
        category: "education",
        title: { es: "Por cantidades satisfechas en gastos vinculados con el fomento y formación musicales", en: "Music education and promotion" },
        who: {
          es: "Enseñanzas musicales, cuotas de sociedades musicales, cursos, instrumentos y entradas, pagados con tarjeta, transferencia, cheque nominativo o ingreso en cuenta. Entre dos declarantes se reparte a partes iguales.",
          en: "Music lessons, music-society fees, courses, instruments and tickets, paid by card, transfer, named cheque or bank deposit. Two filers split it equally.",
        },
        amount: {"kind": "full", "of": {"es": "esos gastos musicales", "en": "those music costs"}, "maxMinor": 15000},
        ...healthLimit,
        page: "cantidades-satisfechas-gastos-vinculados-fomento-musicales",
      },
      {
        id: "vc.covid-aid",
        category: "other",
        title: { es: "Por cantidades procedentes de ayudas públicas concedidas por la Generalitat en virtud del Decreto Ley 3/2020, de 10 de abril, a trabajadores y las trabajadoras afectados por un ERTE y a los que han reducido la jornada laboral por conciliación familiar con motivo de la declaración del estado de alarma por la crisis sanitaria provocada por la Covid-19", en: "Generalitat aid to workers on furlough or reduced hours during the Covid-19 state of alarm" },
        who: {
          es: "Haber incluido en tu base imponible una de esas ayudas de la Generalitat.",
          en: "Having included one of those Generalitat aids in your taxable base.",
        },
        amount: {"kind": "formula", "text": {"es": "El tipo medio de gravamen general autonómico aplicado al importe de la ayuda", "en": "The community's average general rate applied to the amount of the aid"}},
        page: "ayudas-publicas-erte-reduccion-jornada-covid",
      },
      {
        id: "vc.donations-covid-research",
        category: "donations",
        title: { es: "Por donaciones dinerarias dirigidas a financiar programas de investigación, innovación y desarrollo científico o tecnológico en el campo del tratamiento y prevención de las infecciones producidas por el Covid-19", en: "Money gifts for research on treating and preventing Covid-19" },
        who: {
          es: "Donaciones de dinero a la Generalitat y sus entidades, a entidades sin ánimo de lucro investigadoras o a universidades, institutos y centros tecnológicos públicos.",
          en: "Money gifts to the Generalitat and its bodies, to non-profit research bodies or to public universities, institutes and technology centres.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 150 € y 25 % del resto", "en": "20% of the first 150 € and 25% of the rest"}},
        page: "donaciones-programas-id-cientifico-tecnologico-19",
      },
      {
        id: "vc.donations-covid",
        category: "donations",
        title: { es: "Por donaciones para contribuir a la financiación de los gastos ocasionados por la crisis sanitaria producida por la Covid-19", en: "Gifts towards the costs of the Covid-19 health crisis" },
        who: {
          es: "Donaciones en dinero o en especie; el dinero se ingresa en la cuenta del Tesoro de la Generalitat.",
          en: "Gifts in money or in kind; money is paid into the Generalitat's Treasury account.",
        },
        amount: {"kind": "formula", "text": {"es": "20 % de los primeros 150 € y 25 % del resto", "en": "20% of the first 150 € and 25% of the rest"}},
        page: "donaciones-contribuir-financiacion-gastos-covid-19",
      },
      {
        id: "vc.dana",
        category: "other",
        title: { es: "Dirigidas a las personas afectadas por las inundaciones producidas por la DANA de octubre de 2024", en: "People affected by the floods of October 2024" },
        who: {
          es: "Dos medidas para los municipios afectados: lo pagado por reparar los daños del temporal en tu vivienda habitual, y las aportaciones a los fondos propios de entidades con actividad económica.",
          en: "Two measures for the affected municipalities: what you paid to repair the storm damage to your home, and contributions to the equity of bodies with an economic activity.",
        },
        amount: {"kind": "formula", "text": {"es": "Depende de cada medida: la página oficial detalla porcentajes y límites", "en": "It depends on the measure: the official page gives the rates and limits"}},
        page: "dirigidas-personas-afectadas-dana",
      },
    ],
  },
  sources: [
    {
      title: "Manual práctico de Renta 2025. Parte 2. Deducciones autonómicas: Comunitat Valenciana",
      publisher: "Agencia Tributaria",
      url: `${folderUrl}.html`,
      consultedOn,
    },
  ],
  assumptions: regionalCreditsAssumptions,
  status: "reviewed",
  pendingLegalBasis: regionalCreditsPending,
};
