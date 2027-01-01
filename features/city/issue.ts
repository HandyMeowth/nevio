import { z } from "zod";
import { isNewsletterCity, type NewsletterCity } from "@/features/news/token";
import { isIsoDate, weekdayIndex } from "@/features/taxes/rules/dates";

const longDash = /[\u2013\u2014]/;
const isoDay = /^\d{4}-\d{2}-\d{2}$/;

export type CityImage = {
  src: string;
  alt: string;
  credit: string;
};

export type CityFeatured = {
  title: string;
  body: string;
  when: string;
  where: string;
  url: string;
  instagram?: string;
  contact?: string;
  image?: CityImage;
};

export type CityPlanAhead = {
  title: string;
  body: string;
  deadline: string;
  when: string;
  where: string;
  url: string;
  instagram?: string;
  contact?: string;
  image?: CityImage;
};

export type CityAdmin = {
  title: string;
  body: string;
  url: string;
};

export type CityAlsoItem = {
  label: string;
  note: string;
  url: string;
};

export type CityAlsoGroup = {
  category: string;
  items: CityAlsoItem[];
};

export type CityIssue = {
  city: NewsletterCity;
  /** A Thursday, as YYYY-MM-DD. */
  issueDay: string;
  subject: string;
  opening: string[];
  cover?: CityImage;
  featured: CityFeatured[];
  planAhead: CityPlanAhead[];
  admin: CityAdmin;
  also: CityAlsoGroup[];
};

function text(min = 1) {
  return z
    .string()
    .trim()
    .min(min)
    .refine((value) => !longDash.test(value), { message: "Long dash" });
}

function httpUrl() {
  return z
    .string()
    .trim()
    .url()
    .refine((value) => value.startsWith("https://") || value.startsWith("http://"), { message: "URL" });
}

function instagramHandle() {
  return z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._]{1,30}$/, { message: "Instagram" });
}

function contactEmail() {
  return z.email().trim();
}

function calendarDay() {
  return z
    .string()
    .trim()
    .refine((value) => isoDay.test(value) && isIsoDate(value), { message: "Date" });
}

function cityImageSrc() {
  return z
    .string()
    .trim()
    .refine((value) => {
      if (value.startsWith("/city/") && value.length > "/city/".length && !value.includes("..")) {
        return true;
      }
      if (!value.startsWith("https://")) {
        return false;
      }
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }, { message: "Image" });
}

const cityImageSchema = z.object({
  src: cityImageSrc(),
  alt: text(),
  credit: z
    .string()
    .trim()
    .refine((value) => !longDash.test(value), { message: "Long dash" }),
});

const featuredSchema = z.object({
  title: text(),
  body: text(),
  when: calendarDay(),
  where: text(),
  url: httpUrl(),
  instagram: instagramHandle().optional(),
  contact: contactEmail().optional(),
  image: cityImageSchema.optional(),
});

const planAheadSchema = z.object({
  title: text(),
  body: text(),
  deadline: calendarDay(),
  when: calendarDay(),
  where: text(),
  url: httpUrl(),
  instagram: instagramHandle().optional(),
  contact: contactEmail().optional(),
  image: cityImageSchema.optional(),
});

const alsoItemSchema = z.object({
  label: text(),
  note: text(),
  url: httpUrl(),
});

export const cityIssueSchema = z
  .object({
    city: z.string().refine(isNewsletterCity, { message: "City" }),
    issueDay: calendarDay().refine((value) => weekdayIndex(value) === 4, { message: "Thursday" }),
    subject: text(),
    opening: z.array(text()).min(1),
    cover: cityImageSchema.optional(),
    featured: z.array(featuredSchema).length(3),
    planAhead: z.array(planAheadSchema),
    admin: z.object({
      title: text(),
      body: text(),
      url: httpUrl(),
    }),
    also: z.array(
      z.object({
        category: text(),
        items: z.array(alsoItemSchema).min(1),
      }),
    ),
  })
  .superRefine((issue, ctx) => {
    const lines = issue.also.reduce((count, group) => count + group.items.length, 0);
    if (lines > 15) {
      ctx.addIssue({ code: "custom", message: "Also lines", path: ["also"] });
    }
  });

/** The issue when it matches the city schema, or null. */
export function parseCityIssue(value: unknown): CityIssue | null {
  const parsed = cityIssueSchema.safeParse(value);
  return parsed.success ? (parsed.data as CityIssue) : null;
}

export function isCityIssueDay(value: string): boolean {
  return isoDay.test(value) && isIsoDate(value) && weekdayIndex(value) === 4;
}
