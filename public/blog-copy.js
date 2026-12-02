(() => {
  "use strict";

  const feedbackTimers = new WeakMap();

  function announce(wrapper, selector, message, kind) {
    if (!wrapper) return;
    const feedback = wrapper.querySelector(selector);
    if (!feedback) return;

    const previousTimer = feedbackTimers.get(feedback);
    if (previousTimer) window.clearTimeout(previousTimer);

    feedback.textContent = message;
    feedback.classList.toggle("is-manual", kind === "manual");
    feedback.hidden = false;

    const timer = window.setTimeout(() => {
      feedback.hidden = true;
      feedbackTimers.delete(feedback);
    }, 2400);
    feedbackTimers.set(feedback, timer);
  }

  function showFeedback(wrapper, message, kind) {
    announce(wrapper, "[data-copy-feedback]", message, kind);
  }

  function showCodeFeedback(wrapper, message, kind) {
    announce(wrapper, "[data-code-feedback]", message, kind);
  }

  function selectField(field) {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
  }

  function showManualCopy(wrapper, url) {
    const panel = wrapper.querySelector("[data-copy-manual-wrap]");
    const field = wrapper.querySelector("[data-copy-manual]");
    if (!panel || !field) return;

    field.value = url;
    panel.hidden = false;
    selectField(field);
    showFeedback(wrapper, "کپی خودکار در دسترس نیست؛ لینک رو با Ctrl+C کپی کن.", "manual");
  }

  function showManualCodeCopy(wrapper, value) {
    const panel = wrapper.querySelector("[data-code-copy-manual-wrap]");
    const field = wrapper.querySelector("[data-code-copy-manual]");
    if (!panel || !field) {
      showCodeFeedback(wrapper, "کپی خودکار در دسترس نیست.", "manual");
      return;
    }

    field.value = value;
    panel.hidden = false;
    selectField(field);
    showCodeFeedback(wrapper, "متن انتخاب شده؛ برای کپی از Ctrl+C یا گزینۀ Copy استفاده کن.", "manual");
  }

  function legacyCopy(value) {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.setAttribute("aria-hidden", "true");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.left = "0";
    field.style.width = "1px";
    field.style.height = "1px";
    field.style.padding = "0";
    field.style.border = "0";
    field.style.opacity = "0";
    field.style.zIndex = "-1";

    try {
      document.body.appendChild(field);
      selectField(field);
      return document.execCommand("copy") === true;
    } catch {
      return false;
    } finally {
      field.remove();
    }
  }

  async function copyText(value) {
    if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        // Fall back to the legacy copy command, then expose a selectable field.
      }
    }
    return legacyCopy(value);
  }

  async function handleCodeCopy(button) {
    const wrapper = button.closest("[data-code-block]");
    const code = wrapper?.querySelector("pre code");
    if (!wrapper || !code) return;

    const value = code.textContent || "";
    if (!value.trim()) {
      showCodeFeedback(wrapper, "این بلوک کد خالیه.", "error");
      return;
    }
    if (button.dataset.copyPending === "true") return;

    button.dataset.copyPending = "true";
    button.setAttribute("aria-busy", "true");

    try {
      const copied = await copyText(value);
      if (copied) {
        const panel = wrapper.querySelector("[data-code-copy-manual-wrap]");
        if (panel) panel.hidden = true;
        button.textContent = "کپی شد";
        showCodeFeedback(wrapper, "متن کامل کپی شد.", "success");
        window.setTimeout(() => {
          if (button.isConnected) button.textContent = "کپی کد";
        }, 1700);
      } else {
        showManualCodeCopy(wrapper, value);
      }
    } catch {
      showManualCodeCopy(wrapper, value);
    } finally {
      delete button.dataset.copyPending;
      button.removeAttribute("aria-busy");
    }
  }

  async function handleLinkCopy(button) {
    const wrapper = button.closest(".blog-share-copy-wrap");
    const url = button.getAttribute("data-copy-url") || window.location.href;
    if (!wrapper || !url) return;
    if (button.dataset.copyPending === "true") return;

    button.dataset.copyPending = "true";
    button.setAttribute("aria-busy", "true");

    try {
      const copied = await copyText(url);
      if (copied) {
        const manualPanel = wrapper.querySelector("[data-copy-manual-wrap]");
        if (manualPanel) manualPanel.hidden = true;
        showFeedback(wrapper, "لینک کپی شد", "success");
      } else {
        showManualCopy(wrapper, url);
      }
    } catch {
      showManualCopy(wrapper, url);
    } finally {
      delete button.dataset.copyPending;
      button.removeAttribute("aria-busy");
    }
  }

  document.addEventListener("click", async (event) => {
    const target = event.target && event.target.closest ? event.target : null;
    const codeButton = target?.closest("[data-code-copy]");
    if (codeButton && !codeButton.disabled) {
      event.preventDefault();
      await handleCodeCopy(codeButton);
      return;
    }

    const linkButton = target?.closest("[data-copy-link]");
    if (!linkButton || linkButton.disabled) return;
    event.preventDefault();
    await handleLinkCopy(linkButton);
  });

  document.addEventListener("copy", () => {
    const field = document.activeElement;
    if (!field || !field.matches) return;
    if (field.matches("[data-copy-manual]")) {
      const wrapper = field.closest(".blog-share-copy-wrap");
      showFeedback(wrapper, "لینک کپی شد", "success");
      return;
    }
    if (field.matches("[data-code-copy-manual]")) {
      const wrapper = field.closest("[data-code-block]");
      showCodeFeedback(wrapper, "متن کپی شد.", "success");
    }
  });
})();
