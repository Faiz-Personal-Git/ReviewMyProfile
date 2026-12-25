import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  Link2,
  Mail,
  Phone,
  ShieldCheck,
  Unlink,
  UserRound,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { confirmAction, notifyError, notifySuccess } from "../../../common/notifications.js";
import GoogleSignInButton from "../../../components/auth/GoogleSignInButton.jsx";
import MediaPicker from "../../../components/MediaPicker.jsx";
import Loader from "../../../components/common/Loader.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
import UserTwoFactorSection from "../UserTwoFactorSection.jsx";
import {
  PageHeader,
  PrimaryButton,
  StatusPill,
} from "../../../components/dashboard-shell/index.js";

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  phoneCountryCode: "+91",
  profilePhoto: "",
  twoFactorEnabled: false,
  twoFactorRecoveryCodesRemaining: null,
  googleConnected: false,
  googleEmail: "",
};

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function PasswordField({ label, value, onChange, autoComplete, minLength }) {
  const [visible, setVisible] = useState(false);

  return (

    <label className={labelClass}>
      <span>{label}</span>
      <div className="relative flex items-center">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg border-0 bg-transparent text-[#7a7364] transition hover:bg-[#f3ede0] hover:text-[#1e1d1a]"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
}

export default function ProfilePanel({ onProfileChange, showTwoFactor = false, mode }) {
  const { session, setSession } = useAuth();

  const activeMode = mode || "profile";
  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [unlinkingGoogle, setUnlinkingGoogle] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const manualScrollLockRef = useRef(0);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const previewUrl = profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/users/profile", {
          token: session?.accessToken,
        });
        if (!cancelled) {
          setProfile({ ...initialProfile, ...res.data });
          setPhotoFailed(false);
        }
      } catch (e) {
        if (!cancelled && !e.notificationShown) {
          notifyError(e.message || "Could not load profile.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return (
) => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  useEffect(() => {
    if (loading) return undefined;
    const sectionIds = showTwoFactor
      ? ["profile", "signin-methods", "security", "two-factor"]
      : ["profile", "signin-methods", "security"];
    let ticking = false;

    const updateActiveFromScroll = () => {
      ticking = false;
      if (Date.now() < manualScrollLockRef.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      const anchorLine = Math.min(250, window.innerHeight * 0.35);
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(`bq-prof-sec-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorLine) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const raf = window.requestAnimationFrame(updateActiveFromScroll);

    return (
) => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [loading, showTwoFactor]);

  function syncSession(next) {
    onProfileChange?.(next);
    setProfile({ ...initialProfile, ...next });
    setPhotoFailed(false);
    setSession({
      ...session,
      user: {
        ...session?.user,
        ...next,
      },
    });
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiRequest("/users/profile", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          phoneCountryCode: profile.phoneCountryCode,
        },
      });
      syncSession(res.data);
      notifySuccess("Profile details saved.");
    } catch (e) {
      if (!e.notificationShown) {
        notifyError(e.message || "Could not save profile.");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function applyPhoto(selection) {
    setUploadingPhoto(true);
    try {
      if (selection.file) {
        const fd = new FormData();
        fd.append("photo", selection.file);
        const res = await apiRequest("/users/profile/photo", {
          method: "POST",
          token: session?.accessToken,
          body: fd,
        });
        syncSession(res.data);
      } else {
        const res = await apiRequest("/users/profile", {
          method: "PATCH",
          token: session?.accessToken,
          body: { profilePhoto: selection.url },
        });
        syncSession(res.data);
      }
      notifySuccess("Profile photo updated.");
    } catch (e) {
      if (!e.notificationShown) {
        notifyError(e.message || "Could not update photo.");
      }
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      notifyError("New passwords do not match.");
      return;
    }
    if (passwords.newPassword.length < 8) {
      notifyError("Password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await apiRequest("/users/profile/password", {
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
      notifySuccess(res.message || "Password changed successfully.");
    } catch (e) {
      if (!e.notificationShown) {
        notifyError(e.message || "Could not change password.");
      }
    } finally {
      setChangingPassword(false);
    }
  }

  async function unlinkGoogleAccount() {
    const confirmed = await confirmAction({
      title: "Disconnect Google account?",
      message: "You can still sign in using your email & password, or reconnect a Google account anytime.",
      confirmText: "Disconnect",
    });
    if (!confirmed) return;

    setUnlinkingGoogle(true);
    try {
      const res = await apiRequest("/users/profile/google/unlink", {
        method: "DELETE",
        token: session?.accessToken,
      });
      if (res?.data) {
        setProfile((current) => ({ ...current, ...res.data }));
      }
      notifySuccess(res?.message || "Google account disconnected.");
    } catch (e) {
      if (!e?.notificationShown) {
        notifyError(e?.message || "Could not disconnect Google account.");
      }
    } finally {
      setUnlinkingGoogle(false);
    }
  }

  if (loading) {
    return (

      <section className="flex flex-col gap-5">
        <PageHeader
          breadcrumbs={["Workspace", activeMode === "settings" ? "Settings" : "Profile"]}
          title={activeMode === "settings" ? "Settings" : "Profile"}
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading your profile" />
        </div>
      </section>
    );
  }

  const initial = (profile.name || "U").trim().slice(0, 1).toUpperCase();

  const navTabs = [
    {
      id: "profile",
      num: 1,
      label: "Profile",
      sub: "Photo, name, email & phone",
      done: Boolean(profile.name?.trim() && profile.email?.trim()),
      badge: profile.profilePhoto ? "Complete" : "Details",
    },
    {
      id: "signin-methods",
      num: 2,
      label: "Sign-in methods",
      sub: "Connected Google account",
      done: Boolean(profile.googleConnected),
      badge: profile.googleConnected ? "Connected" : "Optional",
    },
    {
      id: "security",
      num: 3,
      label: "Password",
      sub: "Change login password",
      done: true,
      badge: "Active",
    },
    ...(showTwoFactor
      ? [{
          id: "two-factor",
          num: 4,
          label: "Two-factor auth",
          sub: "Authenticator app (2FA)",
          done: Boolean(profile.twoFactorEnabled),
          badge: profile.twoFactorEnabled ? "Enabled" : "Optional",
        }]
      : []),
  ];

  const validTabIds = navTabs.map((t) => t.id);
  const currentTab = validTabIds.includes(activeSection) ? activeSection : "profile";
  const completedCount = navTabs.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / navTabs.length) * 100);

  const scrollToSection = (id) => {
    setActiveSection(id);
    manualScrollLockRef.current = Date.now() + 750;
    document
      .getElementById(`bq-prof-sec-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (

    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Profile & Settings"]}
        title="Profile & Settings"
        actions={<StatusPill tone="mint">{session?.user?.role === "superadmin" ? "Super Admin" : "Master Dashboard"}</StatusPill>}
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Left Sticky Column: Vertical Tabs Menu */}
        <aside className="flex flex-col gap-4 xl:sticky xl:top-[96px] xl:col-span-4">
          <nav aria-label="Account sections" className="bq-bento p-4 sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <span className="block text-[10.5px] font-bold tracking-[0.12em] text-[#a16207]">
                  ACCOUNT SETUP
                </span>
                <h2 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
                  Profile &amp; Settings
                </h2>
                <p className="mt-0.5 text-[12px] text-[#6f6a5f]">
                  Choose a section to manage on the right.
                </p>
              </div>
              <span className="rounded-full bg-[#f2ede0] px-2.5 py-1 text-[11.5px] font-bold text-[#3c382f] tabular-nums">
                {completedCount}/{navTabs.length}
              </span>
            </div>

            <div className="mb-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ebe3d0]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: "linear-gradient(90deg, #10b981 0%, #eab308 100%)",
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              {navTabs.map((step) => {
                const isCurrent = currentTab === step.id;
                return (

                  <button
                    key={step.id}
                    type="button"
                    onClick={() => scrollToSection(step.id)}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
                      isCurrent
                        ? "border-[#f2d079] bg-[#fef4d1]/95 shadow-xs"
                        : "border-transparent bg-transparent hover:bg-white/60"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold ${
                        isCurrent
                          ? "bg-[#f7be24] text-[#1e1d1a]"
                          : step.done
                            ? "bg-[#dff5e8] text-[#059669]"
                            : "bg-[#ede6d4] text-[#5e5645]"
                      }`}
                    >
                      {step.num}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                        {step.label}
                      </strong>
                      <span className="block truncate text-[11px] text-[#6f6a5f]">
                        {step.sub}
                      </span>
                    </span>
                    <StatusPill tone={step.done ? "mint" : "neutral"} dot={false}>
                      {step.badge}
                    </StatusPill>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Right Column: All Sections Stacked (scroll-spy syncs left tabs) */}
        <div className="flex flex-col gap-5 xl:col-span-8">
          <div id="bq-prof-sec-profile" className="flex scroll-mt-[110px] flex-col gap-5">
              {/* Profile Photo Card */}
              <article className="bq-bento flex flex-col items-center gap-5 p-6 sm:flex-row sm:items-center">
                <div className="relative shrink-0">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-[26px] border-2 border-white shadow-[0_14px_30px_-10px_rgba(90,72,36,0.32)] bq-avatar-gold">
                    {previewUrl && !photoFailed ? (
                      <img
                        src={previewUrl}
                        alt={profile.name || "Profile preview"}
                        className="h-full w-full object-cover"
                        onError={() => setPhotoFailed(true)}
                      />
                    ) : (
                      <span className="text-[36px] font-extrabold text-[#1e1d1a]">
                        {initial}
                      </span>
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-xl border border-white bg-[#fffdf8] text-[#4f4b42] shadow-sm"
                  >
                    <Camera size={14} />
                  </span>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h2 className="truncate text-[19px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]">
                    {profile.name || "User"}
                  </h2>
                  <p className="mt-0.5 flex items-center justify-center gap-1.5 truncate text-[12.5px] font-medium text-[#6f6a5f] sm:justify-start">
                    <Mail size={13} className="shrink-0" />
                    <span className="truncate">{profile.email || "—"}</span>
                  </p>
                  {profile.phone && (
                    <p className="mt-0.5 flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#7a7364] sm:justify-start">
                      <Phone size={12} className="shrink-0" />
                      <span>
                        {profile.phoneCountryCode} {profile.phone}
                      </span>
                    </p>
                  )}
                  <span className="mt-2 block text-[11.5px] text-[#7a7364]">
                    JPG, PNG or WebP. Max 5 MB.
                  </span>
                </div>

                <div className="w-full shrink-0 sm:w-auto">
                  <MediaPicker
                    value={profile.profilePhoto}
                    category="profile"
                    label={uploadingPhoto ? "Saving photo…" : "Choose photo"}
                    disabled={uploadingPhoto}
                    onApply={applyPhoto}
                    supportingText="Upload a photo, paste a link, or choose an avatar."
                  />
                </div>
              </article>

              {/* Personal Details Card */}
              <article className="bq-bento relative z-20 overflow-visible p-6">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                    <UserRound size={18} />
                  </span>
                  <div>
                    <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                      Personal details
                    </h2>
                    <p className="text-[12.5px] text-[#6f6a5f]">
                      Update your account name, email, and contact number.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={saveProfile}
                  className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <label className={labelClass}>
                    <span>Full name *</span>
                    <input
                      value={profile.name || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, name: e.target.value })
                      }
                      autoComplete="name"
                      required
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>Email address *</span>
                    <input
                      type="email"
                      value={profile.email || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      autoComplete="email"
                      required
                      className={inputClass}
                    />
                  </label>

                  <div className={`${labelClass} md:col-span-2`}>
                    <span>Phone number</span>
                    <PhoneNumberInput
                      value={profile.phone}
                      countryCode={profile.phoneCountryCode}
                      onValueChange={(phone) =>
                        setProfile((current) => ({ ...current, phone }))
                      }
                      onCountryCodeChange={(phoneCountryCode) =>
                        setProfile((current) => ({ ...current, phoneCountryCode }))
                      }
                      autoComplete="tel-national"
                      placeholder="Add a phone number"
                    />
                  </div>

                  <div className="flex justify-end border-t border-[#ece4d2] pt-4 md:col-span-2">
                    <PrimaryButton type="submit" disabled={savingProfile}>
                      {savingProfile ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={15} /> Save profile
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                </form>
              </article>
          </div>

          <article id="bq-prof-sec-signin-methods" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                    <Link2 size={18} />
                  </span>
                  <div>
                    <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                      Sign-in methods
                    </h2>
                    <p className="text-[12.5px] text-[#6f6a5f]">
                      Connect any Google (Gmail) account for 1-click sign-in — even a different Gmail than your primary email.
                    </p>
                  </div>
                </div>
                <StatusPill tone={profile.googleConnected ? "mint" : "neutral"} dot={false}>
                  {profile.googleConnected ? "Connected" : "Not linked"}
                </StatusPill>
              </div>

              <div className="flex flex-col gap-4 rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/75 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <strong className="block text-[14px] font-bold text-[#1e1d1a]">
                    Google Account
                  </strong>
                  <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
                    {profile.googleConnected
                      ? `Linked to ${profile.googleEmail || "your Google account"}. You can sign in using either Google or your password.`
                      : "Link a Google account to sign in quickly without typing your password."}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {profile.googleConnected ? (
                    <button
                      type="button"
                      disabled={unlinkingGoogle}
                      onClick={() => void unlinkGoogleAccount()}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#f5c2b8] bg-[#fff5f2] px-4 text-[12.5px] font-bold text-[#b91c1c] transition hover:bg-[#fcebe6] disabled:opacity-60"
                    >
                      <Unlink size={14} />
                      {unlinkingGoogle ? "Disconnecting…" : "Disconnect"}
                    </button>
                  ) : (
                    <div className="min-w-[230px]">
                      <GoogleSignInButton
                        endpoint="/users/profile/google/link"
                        token={session?.accessToken || ""}
                        text="continue_with"
                        showDivider={false}
                        onSuccess={(updatedProfile) => {
                          if (updatedProfile) {
                            setProfile((current) => ({ ...current, ...updatedProfile }));
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </article>

          <article id="bq-prof-sec-security" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                    Security &amp; password
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Choose a strong password of at least 8 characters.
                  </p>
                </div>
              </div>

              <form
                onSubmit={changePassword}
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                <div className="md:col-span-2">
                  <PasswordField
                    label="Current password"
                    value={passwords.currentPassword}
                    onChange={(v) =>
                      setPasswords({ ...passwords, currentPassword: v })
                    }
                    autoComplete="current-password"
                  />
                </div>

                <PasswordField
                  label="New password"
                  value={passwords.newPassword}
                  onChange={(v) =>
                    setPasswords({ ...passwords, newPassword: v })
                  }
                  autoComplete="new-password"
                  minLength={8}
                />

                <PasswordField
                  label="Confirm new password"
                  value={passwords.confirmPassword}
                  onChange={(v) =>
                    setPasswords({ ...passwords, confirmPassword: v })
                  }
                  autoComplete="new-password"
                  minLength={8}
                />

                <div className="flex justify-end border-t border-[#ece4d2] pt-4 md:col-span-2">
                  <PrimaryButton type="submit" disabled={changingPassword}>
                    {changingPassword ? (
                      <Loader variant="button" label="Updating…" />
                    ) : (
                      <>
                        <ShieldCheck size={15} /> Change password
                      </>
                    )}
                  </PrimaryButton>
                </div>
              </form>
            </article>

          {showTwoFactor && (
            <div id="bq-prof-sec-two-factor" className="scroll-mt-[110px]">
              <UserTwoFactorSection
                enabled={Boolean(profile.twoFactorEnabled)}
                recoveryCodesRemaining={profile.twoFactorRecoveryCodesRemaining}
                onEnabledChange={(twoFactorEnabled) =>
                  setProfile((current) => ({ ...current, twoFactorEnabled }))
                }
                onRecoveryCodesRemainingChange={(twoFactorRecoveryCodesRemaining) =>
                  setProfile((current) => ({ ...current, twoFactorRecoveryCodesRemaining }))
                }
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
