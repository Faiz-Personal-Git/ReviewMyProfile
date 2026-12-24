import { useEffect, useState } from "react";
import { Copy, KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import MediaPicker from "../../components/MediaPicker.jsx";
import Loader from "../../components/common/Loader.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import "./MyProfile.css";

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  phoneCountryCode: "+91",
  profilePhoto: "",
};

function PasswordField({ label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="gr-profile-field">
      <span>{label}</span>

      <div className="gr-profile-password">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          minLength={label === "New password" ? 8 : undefined}
        />

        <button
          type="button"
          onClick={() => setVisible((shown) => !shown)}
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

export default function MyProfile() {
  const { session, setSession } = useAuth();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [twoFactorAction, setTwoFactorAction] = useState("");
  const [twoFactorSetupPassword, setTwoFactorSetupPassword] = useState("");
  const [twoFactorDisablePassword, setTwoFactorDisablePassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorSetup, setTwoFactorSetup] = useState(null);
  const [twoFactorRecoveryCodes, setTwoFactorRecoveryCodes] = useState([]);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const previewUrl = apiAssetUrl(profile.profilePhoto);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const result = await apiRequest("/users/profile", {
          token: session?.accessToken,
        });

        if (!cancelled) {
          setProfile({
            ...initialProfile,
            ...result.data,
          });
        }
      } catch (error) {
        if (!cancelled) notifyError(error.message || "Could not load your profile.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  function syncSession(nextProfile) {
    setProfile({
      ...initialProfile,
      ...nextProfile,
    });

    setSession({
      ...session,
      user: {
        ...session?.user,
        ...nextProfile,
      },
    });
  }

  async function saveProfile(event) {
    event.preventDefault();

    setSavingProfile(true);

    try {
      const result = await apiRequest("/users/profile", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          phoneCountryCode: profile.phoneCountryCode,
        },
      });

      syncSession(result.data);
      notifySuccess("Your profile details have been saved.");
    } catch (error) {
      notifyError(error.message || "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function applyPhoto(selection) {
    setUploadingPhoto(true);

    try {
      if (selection.file) {
        const formData = new FormData();
        formData.append("photo", selection.file);

        const result = await apiRequest("/users/profile/photo", {
          method: "POST",
          token: session?.accessToken,
          body: formData,
        });

        syncSession(result.data);
        notifySuccess("Your compressed profile photo has been uploaded.");
      } else {
        const result = await apiRequest("/users/profile", {
          method: "PATCH",
          token: session?.accessToken,
          body: {
            profilePhoto: selection.url,
          },
        });

        syncSession(result.data);
        notifySuccess("Your profile photo has been updated.");
      }
    } catch (error) {
      notifyError(error.message || "Could not upload your profile photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();

    if (passwords.newPassword !== passwords.confirmPassword) {
      notifyError("The new passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      notifyError("Your new password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      const result = await apiRequest("/users/profile/password", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      notifySuccess(result.message || "Your password has been changed.");
    } catch (error) {
      notifyError(error.message || "Could not change your password.");
    } finally {
      setChangingPassword(false);
    }
  }

  async function startTwoFactorSetup(event) {
    event.preventDefault();
    if (!twoFactorSetupPassword) {
      notifyError("Enter your current password to continue.");
      return;
    }
    setTwoFactorAction("setup");
    try {
      const result = await apiRequest("/users/profile/two-factor/setup", {
        method: "POST",
        token: session?.accessToken,
        body: { currentPassword: twoFactorSetupPassword },
      });
      setTwoFactorSetup(result.data);
      setTwoFactorSetupPassword("");
      setTwoFactorCode("");
    } catch (error) {
      notifyError(error.message || "Could not start two-factor setup.");
    } finally {
      setTwoFactorAction("");
    }
  }

  async function enableTwoFactor(event) {
    event.preventDefault();
    if (!/^\d{6}$/.test(twoFactorCode)) {
      notifyError("Enter the six-digit code from your authenticator app.");
      return;
    }
    setTwoFactorAction("enable");
    try {
      const result = await apiRequest("/users/profile/two-factor/enable", {
        method: "POST",
        token: session?.accessToken,
        body: { code: twoFactorCode },
      });
      setProfile((current) => ({ ...current, twoFactorEnabled: true }));
      setTwoFactorSetup(null);
      setTwoFactorCode("");
      setTwoFactorRecoveryCodes(result.data?.recoveryCodes || []);
      notifySuccess("Two-factor authentication is enabled.");
    } catch (error) {
      notifyError(error.message || "Could not enable two-factor authentication.");
    } finally {
      setTwoFactorAction("");
    }
  }

  async function disableTwoFactor(event) {
    event.preventDefault();
    if (!twoFactorDisablePassword || !twoFactorCode) {
      notifyError("Enter your current password and an authenticator or recovery code.");
      return;
    }
    setTwoFactorAction("disable");
    try {
      const result = await apiRequest("/users/profile/two-factor/disable", {
        method: "POST",
        token: session?.accessToken,
        body: { currentPassword: twoFactorDisablePassword, code: twoFactorCode },
      });
      setProfile((current) => ({ ...current, twoFactorEnabled: false }));
      setTwoFactorDisablePassword("");
      setTwoFactorCode("");
      setTwoFactorRecoveryCodes([]);
      notifySuccess(result.message || "Two-factor authentication has been disabled.");
    } catch (error) {
      notifyError(error.message || "Could not disable two-factor authentication.");
    } finally {
      setTwoFactorAction("");
    }
  }

  async function copyRecoveryCodes() {
    try {
      await navigator.clipboard.writeText(twoFactorRecoveryCodes.join("\n"));
      notifySuccess("Recovery codes copied. Store them somewhere safe.");
    } catch {
      notifyError("Could not copy the codes. Please copy them manually.");
    }
  }

  if (loading) {
    return (
      <Loader
        variant="inline"
        label="Loading your profile..."
      />
    );
  }

  return (
    <div className="gr-profile-page">

      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Profile photo</h3>
            <p>This photo is used to identify your account.</p>
          </div>
        </div>

        <div className="gr-profile-photo-form">
          <div className="gr-profile-photo-preview">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Profile photo preview"
              />
            ) : (
              <span>
                {profile.name?.slice(0, 1)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div className="gr-profile-photo-controls">
            <MediaPicker
              value={profile.profilePhoto}
              category="profile"
              label={uploadingPhoto ? "Saving photo…" : "Choose photo"}
              disabled={uploadingPhoto}
              onApply={applyPhoto}
              supportingText="Upload a photo, paste a link, or choose a suggested avatar."
            />

            <small>
              JPG, PNG, or WebP. Maximum 5 MB. Uploaded photos are
              automatically compressed.
            </small>
          </div>
        </div>

      </section>

      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Personal details</h3>
            <p>
              Update the contact details associated with your account.
            </p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={saveProfile}>
          <label className="gr-profile-field">
            <span>Full name</span>
            <input
              value={profile.name}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  name: event.target.value,
                })
              }
              autoComplete="name"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Email address</span>
            <input
              type="email"
              value={profile.email}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  email: event.target.value,
                })
              }
              autoComplete="email"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Phone number</span>
            <PhoneNumberInput
              value={profile.phone}
              countryCode={profile.phoneCountryCode}
              onValueChange={(phone) => setProfile((current) => ({ ...current, phone }))}
              onCountryCodeChange={(phoneCountryCode) => setProfile((current) => ({ ...current, phoneCountryCode }))}
              autoComplete="tel-national"
              placeholder="Add a phone number"
            />
          </label>

          <div className="gr-profile-form-actions">
            <button
              type="submit"
              className="gr-profile-primary"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>

      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Change password</h3>
            <p>Choose a password with at least 8 characters.</p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={changePassword}>
          <PasswordField
            label="Current password"
            value={passwords.currentPassword}
            onChange={(currentPassword) =>
              setPasswords({
                ...passwords,
                currentPassword,
              })
            }
            autoComplete="current-password"
          />

          <PasswordField
            label="New password"
            value={passwords.newPassword}
            onChange={(newPassword) =>
              setPasswords({
                ...passwords,
                newPassword,
              })
            }
            autoComplete="new-password"
          />

          <PasswordField
            label="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(confirmPassword) =>
              setPasswords({
                ...passwords,
                confirmPassword,
              })
            }
            autoComplete="new-password"
          />

          <div className="gr-profile-form-actions">
            <button
              type="submit"
              className="gr-profile-primary"
              disabled={changingPassword}
            >
              {changingPassword
                ? "Changing…"
                : "Change password"}
            </button>
          </div>
        </form>
      </section>

      {profile.role === "user" && (
        <section className="gr-panel gr-profile-panel gr-profile-2fa-panel">
          <div className="gr-profile-section-heading">
            <div className="gr-profile-2fa-heading">
              <span className="gr-profile-2fa-icon" aria-hidden="true">
                {profile.twoFactorEnabled ? <ShieldCheck size={19} /> : <KeyRound size={19} />}
              </span>
              <div>
                <h3>Two-factor authentication</h3>
                <p>Protect your Blinq account with a code from your authenticator app.</p>
              </div>
            </div>
            <span className={`gr-profile-2fa-status ${profile.twoFactorEnabled ? "is-enabled" : ""}`}>
              {profile.twoFactorEnabled ? "Enabled" : "Not enabled"}
            </span>
          </div>

          {twoFactorRecoveryCodes.length > 0 && (
            <div className="gr-profile-recovery">
              <div>
                <strong>Save your recovery codes</strong>
                <p>Each code works once. They will not be shown again after you leave this page.</p>
              </div>
              <div className="gr-profile-recovery-codes" aria-label="Recovery codes">
                {twoFactorRecoveryCodes.map((code) => <code key={code}>{code}</code>)}
              </div>
              <div className="gr-profile-2fa-actions">
                <button type="button" className="gr-profile-secondary" onClick={copyRecoveryCodes}>
                  <Copy size={15} /> Copy codes
                </button>
                <button type="button" className="gr-profile-primary" onClick={() => setTwoFactorRecoveryCodes([])}>
                  I saved these codes
                </button>
              </div>
            </div>
          )}

          {!profile.twoFactorEnabled && !twoFactorSetup && (
            <form className="gr-profile-2fa-form" onSubmit={startTwoFactorSetup}>
              <p className="gr-profile-2fa-copy">Use an authenticator app such as Google Authenticator, Microsoft Authenticator, or 1Password. Setup takes a minute and does not require SMS.</p>
              <label className="gr-profile-field">
                <span>Current password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={twoFactorSetupPassword}
                  onChange={(event) => setTwoFactorSetupPassword(event.target.value)}
                  required
                  disabled={Boolean(twoFactorAction)}
                />
              </label>
              <div className="gr-profile-form-actions">
                <button type="submit" className="gr-profile-primary" disabled={Boolean(twoFactorAction)}>
                  {twoFactorAction === "setup" ? "Preparing…" : "Set up authenticator"}
                </button>
              </div>
            </form>
          )}

          {!profile.twoFactorEnabled && twoFactorSetup && (
            <form className="gr-profile-2fa-setup" onSubmit={enableTwoFactor}>
              <div className="gr-profile-2fa-qr-wrap">
                <img src={twoFactorSetup.qrCodeDataUrl} alt="Authenticator setup QR code" />
                <p>Scan this with your authenticator app.</p>
              </div>
              <div className="gr-profile-2fa-setup-details">
                <label className="gr-profile-field">
                  <span>Setup key (manual entry)</span>
                  <input value={twoFactorSetup.secret} readOnly onFocus={(event) => event.target.select()} />
                </label>
                <label className="gr-profile-field">
                  <span>6-digit authenticator code</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={twoFactorCode}
                    onChange={(event) => setTwoFactorCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    required
                    disabled={Boolean(twoFactorAction)}
                  />
                </label>
                <div className="gr-profile-2fa-actions">
                  <button type="button" className="gr-profile-secondary" onClick={() => { setTwoFactorSetup(null); setTwoFactorCode(""); }} disabled={Boolean(twoFactorAction)}>
                    Cancel
                  </button>
                  <button type="submit" className="gr-profile-primary" disabled={Boolean(twoFactorAction)}>
                    {twoFactorAction === "enable" ? "Verifying…" : "Verify and enable"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {profile.twoFactorEnabled && twoFactorRecoveryCodes.length === 0 && (
            <form className="gr-profile-2fa-disable" onSubmit={disableTwoFactor}>
              <p className="gr-profile-2fa-copy">Two-factor verification will be required on your next sign-in. To turn it off, confirm your password and enter a current authenticator code or an unused recovery code.</p>
              <label className="gr-profile-field">
                <span>Current password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={twoFactorDisablePassword}
                  onChange={(event) => setTwoFactorDisablePassword(event.target.value)}
                  required
                  disabled={Boolean(twoFactorAction)}
                />
              </label>
              <label className="gr-profile-field">
                <span>Authenticator or recovery code</span>
                <input
                  type="text"
                  autoComplete="one-time-code"
                  value={twoFactorCode}
                  onChange={(event) => setTwoFactorCode(event.target.value.slice(0, 32))}
                  placeholder="6-digit code or XXXX-XXXX-XXXX-XXXX"
                  required
                  disabled={Boolean(twoFactorAction)}
                />
              </label>
              <div className="gr-profile-form-actions">
                <button type="submit" className="gr-profile-danger" disabled={Boolean(twoFactorAction)}>
                  <ShieldOff size={15} /> {twoFactorAction === "disable" ? "Turning off…" : "Turn off 2FA"}
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
