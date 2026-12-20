-- Expose the blog settings timestamp through the public snapshot so category-only
-- changes can advance sitemap lastmod and the RSS channel lastBuildDate.
create or replace function private.blog_get_public_blog_settings_extras()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(
    (
      select jsonb_build_object(
        'canonical_url', s.canonical_url,
        'categories', s.categories,
        'category_seo', s.category_seo,
        'default_og_title', s.default_og_title,
        'default_og_description', s.default_og_description,
        'default_robots_index', s.default_robots_index,
        'default_robots_follow', s.default_robots_follow,
        'noindex_empty_categories', s.noindex_empty_categories,
        'sitemap_include_categories', s.sitemap_include_categories,
        'sitemap_include_articles', s.sitemap_include_articles,
        'schema_type', s.schema_type,
        'breadcrumbs_enabled', s.breadcrumbs_enabled,
        'breadcrumb_home_label', s.breadcrumb_home_label,
        'open_graph_enabled', s.open_graph_enabled,
        'twitter_card_type', s.twitter_card_type,
        'ad_banners', s.ad_banners,
        'updated_at', s.updated_at
      )
      from public.blog_settings s
      where s.id = 1
    ),
    '{}'::jsonb
  );
$function$;
