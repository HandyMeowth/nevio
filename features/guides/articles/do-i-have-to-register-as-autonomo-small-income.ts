import type { Article } from "@/features/guides/articles/types";

/**
 * The first question of the 2026 Reddit study (30 of 151). There is no income threshold to quote:
 * the article says what the tax agency asks, what the Social Security law says, and what the
 * Supreme Court ruled in 2025 and 2026. It does not tell a reader whether their own activity is habitual.
 */
export const doIHaveToRegisterAsAutonomoSmallIncome: Article = {
  slug: "do-i-have-to-register-as-autonomo-small-income",
  category: "start",
  language: "en",
  checkedOn: "2026-12-30",
  title: "Small side income in Spain: do I have to register as autónomo?",
  description:
    "A weekly lesson, a few online sales, one invoice for a client: what the tax agency asks, what the Social Security asks, and why the minimum wage is not a safe line.",
  intro:
    "One private lesson a week, a Patreon page, a few sales online, a client who wants a single invoice: is that enough to have to register? The honest answer has two parts, because there are two registrations and they do not use the same test.",
  sections: [
    {
      heading: "Two registrations, two different tests",
      paragraphs: [
        "Becoming autónomo means registering twice: with the tax agency, through Modelo 036, and with the Seguridad Social, in the self-employed scheme called RETA. People often treat them as one step. The rules behind them are different.",
      ],
    },
    {
      heading: "The tax agency: before you start, whatever the amount",
      paragraphs: [
        "The tax agency asks for the census declaration, Modelo 036, before an economic activity starts. Its calendar gives no income below which the declaration is not needed.",
        "So an activity you carry out on your own account, even a small one, is declared to the tax agency first. That is also what lets you issue an invoice when a client asks for one.",
      ],
    },
    {
      heading: "The Seguridad Social: when the activity is habitual",
      paragraphs: [
        "The Social Security law includes in the RETA the adults who carry out an economic or professional activity for profit on their own account in a habitual, personal and direct way (article 305.1 of the General Social Security Law).",
        "The key word is habitual, and the law does not define it. The Supreme Court calls it an undetermined legal concept: each case is judged on its own facts. The rules give no number of hours, of clients or of euros.",
        "One presumption does exist in the rules the Court cites: a person who runs an establishment open to the public is presumed to work in a habitual way.",
      ],
    },
    {
      heading: "The minimum wage is not a safe line",
      paragraphs: [
        "Many people believe that earning less than the minimum wage (SMI) in a year means no registration is due. The Supreme Court answered this question twice, in judgment 941/2025 of 10 July 2025 and in judgment 162/2026 of 16 February 2026.",
        "Its answer: income below the minimum wage does not, as a general rule, rule out that the activity is habitual. Comparing your income with the minimum wage is one indicator among others, and its weight depends on the rules that apply and on the kind of activity.",
        "In plain words: earning little helps to argue that an activity is occasional, but it does not settle the matter on its own.",
      ],
    },
    {
      heading: "The one case where the law does set a line",
      paragraphs: [
        "For a person who receives a contributory retirement pension, the law is precise (article 213.4 of the same law): no registration in the RETA is due when the yearly net income from self-employment does not exceed the minimum wage. In that case, the Court says, whether the activity is habitual is not even examined.",
      ],
    },
    {
      heading: "What to do with your own case",
      paragraphs: [
        "Ask yourself what your activity looks like over a year, not what it earned last month: does it come back every week or every month, do you look for clients, is it organised to last? The more it does, the harder it is to call it occasional.",
        "If you are unsure, ask before you start: the Seguridad Social or a gestor can look at your case. Registering late costs more than registering on time, as the registration guide explains.",
        "If you already have a job, registering does not mean paying everything twice: see the guide on being employee and autónomo at the same time, and the one on the reduced contribution for new autónomos.",
      ],
      link: { href: "/guias/autonomo-and-employee-at-the-same-time", label: "Autónomo and employee at the same time" },
    },
  ],
  limits: [
    "This article explains the rules. It does not say whether your own activity is habitual: only the facts of your case decide that.",
    "Invoicing through a cooperative or an invoicing platform instead of registering is not covered.",
    "Unemployment benefits, student permits and other residence permits have their own rules on working for yourself. They are not covered here.",
    "Occasional sales of your own second-hand belongings are a different subject from an activity and are not covered.",
    "The Basque Country and Navarre have their own tax agencies.",
  ],
  sources: [
    {
      title: "Modelo 036, declaración censal (calendario del contribuyente 2026)",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/informacion-sobre-presentacion-modelos-no-periodicos/modelo-036.html",
      consultedOn: "2026-12-30",
    },
    {
      title: "Manual de actividades económicas: obligaciones fiscales antes de iniciar una actividad",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/introduccion.html",
      consultedOn: "2026-12-30",
    },
    {
      title: "Tribunal Supremo, sentencia 162/2026, de 16 de febrero (ingresos inferiores al SMI y habitualidad, artículos 305.1 y 213.4 LGSS)",
      publisher: "Instituto Nacional de Administración Pública",
      url: "https://laadministracionaldia.inap.es/noticia.asp?id=1265720",
      consultedOn: "2026-12-30",
    },
    {
      title: "Tribunal Supremo, sentencia 941/2025, de 10 de julio (habitualidad y alta en el RETA)",
      publisher: "Instituto Nacional de Administración Pública",
      url: "https://laadministracionaldia.inap.es/noticia.asp?id=1259086",
      consultedOn: "2026-12-30",
    },
  ],
  tool: { href: "/guias/how-to-register-as-autonomo-in-spain", label: "How to register, step by step" },
};
