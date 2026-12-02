import { signOutAction } from "@/features/auth/services/actions";

export function SignOutButton({ label = "Sign out" }: { label?: string }) {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="inline-flex h-11 w-full items-center justify-center rounded-control px-3 text-sm font-semibold text-white/90 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-on-dark"
      >
        {label}
      </button>
    </form>
  );
}
