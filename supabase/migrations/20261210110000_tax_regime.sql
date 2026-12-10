-- The IRPF regime of the activity. NEVIO only computes estimación directa and IVA régimen general,
-- and nothing used to ask, so someone in módulos was handed a Modelo 130 and a Modelo 303 that are
-- not their forms. Their instalment form is the Modelo 131, which NEVIO does not prepare.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Nullable on purpose: null means the owner was never asked. Do not backfill.
alter table public.business_activities
  add column tax_regime text,
  add constraint business_regime_check check (
    tax_regime is null or tax_regime in ('direct', 'modules', 'unknown')
  );
