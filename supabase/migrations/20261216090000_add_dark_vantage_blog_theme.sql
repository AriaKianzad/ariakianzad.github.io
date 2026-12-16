-- Add the Vantage dark archive surface while retaining legacy values for existing rows.
ALTER TABLE public.blog_settings
  DROP CONSTRAINT IF EXISTS blog_settings_background_theme_check;

ALTER TABLE public.blog_settings
  ADD CONSTRAINT blog_settings_background_theme_check
  CHECK (background_theme IN ('dark', 'paper', 'white', 'warm'));

ALTER TABLE public.blog_settings
  ALTER COLUMN background_theme SET DEFAULT 'dark';

ALTER TABLE public.blog_settings
  ALTER COLUMN accent_color SET DEFAULT '#D8F36A';
