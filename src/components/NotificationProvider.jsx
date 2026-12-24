import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Trash2, X } from "lucide-react";
import { notificationEvents } from "../common/notifications.js";
import "./notifications.css";

const TOAST_META = {
  success: { icon: CheckCircle2, label: "Success" },
  error: { icon: AlertCircle, label: "Error" },
  danger: { icon: AlertCircle, label: "Error" },
  warning: { icon: AlertTriangle, label: "Warning" },
  info: { icon: Info, label: "Info" },
};

const CONFIRM_ICON = {
  danger: Trash2,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle2,
};

const DEFAULT_HEADING = {
  danger: "Confirm deletion",
  warning: "Confirm action",
  info: "Please confirm",
  success: "Confirm action",
};

export default function NotificationProvider() {
  const [items, setItems] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const lastToast = useRef({ key: "", at: 0 });
  const confirmationRef = useRef(null);

  const dismiss = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const resolveConfirmation = useCallback((accepted) => {
    const current = confirmationRef.current;
    if (!current) return;
    confirmationRef.current = null;
    setConfirmation(null);
    current.resolve?.(accepted);
  }, []);

  useEffect(() => {
    const onNotification = (event) => {
      const detail = event.detail || {};
      const key = `${detail.type}:${detail.message}`;
      const now = Date.now();
      if (lastToast.current.key === key && now - lastToast.current.at < 1200) return;
      lastToast.current = { key, at: now };
      const id = `${now}-${Math.random().toString(36).slice(2)}`;
      const item = { id, type: detail.type || "info", message: detail.message, duration: detail.duration || 4800 };
      setItems((current) => [...current.slice(-3), item]);
      window.setTimeout(() => dismiss(id), item.duration);
    };
    const onConfirmation = (event) => {
      if (confirmationRef.current) confirmationRef.current.resolve?.(false);
      confirmationRef.current = event.detail;
      setConfirmation(event.detail);
    };
    window.addEventListener(notificationEvents.notification, onNotification);
    window.addEventListener(notificationEvents.confirmation, onConfirmation);
    return () => {
      window.removeEventListener(notificationEvents.notification, onNotification);
      window.removeEventListener(notificationEvents.confirmation, onConfirmation);
    };
  }, [dismiss]);

  useEffect(() => {
    if (!confirmation) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") resolveConfirmation(false);
      if (event.key === "Enter") resolveConfirmation(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmation, resolveConfirmation]);

  return (
    <>
      <div className="blinq-notifications" aria-live="polite" aria-relevant="additions text">
        {items.map((item) => {
          const meta = TOAST_META[item.type] || TOAST_META.info;
          const ToastIcon = meta.icon;
          return (
            <section
              key={item.id}
              className={`blinq-toast blinq-toast--${item.type}`}
              style={{ "--toast-duration": `${item.duration}ms` }}
              role={item.type === "error" || item.type === "danger" ? "alert" : "status"}
            >
              <span className="blinq-toast__icon" aria-hidden="true">
                <ToastIcon size={17} strokeWidth={2.1} />
              </span>
              <div className="blinq-toast__body">
                <span className="blinq-toast__eyebrow">{meta.label}</span>
                <p>{item.message}</p>
              </div>
              <button
                type="button"
                className="blinq-toast__close"
                aria-label="Dismiss notification"
                onClick={() => dismiss(item.id)}
              >
                <X size={15} strokeWidth={2} />
              </button>
            </section>
          );
        })}
      </div>
      {confirmation && (() => {
        const tone = confirmation.tone || "warning";
        const ToneIcon = CONFIRM_ICON[tone] || AlertTriangle;
        const headerTitle = confirmation.heading || DEFAULT_HEADING[tone] || "Confirm action";
        const isDanger = tone === "danger";
        return (
          <div className="blinq-confirm__backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) resolveConfirmation(false); }}>
            <section className={`blinq-confirm blinq-confirm--${tone}`} role="alertdialog" aria-modal="true" aria-labelledby="blinq-confirm-heading" aria-describedby="blinq-confirm-message">
              <header className="blinq-confirm__header">
                <h2 id="blinq-confirm-heading">{headerTitle}</h2>
                <button type="button" className="blinq-confirm__close" aria-label="Close confirmation dialog" onClick={() => resolveConfirmation(false)}>
                  <X size={18} strokeWidth={1.8} />
                </button>
              </header>
              <div className="blinq-confirm__body">
                <div className="blinq-confirm__callout">
                  <span className="blinq-confirm__mark" aria-hidden="true">
                    <ToneIcon size={18} strokeWidth={1.9} />
                  </span>
                  <div className="blinq-confirm__copy">
                    <h3>{confirmation.title}</h3>
                    <p id="blinq-confirm-message">{confirmation.message}</p>
                  </div>
                </div>
              </div>
              <footer className="blinq-confirm__actions">
                <button type="button" className="blinq-confirm__cancel" onClick={() => resolveConfirmation(false)}>
                  {confirmation.cancelLabel}
                </button>
                <button type="button" className="blinq-confirm__accept" onClick={() => resolveConfirmation(true)}>
                  {isDanger && <Trash2 size={15} strokeWidth={1.9} aria-hidden="true" />}
                  <span>{confirmation.confirmLabel}</span>
                </button>
              </footer>
            </section>
          </div>
        );
      })()}
    </>
  );
}
