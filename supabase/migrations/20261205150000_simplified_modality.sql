-- The modality of the activity, asked once instead of once per screen.
-- The Modelo 130 form and the yearly Renta estimate each carried their own answer, and showed
-- two different results for the same year. One column, one answer, both screens.
-- Apply with `supabase db push`. Do not paste it into the SQL editor.

-- Nullable on purpose: null means the user has not been asked yet. NEVIO then assumes the
-- simplified modality, which is the one the law applies by default, and says so rather than
-- presenting the assumption as the user's answer.
alter table public.profiles
  add column simplified_modality boolean;
