-- NEVIO computes the Modelo 303 in the general VAT regime only. Nothing used to ask, so someone
-- in recargo de equivalencia, régimen simplificado, REAGP or another special regime was handed
-- a Modelo 303 that is not their return.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Nullable on purpose: null means the owner was never asked. Do not backfill.
alter table public.business_activities
  add column vat_regime text,
  add constraint business_vat_regime_check check (
    vat_regime is null
    or vat_regime in ('general', 'recargo_equivalencia', 'simplificado', 'agricultura', 'other', 'unknown')
  );
