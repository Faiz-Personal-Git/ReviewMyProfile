import { useCallback, useState } from "react";

const NOTIFICATION_EVENT = "blinq:notification";
const CONFIRM_EVENT = "blinq:confirmation";

export function notify(type, message, options = {}) {
  const text = typeof message === "string" ? message.trim() : String(message?.message || "").trim();
  if (!text || typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(NOTIFICATION_EVENT, {
    detail: { type, message: text, duration: options.duration }
  }));
}

export const notifySuccess = (message, options) => notify("success", message, options);
export const notifyError = (message, options) => notify("error", message, options);
export const notifyInfo = (message, options) => notify("info", message, options);
export const notifyWarning = (message, options) => notify("warning", message, options);

export function useNotificationMessage(type = "error", { preserveState = false, announce = true } = {}) {
  const [message, setMessageState] = useState("");
  const setMessage = useCallback((value) => {
    const next = typeof value === "function" ? value("") : value;
    setMessageState(preserveState ? String(next || "") : "");
    if (next && announce) notify(type, next);
  }, [type, preserveState, announce]);
  return [message, setMessage];
}

export function confirmAction({
  heading = "",
  title = "Are you sure?",
  message = "Please confirm that you want to continue.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "warning"
} = {}) {
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent(CONFIRM_EVENT, {
      detail: { heading, title, message, confirmLabel, cancelLabel, tone, resolve }
    }));
  });
}

export const notificationEvents = { notification: NOTIFICATION_EVENT, confirmation: CONFIRM_EVENT };
