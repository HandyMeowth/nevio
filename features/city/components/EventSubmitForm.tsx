"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitCityEventAction, type SubmitEventState } from "@/features/city/submit";
import type { NewsletterCity } from "@/features/news/token";

const idle: SubmitEventState = { status: "idle" };

function cityName(city: NewsletterCity): string {
  return city === "madrid" ? "Madrid" : "Barcelona";
}

export function EventSubmitForm({ city, source }: { city: NewsletterCity; source: string }) {
  const nameId = useId();
  const dateId = useId();
  const placeId = useId();
  const urlId = useId();
  const emailId = useId();
  const noteId = useId();
  const subscribeId = useId();
  const [state, action, pending] = useActionState(submitCityEventAction, idle);
  if (state.status === "sent") {
    return (
      <p role="status" className="text-base leading-7 text-navy">
        Thanks. We read every submission before Thursday.
      </p>
    );
  }
  const message = state.status === "invalid" ? "Check the form and try again." : state.status === "failed" ? "The submission could not be saved. Try again in a few minutes." : null;
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="source" value={source} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <Field id={nameId} label="Event name">
        <Input id={nameId} name="eventName" type="text" required maxLength={120} autoComplete="off" />
      </Field>
      <Field id={dateId} label="Date">
        <Input id={dateId} name="eventDay" type="date" required />
      </Field>
      <Field id={placeId} label="Place">
        <Input id={placeId} name="place" type="text" required maxLength={120} autoComplete="off" />
      </Field>
      <Field id={urlId} label="Link (https)">
        <Input id={urlId} name="url" type="url" required maxLength={500} inputMode="url" placeholder="https://" />
      </Field>
      <Field id={emailId} label="Your email">
        <Input id={emailId} name="email" type="email" required maxLength={254} autoComplete="email" />
      </Field>
      <Field id={noteId} label="Note (optional)" hint="300 characters max">
        <Textarea id={noteId} name="note" maxLength={300} />
      </Field>
      <label htmlFor={subscribeId} className="flex items-start gap-2 text-sm leading-6 text-navy">
        <input id={subscribeId} type="checkbox" name="subscribe" value="yes" className="mt-1 h-4 w-4 shrink-0 accent-[#16a34a]" />
        <span>Also send me NEVIO {cityName(city)} every Thursday</span>
      </label>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Sending" : "Submit your event"}
      </Button>
      {message ? (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      ) : null}
    </form>
  );
}
