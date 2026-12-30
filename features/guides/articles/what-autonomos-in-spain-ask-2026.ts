import type { Article } from "@/features/guides/articles/types";

/**
 * A study, not a rule guide: every figure is a count of public Reddit posts read on 30 December 2026
 * (600 posts, 151 questions kept and sorted by hand). It states no tax rule: each theme links to the
 * guide that does. The sorted list is kept outside the repository.
 */
export const whatAutonomosInSpainAsk2026: Article = {
  slug: "what-autonomos-in-spain-ask-2026",
  category: "start",
  language: "en",
  checkedOn: "2026-12-30",
  title: "What autónomos in Spain really ask: 151 questions from 2026",
  description:
    "We read a year of Reddit questions about being self-employed in Spain. Nearly half come before the first invoice. Quarterly taxes are only 9%.",
  intro:
    "We read 600 public Reddit posts from the last twelve months and kept the 151 that were real questions about working for yourself in Spain. We expected quarterly taxes to come first. They did not: nearly half of the questions are asked before the first invoice.",
  sections: [
    {
      heading: "The questions, by theme",
      paragraphs: [
        "Each question was read and placed in one theme, the one its author was asking about. The number is the count of questions out of 151.",
      ],
      bars: [
        { label: "Do I have to register for a small activity?", value: 30 },
        { label: "Visa, residence and self-employed status", value: 23 },
        { label: "How to register and where to start", value: 20 },
        { label: "Finding a gestor and trusting one", value: 17 },
        { label: "Quarterly taxes: VAT, income tax, the forms", value: 13 },
        { label: "Is it worth it? Contribution and what is left", value: 12 },
        { label: "Invoices, Verifactu and software", value: 7 },
        { label: "Clients abroad", value: 7 },
        { label: "Bank and mortgage", value: 7 },
        { label: "False autónomo and contracts", value: 6 },
        { label: "Finding clients and getting paid", value: 5 },
        { label: "Sick leave, unemployment, retirement", value: 4 },
      ],
    },
    {
      heading: "Nearly half of the questions come before the first invoice",
      paragraphs: [
        "The three largest themes are all asked before starting: whether to register at all, under which residence status, and how to do it. Together they are 73 questions out of 151, or 48%.",
        "Quarterly taxes, the subject most guides start with, are 13 questions, or 9%.",
      ],
      link: { href: "/guias/how-to-register-as-autonomo-in-spain", label: "How to register as an autónomo in Spain" },
    },
    {
      heading: "The first question comes from people who are not autónomos yet",
      paragraphs: [
        "One question in five (30 of 151) is the same one in different clothes: one private lesson a week, a Patreon page, a few sales on Etsy or Vinted, an app that starts to earn, a client who asks for a single invoice. Do I have to register for this?",
        "23 of these 30 questions are written in Spanish. This is not a newcomer's question: it is asked by people who have a job or are studying and start something on the side.",
      ],
      link: { href: "/guias/do-i-have-to-register-as-autonomo-small-income", label: "Small side income: do I have to register as autónomo?" },
    },
    {
      heading: "Visa questions get the fewest answers",
      paragraphs: [
        "23 questions mix residence and self-employment: registering while a permit is pending, moving from a non-lucrative or student permit to self-employment, the digital nomad permit as a freelancer. 21 of the 23 are in English.",
        "They are also the least answered. Half of them received 4 answers or fewer, against 9 for the whole set, and 8 received 3 or fewer.",
      ],
      link: { href: "/guias/autonomo-in-spain-as-a-foreigner", label: "Autónomo in Spain as a foreigner" },
    },
    {
      heading: "With a gestor, the question is trust",
      paragraphs: [
        "17 questions are about gestors. Most ask for a name: one who speaks English, one in a given city, one who knows clients in the United States.",
        "The most discussed one, with 62 answers, asks something else: is it normal that my gestor wants my digital certificate file and its password?",
      ],
    },
    {
      heading: "Is it worth it? Few questions, the longest discussions",
      paragraphs: [
        "Only 12 questions ask whether being an autónomo is worth it, but they draw the most answers: half of them received more than 27. The most discussed post of the whole set, with 119 answers, asks whether to leave a permanent job at 26,000 EUR for self-employment invoicing 50,000 EUR.",
      ],
      link: { href: "/guias/self-employed-contribution-2026-spain", label: "The self-employed contribution in 2026" },
    },
    {
      heading: "How we counted",
      paragraphs: [
        "On 30 December 2026 we searched ten Reddit communities for posts of the previous twelve months that mention autónomos, self-employment, freelancing, a gestor or the quarterly forms. The search returned 600 posts.",
        "We set aside 449 of them: most are on other subjects (visas for employees, investing, career choices), about 70 present a tool, a guide or a survey, and a few were posted twice. 151 questions remain: 83 in Spanish and 68 in English.",
        "They come from r/askspain (63), r/GoingToSpain (46), r/autonomos (37) and r/SpainFIRE (5). The other communities searched returned almost nothing on the subject.",
      ],
    },
  ],
  limits: [
    "151 questions is a small set. It shows which subjects come up most, not how many people ask them in Spain.",
    "Reddit's search returns only part of the posts, so this says nothing about which months are busiest.",
    "Reddit is not all autónomos: people who write there are younger, more often in digital work and more often foreign than autónomos as a whole.",
    "Each question was placed in one theme by reading it. Another reader would place some of them differently.",
    "This page counts questions. It does not answer them: the linked guides do, with their official sources.",
  ],
  sources: [
    { title: "r/askspain", publisher: "Reddit", url: "https://www.reddit.com/r/askspain/", consultedOn: "2026-12-30" },
    { title: "r/GoingToSpain", publisher: "Reddit", url: "https://www.reddit.com/r/GoingToSpain/", consultedOn: "2026-12-30" },
    { title: "r/autonomos", publisher: "Reddit", url: "https://www.reddit.com/r/autonomos/", consultedOn: "2026-12-30" },
    { title: "r/SpainFIRE", publisher: "Reddit", url: "https://www.reddit.com/r/SpainFIRE/", consultedOn: "2026-12-30" },
  ],
  tool: { href: "/guias", label: "Read the guides" },
};
