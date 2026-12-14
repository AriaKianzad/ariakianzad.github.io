type Props = { language?: "fa" | "en" };

export function ArticleReadingTools({ language = "fa" }: Props) {
  const isFa = language === "fa";

  return (
    <>
      <progress
        className="blog-reading-progress"
        data-reader-progress
        aria-label={isFa ? "میزان پیشرفت مطالعه مقاله" : "Article reading progress"}
        value={0}
        max={100}
      >0%</progress>
      <section
        className="blog-reading-tools blog-container"
        aria-label={isFa ? "تنظیمات مطالعه" : "Reading preferences"}
        dir={isFa ? "rtl" : "ltr"}
        data-reader-tools
      >
        <span className="blog-reading-tools-label">{isFa ? "تنظیم مطالعه" : "Reading settings"}</span>
        <div className="blog-reading-font" role="group" aria-label={isFa ? "اندازه متن" : "Text size"}>
          <button type="button" data-reader-font-step="-1" aria-label={isFa ? "کوچک‌تر کردن متن" : "Decrease text size"}>A−</button>
          <span data-reader-font-label aria-live="polite">۱۰۰٪</span>
          <button type="button" data-reader-font-step="1" aria-label={isFa ? "بزرگ‌تر کردن متن" : "Increase text size"}>A+</button>
        </div>
        <div className="blog-reading-themes" role="group" aria-label={isFa ? "حالت نمایش" : "Display theme"}>
          <button type="button" data-reader-theme-choice="light" className="is-active" aria-pressed="true">{isFa ? "روشن" : "Light"}</button>
          <button type="button" data-reader-theme-choice="paper" aria-pressed="false">{isFa ? "کاغذی" : "Paper"}</button>
          <button type="button" data-reader-theme-choice="dark" aria-pressed="false">{isFa ? "تیره" : "Dark"}</button>
        </div>
        <span className="blog-reading-progress-label" data-reader-progress-label aria-live="off">۰٪ {isFa ? "مطالعه شده" : "read"}</span>
        <button type="button" className="blog-reading-reset" data-reader-reset>{isFa ? "بازنشانی" : "Reset"}</button>
      </section>
    </>
  );
}
