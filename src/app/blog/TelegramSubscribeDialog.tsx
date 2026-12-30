const TELEGRAM_URL = "https://t.me/KianzadAria";

export function TelegramSubscribeDialog() {
  return (
    <dialog
      className="telegram-subscribe-dialog"
      aria-labelledby="telegram-subscribe-title"
      aria-describedby="telegram-subscribe-description"
      dir="rtl"
      tabIndex={-1}
    >
      <form method="dialog" className="telegram-subscribe-dialog__close-form">
        <button
          className="telegram-subscribe-dialog__close"
          type="submit"
          aria-label="بستن پنجره"
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </button>
      </form>

      <div className="telegram-subscribe-dialog__body">
        <h2 id="telegram-subscribe-title">دنیای برند، فراتر از تیترها.</h2>

        <p id="telegram-subscribe-description" className="telegram-subscribe-dialog__description">
          گزیده‌ای از دنیای برند، تبلیغات، طراحی و هوش مصنوعی؛ همراه با تحلیل‌های کوتاه و نکته‌هایی برای دقیق‌تر دیدن.
        </p>

        <div className="telegram-subscribe-dialog__actions">
          <a
            className="telegram-subscribe-dialog__cta"
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>مشاهدۀ کانال در تلگرام</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4.2 10h11.3m-4.5-4.5 4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <span className="telegram-subscribe-dialog__handle" dir="ltr">@KianzadAria</span>
        </div>
      </div>
    </dialog>
  );
}
