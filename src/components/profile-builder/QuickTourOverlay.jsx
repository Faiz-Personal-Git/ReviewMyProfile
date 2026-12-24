import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GripVertical, MousePointerClick, Plus } from "lucide-react";
import { CREATOR_TOUR_STEPS } from "./tourSteps.js";
import "./QuickTourOverlay.css";

function TourIllustration({ type }) {
  if (type === "styles") {
    return (
      <div className="qto-illus qto-illus--styles" aria-hidden="true">
        <div className="qto-mini-card">
          <div className="qto-mini-head">
            <span className="qto-mini-avatar" />
          </div>
          <i className="qto-mini-bar" />
        </div>
        <div className="qto-mini-swatches">
          <span className="is-g" />
          <span className="is-d" />
          <span className="is-a" />
        </div>
      </div>
    );
  }
  if (type === "tap") {
    return (
      <div className="qto-illus qto-illus--tap" aria-hidden="true">
        <div className="qto-mini-row">
          <span className="qto-mini-sq" />
          <div className="qto-mini-lines">
            <i />
            <i className="is-short" />
          </div>
          <span className="qto-tap-hand">
            <MousePointerClick size={20} strokeWidth={2} />
          </span>
        </div>
      </div>
    );
  }
  if (type === "drag") {
    return (
      <div className="qto-illus qto-illus--drag" aria-hidden="true">
        <div className="qto-mini-stack">
          <div className="qto-mini-drag-row is-lifted">
            <GripVertical size={13} />
            <i />
          </div>
          <div className="qto-mini-drag-row">
            <GripVertical size={13} />
            <i className="is-short" />
          </div>
        </div>
      </div>
    );
  }
  if (type === "add") {
    return (
      <div className="qto-illus qto-illus--add" aria-hidden="true">
        <div className="qto-mini-add-stack">
          <i />
          <i />
          <div className="qto-mini-add-dashed">
            <span className="qto-mini-plus">
              <Plus size={11} strokeWidth={3} />
            </span>
            <b />
          </div>
        </div>
      </div>
    );
  }
  return null;
}

function findTargetElement(selectors = []) {
  for (const selector of selectors) {
    try {
      const el = document.querySelector(selector);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) return el;
      }
    } catch {
      // Ignore invalid selector
    }
  }
  return null;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function computeTooltipPosition(spot, cardW, cardH, preferredSide) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 16;
  const margin = 16;

  // Fallback centered if no spotlight rect
  if (!spot) {
    return {
      left: clamp((vw - cardW) / 2, margin, vw - cardW - margin),
      top: clamp((vh - cardH) / 2, margin, vh - cardH - margin),
    };
  }

  const spaceRight = vw - (spot.left + spot.width) - gap - margin;
  const spaceLeft = spot.left - gap - margin;
  const spaceBottom = vh - (spot.top + spot.height) - gap - margin;
  const spaceTop = spot.top - gap - margin;

  const fits = {
    left: spaceLeft >= cardW,
    right: spaceRight >= cardW,
    bottom: spaceBottom >= cardH,
    top: spaceTop >= cardH,
  };

  const candidates = [preferredSide, "bottom", "top", "left", "right"];
  const side = candidates.find((s) => fits[s]) || "center";

  if (side === "left") {
    return {
      left: clamp(spot.left - cardW - gap, margin, vw - cardW - margin),
      top: clamp(spot.top + Math.min(24, Math.max(0, (spot.height - cardH) / 2)), margin, vh - cardH - margin),
    };
  }
  if (side === "right") {
    return {
      left: clamp(spot.left + spot.width + gap, margin, vw - cardW - margin),
      top: clamp(spot.top + Math.min(24, Math.max(0, (spot.height - cardH) / 2)), margin, vh - cardH - margin),
    };
  }
  if (side === "bottom") {
    return {
      left: clamp(spot.left + spot.width / 2 - cardW / 2, margin, vw - cardW - margin),
      top: clamp(spot.top + spot.height + gap, margin, vh - cardH - margin),
    };
  }
  if (side === "top") {
    return {
      left: clamp(spot.left + spot.width / 2 - cardW / 2, margin, vw - cardW - margin),
      top: clamp(spot.top - cardH - gap, margin, vh - cardH - margin),
    };
  }

  return {
    left: clamp((vw - cardW) / 2, margin, vw - cardW - margin),
    top: clamp(vh - cardH - 28, margin, vh - cardH - margin),
  };
}

/**
 * Reusable Animated Spotlight Quick Tour Overlay — Blinq Butter-Gold & Warm Cream Theme.
 */
export default function QuickTourOverlay({
  open = false,
  steps = CREATOR_TOUR_STEPS,
  onClose,
  onBeforeStep,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [spot, setSpot] = useState(null);
  const [isGliding, setIsGliding] = useState(true);
  const cardRef = useRef(null);
  const [cardSize, setCardSize] = useState({ width: 320, height: 220 });
  const targetElRef = useRef(null);
  const glideTimerRef = useRef(null);

  const total = steps.length;
  const step = steps[stepIndex] || steps[0];

  const measureTarget = useCallback(() => {
    const el = findTargetElement(step?.selectors || []);
    targetElRef.current = el;
    if (!el) {
      setSpot(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const pad = step?.padding ?? 6;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const top = clamp(rect.top - pad, 8, vh - 40);
    const left = clamp(rect.left - pad, 8, vw - 40);
    const right = clamp(rect.right + pad, left + 40, vw - 8);
    const bottom = clamp(rect.bottom + pad, top + 36, vh - 8);
    setSpot({
      top,
      left,
      width: Math.max(36, right - left),
      height: Math.max(32, bottom - top),
      radius: step?.radius ?? 18,
    });
  }, [step]);

  const triggerGlide = useCallback(() => {
    setIsGliding(true);
    window.clearTimeout(glideTimerRef.current);
    glideTimerRef.current = window.setTimeout(() => setIsGliding(false), 480);
  }, []);

  const closeTour = useCallback(() => {
    setStepIndex(0);
    setSpot(null);
    onClose?.();
  }, [onClose]);

  const goToStep = useCallback(
    (nextIdx) => {
      triggerGlide();
      setStepIndex(clamp(nextIdx, 0, total - 1));
    },
    [total, triggerGlide]
  );

  // Notify parent, scroll target into view, glide spotlight smoothly
  useEffect(() => {
    if (!open || !step) return undefined;
    let rafId = 0;
    let followFrames = 0;
    let settleTimer = 0;

    onBeforeStep?.(step, stepIndex);

    // Wait for tab/DOM render before measuring & scrolling
    settleTimer = window.setTimeout(() => {
      const el = findTargetElement(step.selectors || []);
      targetElRef.current = el;
      if (el) {
        const r = el.getBoundingClientRect();
        const needsScroll = r.top < 78 || r.bottom > window.innerHeight - 78;
        if (needsScroll) {
          el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
      }
      measureTarget();

      // Track element briefly while smooth scrolling settles
      const tick = () => {
        measureTarget();
        followFrames += 1;
        if (followFrames < 32) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, 80);

    return () => {
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [open, step, stepIndex, onBeforeStep, measureTarget]);

  // Keep locked on resize / manual scroll
  useEffect(() => {
    if (!open) return undefined;
    const handleSync = () => {
      setIsGliding(false);
      measureTarget();
    };
    window.addEventListener("scroll", handleSync, true);
    window.addEventListener("resize", handleSync);
    return () => {
      window.removeEventListener("scroll", handleSync, true);
      window.removeEventListener("resize", handleSync);
    };
  }, [open, measureTarget]);

  // Measure tooltip card dimensions for smart viewport clamping
  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.width - r.width) > 2 || Math.abs(prev.height - r.height) > 2
          ? { width: r.width, height: r.height }
          : prev
      );
    }
  }, [open, stepIndex, step]);

  const handleNext = useCallback(() => {
    if (stepIndex >= total - 1) {
      closeTour();
    } else {
      goToStep(stepIndex + 1);
    }
  }, [stepIndex, total, closeTour, goToStep]);

  const handleBack = useCallback(() => {
    goToStep(stepIndex - 1);
  }, [stepIndex, goToStep]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeTour();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleBack();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeTour, handleNext, handleBack]);

  useEffect(() => {
    return () => window.clearTimeout(glideTimerRef.current);
  }, []);

  const tooltipPos = useMemo(
    () =>
      computeTooltipPosition(
        spot,
        cardSize.width,
        cardSize.height,
        step?.preferredSide || "bottom"
      ),
    [spot, cardSize.width, cardSize.height, step?.preferredSide]
  );

  if (!open || !step) return null;

  return createPortal(
    <div className="qto-root" role="dialog" aria-modal="true" aria-label={`Quick tour: ${step.title}`}>
      {/* Invisible interaction shield so users click Next/Skip/Back cleanly */}
      <div className="qto-shield" />

      {/* Gliding spotlight cutout ring */}
      {spot ? (
        <div
          className={`qto-spotlight ${isGliding ? "is-gliding" : ""}`}
          style={{
            top: `${spot.top}px`,
            left: `${spot.left}px`,
            width: `${spot.width}px`,
            height: `${spot.height}px`,
            borderRadius: `${spot.radius}px`,
          }}
        />
      ) : (
        <div className="qto-backdrop-full" />
      )}

      {/* Smoothly gliding Blinq Butter-Gold Tour Card */}
      <div
        ref={cardRef}
        className={`qto-card ${isGliding ? "is-gliding" : ""}`}
        style={{
          top: `${tooltipPos.top}px`,
          left: `${tooltipPos.left}px`,
        }}
      >
        <div key={step.id} className="qto-card-inner">
          <div className="qto-head">
            <span className="qto-step-count">
              {stepIndex + 1} / {total}
            </span>
            <button type="button" className="qto-skip" onClick={closeTour}>
              Skip
            </button>
          </div>

          {step.illustration && <TourIllustration type={step.illustration} />}

          <h3 className="qto-title">{step.title}</h3>
          <p className="qto-desc">{step.description}</p>

          <div className="qto-foot">
            <div className="qto-dots" aria-hidden="true">
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  tabIndex={-1}
                  className={idx === stepIndex ? "is-active" : idx < stepIndex ? "is-done" : ""}
                  onClick={() => goToStep(idx)}
                />
              ))}
            </div>

            <div className="qto-actions">
              {stepIndex > 0 && (
                <button type="button" className="qto-btn qto-btn--back" onClick={handleBack}>
                  Back
                </button>
              )}
              <button type="button" className="qto-btn qto-btn--next" onClick={handleNext}>
                {stepIndex >= total - 1 ? "Done" : "Next"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
