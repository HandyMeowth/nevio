import { assertOwnedIds } from "@/features/profile/ownership";
import {
  issueMap,
  onboardingSchema,
  planOnboardingWrite,
  planProfileWrite,
  planSituationWrite,
  profileFieldsSchema,
  situationSchema,
  type FieldErrors,
  type OnboardingWritePlan,
  type ProfileWrite,
} from "@/features/profile/schema";

export type SaveResult = { ok: true } | { ok: false; message: string; fieldErrors: FieldErrors };

export type OnboardingRepository = {
  save(plan: OnboardingWritePlan): Promise<void>;
};

export async function completeOnboarding(
  userId: string,
  payload: unknown,
  repository: OnboardingRepository,
): Promise<SaveResult> {
  const parsed = onboardingSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: issueMap(parsed.error),
    };
  }

  const plan = planOnboardingWrite(userId, parsed.data);
  assertOwnedIds(userId, [plan.profile.id, plan.employment?.userId, plan.business?.userId].filter((id) => id !== undefined));
  await repository.save(plan);
  return { ok: true };
}

export type ProfileRepository = {
  save(profile: ProfileWrite): Promise<void>;
};

export async function saveProfile(userId: string, payload: unknown, repository: ProfileRepository): Promise<SaveResult> {
  const parsed = profileFieldsSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: issueMap(parsed.error) };
  }
  const profile = planProfileWrite(userId, parsed.data);
  assertOwnedIds(userId, [profile.id]);
  await repository.save(profile);
  return { ok: true };
}

export type ProfessionalRepository = {
  save(plan: Pick<OnboardingWritePlan, "employment" | "business">): Promise<void>;
};

export async function saveProfessional(
  userId: string,
  jurisdictionCode: OnboardingWritePlan["profile"]["taxJurisdiction"],
  payload: unknown,
  repository: ProfessionalRepository,
): Promise<SaveResult> {
  const parsed = situationSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: issueMap(parsed.error) };
  }

  const plan = planSituationWrite(userId, jurisdictionCode, parsed.data);
  assertOwnedIds(userId, [plan.employment?.userId, plan.business?.userId].filter((id) => id !== undefined));
  await repository.save(plan);
  return { ok: true };
}
