import { Card } from "@/components/ui/card";
import { authProvider } from "@/lib/auth";
import { readIntegrationStatus, type IntegrationStatus } from "@/lib/env/parse";

const labels: Record<IntegrationStatus["supabasePublic"], string> = {
  unconfigured: "Not configured",
  configured: "Configured",
  invalid: "Invalid",
};

export function FoundationSettings({ env }: { env: Record<string, string | undefined> }) {
  const status = readIntegrationStatus(env);

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">Settings</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">Foundation</h1>
        <p className="mt-3 text-lg text-muted">
          Profile and professional details are saved on your account. This section also reports whether services are present, without showing secret values.
        </p>
      </header>

      <dl className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">Account</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">Supabase Auth</dd>
          <p className="mt-2 text-sm leading-6 text-muted">{authProvider.summary}</p>
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">Jurisdiction</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">Spain is not active</dd>
          <p className="mt-2 text-sm leading-6 text-muted">
            Spain is the first pack to research. No rule applies to a user, and no other country is supported.
          </p>
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">Supabase public settings</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">{labels[status.supabasePublic]}</dd>
          {status.supabasePublicIssues.length > 0 ? (
            <p className="mt-2 text-sm text-danger" role="alert">
              {status.supabasePublicIssues.join(" ")}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-6 text-muted">URL and anon key only. The service role key is never shown.</p>
          )}
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">Server secrets</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">
            Service role {status.serviceRoleConfigured ? "is set" : "is not set"}
          </dd>
          <p className="mt-2 text-sm leading-6 text-muted">
            OpenAI key {status.openAiConfigured ? "is set" : "is not set"}. Cron secret {status.cronSecretConfigured ? "is set" : "is not set"}. None of these values is displayed. The copilot does not call a model.
          </p>
        </Card>
      </dl>
    </div>
  );
}
