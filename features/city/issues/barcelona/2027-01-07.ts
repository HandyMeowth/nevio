import type { CityIssue } from "@/features/city/issue";
import { siteUrl } from "@/lib/site";

/** Example issue used by the tests. Not a real Thursday letter. */
export const barcelonaExampleIssue: CityIssue = {
  city: "barcelona",
  issueDay: "2027-01-07",
  subject: "NEVIO Barcelona: example issue for 7 January",
  opening: [
    "This example issue is here so the city letter can be rendered and checked.",
    "A real Thursday issue will replace these lines. Nothing below is a live listing.",
  ],
  featured: [
    {
      title: "Example exhibition card",
      body: "A placeholder exhibition used only to check the featured block.",
      when: "2027-01-09",
      where: "Example hall, Barcelona",
      url: "https://nevio.stackedge.ai/newsletter",
    },
    {
      title: "Example walk card",
      body: "A placeholder walk used only to check the featured block.",
      when: "2027-01-10",
      where: "Example park, Barcelona",
      url: "https://nevio.stackedge.ai/newsletter",
    },
    {
      title: "Example talk card",
      body: "A placeholder talk used only to check the featured block.",
      when: "2027-01-08",
      where: "Example room, Barcelona",
      url: "https://nevio.stackedge.ai/newsletter",
    },
  ],
  planAhead: [
    {
      title: "Example deadline card",
      body: "A placeholder plan used only to check Plan Ahead.",
      deadline: "2027-01-15",
      when: "2027-01-16",
      where: "Example office, Barcelona",
      url: "https://nevio.stackedge.ai/newsletter",
    },
  ],
  admin: {
    title: "Example admin note",
    body: "A placeholder paperwork note. NEVIO keeps the guides for life in Spain.",
    url: siteUrl,
  },
  also: [
    {
      category: "Openings",
      items: [
        { label: "Example opening", note: "Placeholder line", url: "https://nevio.stackedge.ai/newsletter" },
        { label: "Example market", note: "Placeholder line", url: "https://nevio.stackedge.ai/newsletter" },
      ],
    },
    {
      category: "Language",
      items: [{ label: "Example class", note: "Placeholder line", url: "https://nevio.stackedge.ai/newsletter" }],
    },
  ],
};
