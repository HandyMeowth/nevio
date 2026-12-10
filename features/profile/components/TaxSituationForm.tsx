"use client";

import { useActionState, useMemo, useState } from "react";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { saveTaxSituationAction } from "@/features/profile/services/tax-situation-actions";
import { taxSituationIdleState } from "@/features/profile/tax-situation";
import { communities } from "@/features/taxes/communities";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { settingsText } from "@/lib/i18n/settings";

type Disability = "none" | "standard" | "severe";
type Relation = "descendant" | "ascendant";

type MemberDraft = {
  key: string;
  relation: Relation;
  birthYear: string;
  shared: boolean;
  disability: Disability;
  needsAssistance: boolean;
};

export type TaxSituationInitial = {
  autonomousCommunity: string;
  birthYear: string;
  disability: Disability;
  needsAssistance: boolean;
  /** Null is "I don't know": the hidden field then sends "unknown". */
  simplifiedModality: boolean | null;
  members: ReadonlyArray<Omit<MemberDraft, "key">>;
};

type ModalityAnswer = "true" | "false" | "unknown";

function modalityAnswer(value: boolean | null): ModalityAnswer {
  if (value === true) {
    return "true";
  }
  if (value === false) {
    return "false";
  }
  return "unknown";
}

const memberFields = ["relation", "birthYear", "shared", "disability", "needsAssistance"] as const;


function flag(value: boolean): "true" | "false" {
  return value ? "true" : "false";
}

function isDisability(value: string): value is Disability {
  return value === "none" || value === "standard" || value === "severe";
}

function isRelation(value: string): value is Relation {
  return value === "descendant" || value === "ascendant";
}

function nextMember(current: readonly MemberDraft[]): MemberDraft {
  const max = current.reduce((highest, item) => {
    const value = Number(item.key.slice("member-".length));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 0);
  return {
    key: `member-${max + 1}`,
    relation: "descendant",
    birthYear: "",
    shared: false,
    disability: "none",
    needsAssistance: false,
  };
}

function ActionMessage({ status, message }: { status: "idle" | "error" | "success"; message: string }) {
  if (!message) {
    return null;
  }
  const tone = status === "success" ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink";
  return (
    <p className={`rounded-control px-3 py-3 text-sm leading-6 ${tone}`} role={status === "error" ? "alert" : "status"}>
      {message}
    </p>
  );
}

function ClosedQuestion({
  id,
  label,
  value,
  yes,
  no,
  onChange,
}: {
  id: string;
  label: string;
  value: boolean;
  yes: string;
  no: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <fieldset>
      <legend id={id} className="text-sm font-semibold text-navy">
        {label}
      </legend>
      <div className="mt-2 flex gap-2">
        <Choice pressed={!value} onClick={() => onChange(false)}>
          {no}
        </Choice>
        <Choice pressed={value} onClick={() => onChange(true)}>
          {yes}
        </Choice>
      </div>
    </fieldset>
  );
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex h-11 items-center justify-center rounded-control px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        pressed ? "bg-navy text-white" : "border border-line bg-surface text-ink hover:bg-cream"
      }`}
    >
      {children}
    </button>
  );
}

function BooleanValue({
  id,
  name,
  label,
  hint,
  error,
  value,
  yes,
  no,
  onChange,
}: {
  id: string;
  name: "needsAssistance" | "memberShared" | "memberNeedsAssistance";
  label: string;
  hint?: string;
  error?: string;
  value: boolean;
  yes: string;
  no: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input type="hidden" name={name} value={flag(value)} />
      <Select
        id={id}
        value={flag(value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        onChange={(event) => onChange(event.target.value === "true")}
      >
        <option value="false">{no}</option>
        <option value="true">{yes}</option>
      </Select>
    </Field>
  );
}

export function TaxSituationForm({
  initial,
  locale,
  showSimplifiedModality = true,
}: {
  initial: TaxSituationInitial;
  locale: string;
  /** Simplified direct estimation only applies under direct estimation. Módulos hides the question. */
  showSimplifiedModality?: boolean;
}) {
  const language = uiLocale(locale);
  const text = settingsText[language].taxSituation;
  const [rawState, action, pending] = useActionState(saveTaxSituationAction, taxSituationIdleState);
  const state = useMemo(() => translateState(rawState, language), [rawState, language]);
  const [community, setCommunity] = useState(initial.autonomousCommunity);
  const [birthYear, setBirthYear] = useState(initial.birthYear);
  const [hasDisability, setHasDisability] = useState(initial.disability !== "none" || initial.needsAssistance);
  const [disability, setDisability] = useState<Disability>(initial.disability);
  const [needsAssistance, setNeedsAssistance] = useState(initial.needsAssistance);
  const [hasMembers, setHasMembers] = useState(initial.members.length > 0);
  const [modality, setModality] = useState<ModalityAnswer>(() => modalityAnswer(initial.simplifiedModality));
  const [members, setMembers] = useState<MemberDraft[]>(() =>
    initial.members.map((member, index) => ({ ...member, key: `member-${index + 1}` })),
  );

  function openDependants(next: boolean) {
    setHasMembers(next);
    if (!next) {
      return;
    }
    setMembers((current) => (current.length > 0 ? current : [nextMember(current)]));
  }

  const placed = new Set<string>(["autonomousCommunity", "birthYear", "simplifiedModality"]);
  if (hasDisability) {
    placed.add("disability");
    placed.add("needsAssistance");
  }
  if (hasMembers) {
    placed.add("members");
    members.forEach((_, index) => {
      for (const field of memberFields) {
        placed.add(`members.${index}.${field}`);
      }
    });
  }
  const otherErrors = Object.entries(state.fieldErrors).filter(([key, value]) => value && !placed.has(key));

  return (
    <form action={action} className="space-y-6" noValidate>
      <Field
        id="autonomousCommunity"
        label={text.community}
        hint={text.communityHint}
        error={state.fieldErrors.autonomousCommunity}
      >
        <Select
          id="autonomousCommunity"
          name="autonomousCommunity"
          value={community}
          aria-invalid={Boolean(state.fieldErrors.autonomousCommunity)}
          aria-describedby={describedBy("autonomousCommunity", text.communityHint, state.fieldErrors.autonomousCommunity)}
          onChange={(event) => setCommunity(event.target.value)}
        >
          <option value="">{text.communityPlaceholder}</option>
          {communities.map((communityOption) => (
            <option key={communityOption.id} value={communityOption.id}>
              {communityOption.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="birthYear" label={text.birthYear} hint={text.birthYearHint} error={state.fieldErrors.birthYear}>
        <Input
          id="birthYear"
          name="birthYear"
          type="number"
          inputMode="numeric"
          step={1}
          autoComplete="bday-year"
          value={birthYear}
          aria-invalid={Boolean(state.fieldErrors.birthYear)}
          aria-describedby={describedBy("birthYear", text.birthYearHint, state.fieldErrors.birthYear)}
          onChange={(event) => setBirthYear(event.target.value)}
        />
      </Field>

      <input type="hidden" name="simplifiedModality" value={modality} />
      {showSimplifiedModality ? (
        <fieldset>
          <legend id="modality-question" className="text-sm font-semibold text-navy">
            {text.modalityQuestion}
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <Choice pressed={modality === "true"} onClick={() => setModality("true")}>
              {text.yes}
            </Choice>
            <Choice pressed={modality === "false"} onClick={() => setModality("false")}>
              {text.no}
            </Choice>
            <Choice pressed={modality === "unknown"} onClick={() => setModality("unknown")}>
              {text.modalityUnknown}
            </Choice>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">{text.modalityHint}</p>
          {state.fieldErrors.simplifiedModality ? (
            <p className="mt-2 text-sm text-danger" role="alert">
              {state.fieldErrors.simplifiedModality}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <ClosedQuestion
        id="disability-question"
        label={text.disabilityQuestion}
        value={hasDisability}
        yes={text.yes}
        no={text.no}
        onChange={setHasDisability}
      />
      {hasDisability ? (
        <div className="space-y-5 border-l-2 border-sage pl-4">
          <Field id="disability" label={text.disability} error={state.fieldErrors.disability}>
            <Select
              id="disability"
              name="disability"
              value={disability}
              aria-invalid={Boolean(state.fieldErrors.disability)}
              aria-describedby={describedBy("disability", undefined, state.fieldErrors.disability)}
              onChange={(event) => {
                if (isDisability(event.target.value)) {
                  setDisability(event.target.value);
                }
              }}
            >
              <option value="none">{text.disabilityNone}</option>
              <option value="standard">{text.disabilityStandard}</option>
              <option value="severe">{text.disabilitySevere}</option>
            </Select>
          </Field>
          <BooleanValue
            id="needsAssistance"
            name="needsAssistance"
            label={text.needsAssistance}
            hint={text.needsAssistanceHint}
            error={state.fieldErrors.needsAssistance}
            value={needsAssistance}
            yes={text.yes}
            no={text.no}
            onChange={setNeedsAssistance}
          />
        </div>
      ) : null}

      <ClosedQuestion
        id="dependants-question"
        label={text.dependantsQuestion}
        value={hasMembers}
        yes={text.yes}
        no={text.no}
        onChange={openDependants}
      />
      {hasMembers ? (
        <div className="space-y-5 border-l-2 border-sage pl-4">
          <p className="text-sm leading-6 text-muted">{text.trust}</p>
          <p className="text-sm leading-6 text-muted">{text.listedCounts}</p>
          {state.fieldErrors.members ? (
            <p className="text-sm text-danger" role="alert">
              {state.fieldErrors.members}
            </p>
          ) : null}
          {members.map((member, index) => (
            <MemberFields
              key={member.key}
              index={index}
              member={member}
              errors={state.fieldErrors}
              text={text}
              onChange={(next) => setMembers((current) => current.map((item) => (item.key === member.key ? next : item)))}
              onRemove={() => setMembers((current) => current.filter((item) => item.key !== member.key))}
            />
          ))}
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
            disabled={members.length >= 20}
            onClick={() => setMembers((current) => (current.length >= 20 ? current : [...current, nextMember(current)]))}
          >
            {text.addMember}
          </button>
        </div>
      ) : null}

      <ActionMessage status={state.status} message={state.message} />
      {otherErrors.map(([key, value]) => (
        <p key={key} className="text-sm text-danger" role="alert">
          {value}
        </p>
      ))}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-control bg-sage-ink px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(4,120,87,0.35)] transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? text.saving : text.save}
      </button>
    </form>
  );
}

function MemberFields({
  index,
  member,
  errors,
  text,
  onChange,
  onRemove,
}: {
  index: number;
  member: MemberDraft;
  errors: Record<string, string>;
  text: (typeof settingsText)["en"]["taxSituation"];
  onChange: (next: MemberDraft) => void;
  onRemove: () => void;
}) {
  const relationError = errors[`members.${index}.relation`];
  const birthError = errors[`members.${index}.birthYear`];
  const sharedError = errors[`members.${index}.shared`];
  const disabilityError = errors[`members.${index}.disability`];
  const assistanceError = errors[`members.${index}.needsAssistance`];
  const relationId = `member-relation-${member.key}`;
  const birthId = `member-birth-${member.key}`;
  const sharedId = `member-shared-${member.key}`;
  const disabilityId = `member-disability-${member.key}`;
  const assistanceId = `member-assistance-${member.key}`;

  return (
    <fieldset className="space-y-5 rounded-card border border-line bg-surface p-4">
      <legend className="px-1 text-sm font-semibold text-navy">{text.memberLabel(index + 1)}</legend>
      {/* Named controls stay in this order: relation, birth year, shared, disability, assistance. */}
      <Field id={relationId} label={text.relation} error={relationError}>
        <Select
          id={relationId}
          name="memberRelation"
          value={member.relation}
          aria-invalid={Boolean(relationError)}
          aria-describedby={describedBy(relationId, undefined, relationError)}
          onChange={(event) => {
            if (isRelation(event.target.value)) {
              onChange({ ...member, relation: event.target.value });
            }
          }}
        >
          <option value="descendant">{text.descendant}</option>
          <option value="ascendant">{text.ascendant}</option>
        </Select>
      </Field>
      <Field id={birthId} label={text.memberBirthYear} error={birthError}>
        <Input
          id={birthId}
          name="memberBirthYear"
          type="number"
          inputMode="numeric"
          step={1}
          value={member.birthYear}
          aria-invalid={Boolean(birthError)}
          aria-describedby={describedBy(birthId, undefined, birthError)}
          onChange={(event) => onChange({ ...member, birthYear: event.target.value })}
        />
      </Field>
      <BooleanValue
        id={sharedId}
        name="memberShared"
        label={text.shared}
        hint={text.sharedHint}
        error={sharedError}
        value={member.shared}
        yes={text.yes}
        no={text.no}
        onChange={(shared) => onChange({ ...member, shared })}
      />
      <Field id={disabilityId} label={text.memberDisability} error={disabilityError}>
        <Select
          id={disabilityId}
          name="memberDisability"
          value={member.disability}
          aria-invalid={Boolean(disabilityError)}
          aria-describedby={describedBy(disabilityId, undefined, disabilityError)}
          onChange={(event) => {
            if (isDisability(event.target.value)) {
              onChange({ ...member, disability: event.target.value });
            }
          }}
        >
          <option value="none">{text.disabilityNone}</option>
          <option value="standard">{text.disabilityStandard}</option>
          <option value="severe">{text.disabilitySevere}</option>
        </Select>
      </Field>
      <BooleanValue
        id={assistanceId}
        name="memberNeedsAssistance"
        label={text.memberNeedsAssistance}
        hint={text.needsAssistanceHint}
        error={assistanceError}
        value={member.needsAssistance}
        yes={text.yes}
        no={text.no}
        onChange={(needsAssistance) => onChange({ ...member, needsAssistance })}
      />
      <button
        type="button"
        className="text-sm font-semibold text-coral-ink underline decoration-line underline-offset-4"
        onClick={onRemove}
      >
        {text.removeMember}
      </button>
    </fieldset>
  );
}
