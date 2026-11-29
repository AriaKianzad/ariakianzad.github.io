-- Defense in depth: this anti-abuse table is accessed only through
-- private.consume_blog_contact_rate_limit(), a SECURITY DEFINER function
-- owned by postgres. No browser roles receive table privileges or policies.
alter table private.blog_contact_rate_limits enable row level security;

comment on table private.blog_contact_rate_limits is
  'Private hashed contact-form rate-limit state. Access only through the trusted SECURITY DEFINER rate-limit function; no browser policies or grants.';
