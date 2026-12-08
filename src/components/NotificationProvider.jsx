import { useCallback, useEffect, useRef, useState } from "react";
import { notificationEvents } from "../common/notifications.js";
import "./notifications.css";

const icons = { success: "✓", error: "!", info: "i", warning: "!" };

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
        {items.map((item) => (
          <section key={item.id} className={`blinq-toast blinq-toast--${item.type}`} style={{ "--toast-duration": `${item.duration}ms` }} role={item.type === "error" ? "alert" : "status"}>
            <span className="blinq-toast__icon" aria-hidden="true">{icons[item.type] || icons.info}</span>
            <p>{item.message}</p>
            <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}>×</button>
          </section>
        ))}
      </div>
      {confirmation && (
        <div className="blinq-confirm__backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) resolveConfirmation(false); }}>
          <section className={`blinq-confirm blinq-confirm--${confirmation.tone || "warning"}`} role="alertdialog" aria-modal="true" aria-labelledby="blinq-confirm-title" aria-describedby="blinq-confirm-message">
            <span className="blinq-confirm__mark" aria-hidden="true">{confirmation.tone === "danger" ? "!" : "?"}</span>
            <p className="blinq-confirm__eyebrow">BLINQ · CONFIRMATION</p>
            <h2 id="blinq-confirm-title">{confirmation.title}</h2>
            <p id="blinq-confirm-message">{confirmation.message}</p>
            <div className="blinq-confirm__actions">
              <button type="button" className="blinq-confirm__cancel" onClick={() => resolveConfirmation(false)}>{confirmation.cancelLabel}</button>
              <button type="button" className="blinq-confirm__accept" onClick={() => resolveConfirmation(true)}>{confirmation.confirmLabel}</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
