import { Card } from "@/components/ui/card";
import { readIntegrationStatus } from "@/lib/env/parse";
import { uiLocale } from "@/lib/i18n/locale";
import { settingsText } from "@/lib/i18n/settings";

export function FoundationSettings({ env, locale }: { env: Record<string, string | undefined>; locale: string }) {
  const text = settingsText[uiLocale(locale)];
  const t = text.foundation;
  const status = readIntegrationStatus(env);

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-muted">{text.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-navy">{t.title}</h1>
        <p className="mt-3 text-lg text-muted">
          {t.lede}
        </p>
      </header>

      <dl className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">{t.account}</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">Supabase Auth</dd>
          <p className="mt-2 text-sm leading-6 text-muted">{t.accountSummary}</p>
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">{t.jurisdiction}</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">{t.jurisdictionTitle}</dd>
          <p className="mt-2 text-sm leading-6 text-muted">
            {t.jurisdictionBody}
          </p>
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">{t.publicSettings}</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">{t.status[status.supabasePublic]}</dd>
          {status.supabasePublicIssues.length > 0 ? (
            <p className="mt-2 text-sm text-danger" role="alert">
              {status.supabasePublicIssues.join(" ")}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-6 text-muted">{t.publicNote}</p>
          )}
        </Card>
        <Card className="p-5">
          <dt className="text-sm font-semibold text-muted">{t.secrets}</dt>
          <dd className="mt-2 text-lg font-semibold text-navy">
            {t.serviceRole(status.serviceRoleConfigured)}
          </dd>
          <p className="mt-2 text-sm leading-6 text-muted">
            {t.secretsNote(status.openAiConfigured, status.cronSecretConfigured)}
          </p>
        </Card>
      </dl>
    </div>
  );
}
