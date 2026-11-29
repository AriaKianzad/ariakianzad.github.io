-- Prevent caller-controlled schemas from shadowing names in privileged
-- functions. Every relation and extension function in these bodies is
-- schema-qualified; pg_catalog built-ins remain implicitly available.
alter function private.blog_get_category_seo()
  set search_path = '';

alter function private.blog_get_public_blog_settings_extras()
  set search_path = '';

alter function private.blog_get_public_payload()
  set search_path = '';

alter function private.capture_github_download_snapshot()
  set search_path = '';

alter function private.consume_blog_contact_rate_limit(text)
  set search_path = '';
