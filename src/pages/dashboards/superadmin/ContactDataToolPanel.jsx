import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  Lock,
  LockOpen,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "../../../components/dashboard-shell/index.js";

const textareaClass =
  "w-full resize-y rounded-[16px] border border-[#e3dac6] bg-[#fffdf8] px-4 py-3 text-[13.5px] font-medium leading-relaxed text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

export default function ContactDataToolPanel() {
  const { session } = useAuth();
  const [plainValue, setPlainValue] = useState("");
  const [encryptedValue, setEncryptedValue] = useState("");
  const [decryptedInput, setDecryptedInput] = useState("");
  const [decryptedValue, setDecryptedValue] = useState("");
  const [working, setWorking] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  const hasAnyContent = Boolean(
    plainValue || encryptedValue || decryptedInput || decryptedValue
  );

  const runAction = async (action, value) => {
    setWorking(action);
    try {
      const response = await apiRequest(`/admin/contact-data/${action}`, {
        method: "POST",
        token: session.accessToken,
        body: { value },
      });
      if (action === "encrypt") setEncryptedValue(response.data.value);
      else setDecryptedValue(response.data.value);
      notifySuccess(
        action === "encrypt"
          ? "Value encrypted successfully."
          : "Value decrypted successfully."
      );
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || `Could not ${action} this value.`);
      }
    } finally {
      setWorking("");
    }
  };

  const copyValue = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      notifySuccess("Copied to clipboard.");
      window.setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      notifyError("Could not copy this value. Select and copy it manually.");
    }
  };

  const clearAll = () => {
    setPlainValue("");
    setEncryptedValue("");
    setDecryptedInput("");
    setDecryptedValue("");
    setCopiedKey("");
  };

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Encrypt / Decrypt"]}
        title="Encrypt / Decrypt"
        actions={
          <>
            <StatusPill tone="mint">Server-side vault</StatusPill>
            {hasAnyContent && (
              <SecondaryButton onClick={clearAll}>
                <RotateCcw size={15} /> Clear all
              </SecondaryButton>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        {/* 01: Encrypt */}
        <article className="bq-bento flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                <Lock size={18} />
              </span>
              <div>
                <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
                  STEP 01
                </span>
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                  Encrypt a value
                </h2>
                <p className="text-[12.5px] text-[#6f6a5f]">
                  Enter plain text to create a Blinq encrypted string.
                </p>
              </div>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="flex items-center justify-between text-[12.5px] font-semibold text-[#3c382f]">
              <span>Plain text</span>
              <span className="text-[11px] font-medium text-[#8a8272] tabular-nums">
                {plainValue.length.toLocaleString("en-IN")} / 10,000
              </span>
            </span>
            <textarea
              rows={4}
              maxLength={10000}
              value={plainValue}
              onChange={(event) => {
                setPlainValue(event.target.value);
                setEncryptedValue("");
              }}
              placeholder="Email, phone number, or sensitive text…"
              className={textareaClass}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <PrimaryButton
              disabled={!plainValue.trim() || Boolean(working)}
              onClick={() => runAction("encrypt", plainValue)}
            >
              {working === "encrypt" ? (
                <Loader variant="button" label="Encrypting…" />
              ) : (
                <>
                  <Lock size={15} /> Encrypt value
                </>
              )}
            </PrimaryButton>
            {plainValue && (
              <SecondaryButton
                onClick={() => {
                  setPlainValue("");
                  setEncryptedValue("");
                }}
              >
                Clear
              </SecondaryButton>
            )}
          </div>

          {encryptedValue && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#ccebd9] bg-[#eaf7f0]/85 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold tracking-[0.14em] text-[#047857]">
                  ENCRYPTED OUTPUT
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDecryptedInput(encryptedValue);
                      setDecryptedValue("");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#b7e4c7] bg-white/85 px-2.5 py-1 text-[11.5px] font-semibold text-[#047857] transition hover:bg-white"
                  >
                    <span>Send to decrypt</span>
                    <ArrowRight size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => copyValue(encryptedValue, "encrypted")}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1e1d1a] transition hover:bg-[#fbf8f1]"
                  >
                    {copiedKey === "encrypted" ? (
                      <Check size={12} className="text-[#047857]" />
                    ) : (
                      <Copy size={12} />
                    )}
                    {copiedKey === "encrypted" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                readOnly
                value={encryptedValue}
                className="w-full resize-none rounded-xl border border-[#d6eee0] bg-white/95 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-[#1e1d1a] outline-none"
              />
            </div>
          )}
        </article>

        {/* 02: Decrypt */}
        <article className="bq-bento flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                <LockOpen size={18} />
              </span>
              <div>
                <span className="block text-[10px] font-bold tracking-[0.14em] text-[#1d4ed8]">
                  STEP 02
                </span>
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                  Decrypt a value
                </h2>
                <p className="text-[12.5px] text-[#6f6a5f]">
                  Paste a Blinq encrypted string to reveal its plain text.
                </p>
              </div>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="flex items-center justify-between text-[12.5px] font-semibold text-[#3c382f]">
              <span>Encrypted text</span>
              <span className="text-[11px] font-medium text-[#8a8272] tabular-nums">
                {decryptedInput.length.toLocaleString("en-IN")} / 10,000
              </span>
            </span>
            <textarea
              rows={4}
              maxLength={10000}
              value={decryptedInput}
              onChange={(event) => {
                setDecryptedInput(event.target.value);
                setDecryptedValue("");
              }}
              placeholder="enc:v1:…"
              className={`${textareaClass} font-mono text-[12.5px]`}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <PrimaryButton
              disabled={!decryptedInput.trim() || Boolean(working)}
              onClick={() => runAction("decrypt", decryptedInput)}
            >
              {working === "decrypt" ? (
                <Loader variant="button" label="Decrypting…" />
              ) : (
                <>
                  <LockOpen size={15} /> Decrypt value
                </>
              )}
            </PrimaryButton>
            {decryptedInput && (
              <SecondaryButton
                onClick={() => {
                  setDecryptedInput("");
                  setDecryptedValue("");
                }}
              >
                Clear
              </SecondaryButton>
            )}
          </div>

          {decryptedValue && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#d5e6fc] bg-[#eef5fe]/85 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold tracking-[0.14em] text-[#1d4ed8]">
                  DECRYPTED OUTPUT
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(decryptedValue, "decrypted")}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1e1d1a] transition hover:bg-[#fbf8f1]"
                >
                  {copiedKey === "decrypted" ? (
                    <Check size={12} className="text-[#047857]" />
                  ) : (
                    <Copy size={12} />
                  )}
                  {copiedKey === "decrypted" ? "Copied" : "Copy"}
                </button>
              </div>
              <textarea
                rows={4}
                readOnly
                value={decryptedValue}
                className="w-full resize-none rounded-xl border border-[#cfe1f9] bg-white/95 px-3 py-2.5 text-[13.5px] font-medium leading-relaxed text-[#1e1d1a] outline-none"
              />
            </div>
          )}
        </article>
      </div>

      {/* Security Info Strip */}
      <div className="bq-bento grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl bg-[#f5efe0]/80 px-4 py-3 text-[12.5px] font-medium text-[#4f4b42]">
          <ShieldCheck size={17} className="shrink-0 text-[#059669]" />
          <span>
            Encryption and decryption run strictly on the backend using your server key — secrets never reach the browser.
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-[#f5efe0]/80 px-4 py-3 text-[12.5px] font-medium text-[#4f4b42]">
          <KeyRound size={17} className="shrink-0 text-[#b45309]" />
          <span>
            Supports Blinq&apos;s versioned contact encryption format (
            <code className="rounded bg-white/80 px-1.5 py-0.5 text-[11.5px] font-semibold text-[#1e1d1a]">
              enc:v1:…
            </code>
            ).
          </span>
        </div>
      </div>
    </section>
  );
}
