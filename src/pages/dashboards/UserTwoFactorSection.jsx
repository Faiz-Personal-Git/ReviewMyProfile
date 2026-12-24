import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  KeyRound,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import Loader from "../../components/common/Loader.jsx";

const inputClass =
  "w-full rounded-[14px] border border-solid border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";
const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

export default function UserTwoFactorSection({
  enabled,
  recoveryCodesRemaining = null,
  onEnabledChange,
  onRecoveryCodesRemainingChange,
}) {
  const { session } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState(null);
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [panelMode, setPanelMode] = useState(""); // "" | "disable" | "regenerate"
  const [busy, setBusy] = useState(false);

  const resetForms = () => {
    setPanelMode("");
    setCurrentPassword("");
    setCode("");
  };

  async function startSetup(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await apiRequest("/users/profile/two-factor/setup", {
        method: "POST",
        token: session?.accessToken,
        body: { currentPassword },
      });
      setSetup(result.data);
      setCode("");
      notifySuccess("Scan the QR code with your authenticator app.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not start two-factor setup.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function enable(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await apiRequest("/users/profile/two-factor/enable", {
        method: "POST",
        token: session?.accessToken,
        body: { code },
      });
      const codes = result.data?.recoveryCodes || [];
      onEnabledChange?.(true);
      onRecoveryCodesRemainingChange?.(
        result.data?.twoFactorRecoveryCodesRemaining ?? codes.length
      );
      setSetup(null);
      setCurrentPassword("");
      setCode("");
      setRecoveryCodes(codes);
      notifySuccess("Two-factor authentication is enabled.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not enable two-factor authentication.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function regenerateCodes(event) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      notifyError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setBusy(true);
    try {
      const result = await apiRequest(
        "/users/profile/two-factor/recovery-codes/regenerate",
        {
          method: "POST",
          token: session?.accessToken,
          body: { currentPassword, code },
        }
      );
      const codes = result.data?.recoveryCodes || [];
      setRecoveryCodes(codes);
      onRecoveryCodesRemainingChange?.(
        result.data?.twoFactorRecoveryCodesRemaining ?? codes.length
      );
      resetForms();
      notifySuccess("New recovery codes generated. Save them somewhere safe.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not regenerate recovery codes.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function disable(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest("/users/profile/two-factor/disable", {
        method: "POST",
        token: session?.accessToken,
        body: { currentPassword, code },
      });
      onEnabledChange?.(false);
      onRecoveryCodesRemainingChange?.(0);
      resetForms();
      setRecoveryCodes([]);
      notifySuccess("Two-factor authentication is disabled.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not disable two-factor authentication.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function copyRecoveryCodes() {
    try {
      await navigator.clipboard.writeText(recoveryCodes.join("\n"));
      notifySuccess("Recovery codes copied.");
    } catch {
      notifyError("Could not copy the codes. Select and copy them manually.");
    }
  }

  function downloadRecoveryCodes() {
    const content = [
      "Blinq Two-Factor Authentication Recovery Codes",
      `Generated: ${new Date().toLocaleString("en-IN")}`,
      "",
      "Each code can be used ONCE if you lose access to your authenticator app.",
      "Store this file in a secure place.",
      "",
      ...recoveryCodes,
      "",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-2fa-recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess("Recovery codes downloaded.");
  }

  const remainingKnown = typeof recoveryCodesRemaining === "number";
  const lowCodes = remainingKnown && recoveryCodesRemaining <= 2;

  return (
    <article className="bq-bento relative z-0 scroll-mt-[110px] p-6">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#92400e]">
          <KeyRound size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
            Two-factor authentication
          </h2>
          <p className="m-0 text-[12.5px] text-[#6f6a5f]">
            Protect your account with an authenticator app and one-time recovery codes.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
            enabled
              ? "bg-[#dff5e8] text-[#087b53]"
              : "bg-[#f1ecdf] text-[#746b59]"
          }`}
        >
          {enabled ? "Enabled" : "Optional"}
        </span>
      </div>

      {recoveryCodes.length > 0 && (
        <section
          className="mb-5 rounded-2xl border border-solid border-[#f3cf67] bg-[#fff8dc] p-4"
          aria-labelledby="recovery-codes-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3
                id="recovery-codes-title"
                className="m-0 text-sm font-bold text-[#342b14]"
              >
                Save your recovery codes
              </h3>
              <p className="m-0 mt-1 text-xs leading-5 text-[#6f6340]">
                Each code works once. Store these somewhere safe; they will not be shown again.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={copyRecoveryCodes}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-[#e6d28c] bg-white px-3 py-2 text-xs font-bold text-[#4b401f] transition hover:bg-[#fffdf5]"
              >
                <Copy size={14} /> Copy
              </button>
              <button
                type="button"
                onClick={downloadRecoveryCodes}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-[#e6d28c] bg-white px-3 py-2 text-xs font-bold text-[#4b401f] transition hover:bg-[#fffdf5]"
              >
                <Download size={14} /> .txt
              </button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {recoveryCodes.map((recoveryCode) => (
              <code
                key={recoveryCode}
                className="rounded-lg bg-white/90 px-2 py-2 text-center text-xs font-bold tracking-wide text-[#342b14]"
              >
                {recoveryCode}
              </code>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setRecoveryCodes([])}
            className="mt-3 cursor-pointer border-0 bg-transparent p-0 text-xs font-bold text-[#65562a] underline underline-offset-2"
          >
            I&apos;ve saved these codes
          </button>
        </section>
      )}

      {!enabled && !setup && (
        <form
          onSubmit={startSetup}
          className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
        >
          <label className={labelClass}>
            <span>Confirm your password to begin</span>
            <input
              className={inputClass}
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] px-5 text-[13px] font-bold text-[#1e1d1a] shadow-[0_8px_18px_rgba(192,137,0,.18)] transition hover:brightness-[1.03] disabled:cursor-wait disabled:opacity-70"
          >
            {busy ? (
              <Loader variant="button" label="Preparing…" />
            ) : (
              <>
                <Smartphone size={15} /> Set up authenticator
              </>
            )}
          </button>
        </form>
      )}

      {setup && !enabled && (
        <form
          onSubmit={enable}
          className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center"
        >
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-[#ece4d2] bg-[#fffdf8] p-3">
            <img
              src={setup.qrCodeDataUrl}
              alt="Authenticator setup QR code"
              className="h-[190px] w-[190px] rounded-xl"
            />
            <span className="text-[11px] font-semibold text-[#6f6a5f]">
              Scan with an authenticator app
            </span>
          </div>
          <div className="flex flex-col gap-4">
            <p className="m-0 text-xs leading-5 text-[#6f6a5f]">
              Add this account in Google Authenticator, Microsoft Authenticator, 1Password, or another TOTP app. Then enter its current six-digit code to confirm setup.
            </p>
            <details className="text-xs text-[#6f6a5f]">
              <summary className="cursor-pointer font-semibold text-[#926100]">
                Can&apos;t scan the QR code?
              </summary>
              <code className="mt-2 block break-all rounded-xl bg-[#f6f1e5] p-3 font-mono text-[11px] text-[#383326]">
                {setup.secret}
              </code>
            </details>
            <label className={labelClass}>
              <span>6-digit authenticator code</span>
              <input
                className={inputClass}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
              />
            </label>
            <div className="flex flex-wrap justify-end gap-2 border-0 border-t border-solid border-[#ece4d2] pt-4">
              <button
                type="button"
                onClick={() => {
                  setSetup(null);
                  setCode("");
                  setCurrentPassword("");
                }}
                className="cursor-pointer rounded-[14px] border-0 bg-transparent px-4 py-2.5 text-[13px] font-bold text-[#6f6a5f] hover:bg-[#f3ede0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || code.length !== 6}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] px-5 text-[13px] font-bold text-[#1e1d1a] disabled:cursor-wait disabled:opacity-70"
              >
                {busy ? (
                  <Loader variant="button" label="Verifying…" />
                ) : (
                  <>
                    <Check size={15} /> Verify &amp; enable
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {enabled && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-solid border-[#d7ebdc] bg-[#f2fbf4] p-4 text-sm text-[#245438]">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="shrink-0" />
              <span>
                Authenticator verification is active for your sign-in.
              </span>
            </div>
            {remainingKnown && (
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  lowCodes
                    ? "bg-[#fee2e2] text-[#b91c1c]"
                    : "bg-[#fef3c7] text-[#92400e]"
                }`}
              >
                {recoveryCodesRemaining} backup {recoveryCodesRemaining === 1 ? "code" : "codes"} left
              </span>
            )}
          </div>

          {!panelMode ? (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  resetForms();
                  setPanelMode("regenerate");
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[14px] border border-solid border-[#e3dac6] bg-[#fffdf8] px-4 py-2.5 text-[13px] font-bold text-[#4d4639] transition hover:bg-[#fef3c7]"
              >
                <RefreshCw size={14} /> Regenerate codes
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForms();
                  setPanelMode("disable");
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[14px] border border-solid border-[#e3dac6] bg-[#fffdf8] px-4 py-2.5 text-[13px] font-bold text-[#b91c1c] transition hover:bg-[#fcebe6]"
              >
                <LockKeyhole size={15} /> Turn off two-factor
              </button>
            </div>
          ) : (
            <form
              onSubmit={panelMode === "regenerate" ? regenerateCodes : disable}
              className="grid gap-4 rounded-2xl border border-solid border-[#eadcc5] bg-[#fffdf8]/80 p-4 md:grid-cols-2"
            >
              <div className="md:col-span-2">
                <strong className="block text-[13.5px] font-extrabold text-[#1e1d1a]">
                  {panelMode === "regenerate"
                    ? "Generate 8 new recovery codes"
                    : "Disable two-factor authentication"}
                </strong>
                <span className="text-[12px] text-[#6f6a5f]">
                  {panelMode === "regenerate"
                    ? "Your previous backup codes will stop working immediately."
                    : "Confirm with your password and current authenticator or recovery code."}
                </span>
              </div>
              <label className={labelClass}>
                <span>Current password</span>
                <input
                  className={inputClass}
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                />
              </label>
              <label className={labelClass}>
                <span>
                  {panelMode === "regenerate"
                    ? "6-digit authenticator code"
                    : "Authenticator or recovery code"}
                </span>
                <input
                  className={inputClass}
                  autoComplete="one-time-code"
                  inputMode={panelMode === "regenerate" ? "numeric" : undefined}
                  maxLength={panelMode === "regenerate" ? 6 : 32}
                  placeholder={panelMode === "regenerate" ? "000000" : "Code"}
                  value={code}
                  onChange={(event) =>
                    setCode(
                      panelMode === "regenerate"
                        ? event.target.value.replace(/\D/g, "").slice(0, 6)
                        : event.target.value.replace(/\s/g, "").slice(0, 32)
                    )
                  }
                  required
                />
              </label>
              <div className="flex justify-end gap-2 md:col-span-2">
                <button
                  type="button"
                  onClick={resetForms}
                  className="cursor-pointer rounded-[14px] border-0 bg-transparent px-4 py-2.5 text-[13px] font-bold text-[#6f6a5f] hover:bg-[#f3ede0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className={`inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-[14px] border-0 px-5 text-[13px] font-bold disabled:opacity-70 ${
                    panelMode === "regenerate"
                      ? "bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a]"
                      : "bg-[#1e1d1a] text-white"
                  }`}
                >
                  {busy ? (
                    <Loader
                      variant="button"
                      label={panelMode === "regenerate" ? "Generating…" : "Turning off…"}
                    />
                  ) : panelMode === "regenerate" ? (
                    "Generate new codes"
                  ) : (
                    "Confirm & turn off"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
