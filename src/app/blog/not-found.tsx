import type { Metadata } from "next";
import Link from "next/link";
import { BlogHeader, BlogFooter } from "./BlogHeader";

const notFoundTitle = "صفحه پیدا نشد | وبلاگ آریا کیانزاد";
const notFoundDescription = "نشانی موردنظر در وبلاگ آریا کیانزاد پیدا نشد. از آرشیو نوشته‌ها می‌تونی مسیر درست رو پیدا کنی.";

export const metadata: Metadata = {
  title: notFoundTitle,
  description: notFoundDescription,
  alternates: { canonical: null },
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    title: notFoundTitle,
    description: notFoundDescription,
  },
  twitter: {
    card: "summary",
    title: notFoundTitle,
    description: notFoundDescription,
  },
};

export default function BlogNotFound() {
  return (
    <>
      <BlogHeader />
      <main id="main" tabIndex={-1} lang="fa" className="blog-main" dir="rtl">
        <section className="blog-container blog-category-heading blog-not-found">
          <div className="blog-eyebrow"><span /> ۴۰۴ · صفحۀ موردنظر پیدا نشد</div>
          <h1>این آدرس به نوشته‌ای نمی‌رسه.</h1>
          <p>ممکنه نشانی مقاله تغییر کرده باشه یا صفحه دیگه در دسترس نباشه. از آرشیو می‌تونی دوباره مسیرت رو پیدا کنی.</p>
          <Link href="/blog/">بازگشت به نوشته‌ها ←</Link>
        </section>
      </main>
      <BlogFooter />
    </>
  );
}
