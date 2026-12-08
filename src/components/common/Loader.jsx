
import React from "react";
import "./Loader.css";

import blinqLogo from "../../assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";

export default function Loader({
  variant = "page",
  label = "Loading",
  className = "",
}) {
  const safeVariant = ["page", "inline", "overlay", "compact", "button"].includes(variant)
    ? variant
    : "page";

  if (safeVariant === "button") {
    return (
      <span className={`blinq-loader blinq-loader--button ${className}`.trim()} role="status" aria-live="polite" aria-label={label || "Loading"}>
        <span className="blinq-loader__mark">
          <span className="blinq-loader__orbit blinq-loader__orbit--outer" />
          <span className="blinq-loader__orbit blinq-loader__orbit--inner" />
          <img className="blinq-loader__logo" src={blinqLogo} alt="" aria-hidden="true" />
        </span>
        {label && <span className="blinq-loader__label">{label}</span>}
      </span>
    );
  }

  return (
    <div
      className={`blinq-loader blinq-loader--${safeVariant} ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={label || "Loading"}
    >
      <div className="blinq-loader__content">
        <div className="blinq-loader__mark">
          <span className="blinq-loader__orbit blinq-loader__orbit--outer" />
          <span className="blinq-loader__orbit blinq-loader__orbit--inner" />

          <img
            className="blinq-loader__logo"
            src={blinqLogo}
            alt=""
            aria-hidden="true"
          />
        </div>

        <div className="blinq-loader__copy">
          <span className="blinq-loader__wordmark">BLINQ</span>

          {label && (
            <span className="blinq-loader__label">{label}</span>
          )}
        </div>
      </div>
    </div>
  );
}
