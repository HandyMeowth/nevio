import { disconnectMailbox, readMailConfig } from "@/features/mail/services/google";
import { signInPath } from "@/lib/auth/paths";
import { getSessionContext } from "@/lib/auth/session";

export async function POST(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return Response.redirect(new URL(signInPath("/documents"), request.url), 303);
  }
  await disconnectMailbox(context.supabase, context.user.id, readMailConfig());
  return Response.redirect(new URL("/documents?gmail=disconnected#missing-invoices-title", request.url), 303);
}
