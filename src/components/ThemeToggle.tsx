export function ThemeToggle() {
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Switch to light mode"
      aria-pressed="true"
      title="Switch to light mode"
      data-theme-toggle
    >
      <span className="theme-toggle__orbit" aria-hidden="true">
        <svg className="theme-toggle__sun" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3.7" />
          <path d="M12 1.8v2.1M12 20.1v2.1M4.79 4.79l1.48 1.48m11.46 11.46 1.48 1.48M1.8 12h2.1m16.2 0h2.1M4.79 19.21l-1.48-1.48M17.73 6.27l1.48-1.48" />
        </svg>
        <svg className="theme-toggle__moon" viewBox="0 0 24 24" fill="none">
          <path d="M19.2 15.1A8.3 8.3 0 0 1 8.9 4.8 8.5 8.5 0 1 0 19.2 15.1Z" />
          <path d="m16.8 3 .55 1.65L19 5.2l-1.65.55L16.8 7.4l-.55-1.65L14.6 5.2l1.65-.55L16.8 3Z" />
        </svg>
      </span>
      <span className="theme-toggle__track" aria-hidden="true"><span /></span>
    </button>
  );
}
