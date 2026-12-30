const TELEGRAM_URL = "https://t.me/KianzadAria";

export function TelegramSubscribeDialog() {
  return (
    <dialog
      className="telegram-subscribe-dialog"
      aria-labelledby="telegram-subscribe-title"
      aria-describedby="telegram-subscribe-description"
      dir="rtl"
    >
      <div className="telegram-subscribe-dialog__layout">
        <div className="telegram-subscribe-dialog__art" aria-hidden="true">
          <span className="telegram-subscribe-dialog__orbit telegram-subscribe-dialog__orbit--outer" />
          <span className="telegram-subscribe-dialog__orbit telegram-subscribe-dialog__orbit--inner" />
          <span className="telegram-subscribe-dialog__art-mark">
            <svg viewBox="0 0 24 24" fill="none" focusable="false">
              <path d="M21.5 3.2 3.4 10.1c-.9.34-.86 1.62.06 1.93l4.7 1.58 1.72 5.34c.29.9 1.43 1.12 2.03.4l2.7-3.23 4.7 3.39c.78.56 1.88.13 2.06-.81l2.4-13.98c.19-1.08-.98-1.91-2.27-1.52Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
              <path d="m8.25 13.45 10.9-8.1-7.25 9.25-.35 4.15" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="telegram-subscribe-dialog__art-caption">IDEAS IN BRIEF</span>
        </div>

        <div className="telegram-subscribe-dialog__content">
          <button
            className="telegram-subscribe-dialog__close"
            type="button"
            aria-label="بستن پنجره"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>

          <p className="telegram-subscribe-dialog__eyebrow">بیرون از وب‌سایت هم در ارتباطیم</p>
          <h2 id="telegram-subscribe-title">دنیای برند، فراتر از تیترها.</h2>
          <p id="telegram-subscribe-description" className="telegram-subscribe-dialog__description">
            گزیده‌ای از دنیای برند، تبلیغات، طراحی و هوش مصنوعی؛ همراه با تحلیل‌های کوتاه و نکته‌هایی برای دقیق‌تر دیدن.
          </p>

          <a
            className="telegram-subscribe-dialog__cta"
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>رفتن به کانال تلگرام</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4.2 10h11.3m-4.5-4.5 4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <span className="telegram-subscribe-dialog__handle" dir="ltr">@KianzadAria</span>
        </div>
      </div>
    </dialog>
  );
}
