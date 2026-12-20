"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import "./not-found.css";

export default function NotFoundContent() {
  const pathname = usePathname() || "/";
  const blogRoute = pathname === "/blog" || pathname.startsWith("/blog/");

  if (blogRoute) {
    return (
      <>
        <a className="not-found-blog-skip" href="#main">رفتن به محتوای اصلی</a>
        <main id="main" tabIndex={-1} lang="fa" className="not-found-page not-found-blog" dir="rtl">
          <div className="not-found-topline">
            <a className="not-found-brand" href="/blog/">
              <Image className="not-found-mark" src="/brand-logo.png?v=20261128-2" alt="" width={38} height={38} unoptimized />
              <span><strong>یادداشت‌ها</strong><small>وبلاگ آریا کیانزاد</small></span>
            </a>
            <a className="not-found-back" href="/">وب‌سایت اصلی <span aria-hidden="true">↗</span></a>
          </div>
          <section className="not-found-content" aria-labelledby="not-found-title">
            <div className="not-found-number" aria-hidden="true">۴۰۴</div>
            <p className="not-found-meta">این صفحه در آرشیو نیست</p>
            <h1 id="not-found-title">این آدرس به نوشته‌ای نمی‌رسه.</h1>
            <p className="not-found-description">
              ممکنه نشانی مقاله تغییر کرده باشه یا صفحه دیگه در دسترس نباشه. از آرشیو می‌تونی دوباره مسیرت رو پیدا کنی.
            </p>
            <div className="not-found-actions">
              <a className="not-found-primary" href="/blog/">بازگشت به نوشته‌ها <span aria-hidden="true">←</span></a>
              <a className="not-found-secondary" href="/">رفتن به وب‌سایت اصلی</a>
            </div>
          </section>
          <footer className="not-found-footer"><span>آریا کیانزاد</span><span>یادداشت‌هایی درباره برند، معنا و ارتباط</span></footer>
        </main>
      </>
    );
  }

  return (
    <div className="not-found-page not-found-main" lang="en" dir="ltr">
      <div className="not-found-number" aria-hidden="true">404</div>
      <section className="not-found-content" aria-labelledby="not-found-title">
        <p className="not-found-meta">Page not found</p>
        <h1 id="not-found-title">That page doesn&apos;t exist.</h1>
        <p className="not-found-description">The address you followed isn&apos;t on this site.</p>
        <div className="not-found-actions">
          <a className="not-found-primary" href="/">Back to the main site <span aria-hidden="true">↗</span></a>
          <a className="not-found-secondary" href="/blog/">Visit the blog</a>
        </div>
      </section>
    </div>
  );
}
