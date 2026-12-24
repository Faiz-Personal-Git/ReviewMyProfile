import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../../common/notifications.js";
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

export default function ProfilePanel({ onProfileChange, showTwoFactor = false }) {
  const { session, setSession } = useAuth();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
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
    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  useEffect(() => {
    if (loading) return undefined;
    const sectionIds = showTwoFactor
      ? ["photo", "personal", "security", "two-factor"]
      : ["photo", "personal", "security"];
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

    return () => {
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

  if (loading) {
    return (
      <section className="flex flex-col gap-5">
        <PageHeader breadcrumbs={["Workspace", "Profile & Settings"]} title="Profile & Settings" />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading your profile" />
        </div>
      </section>
    );
  }

  const initial = (profile.name || "U").trim().slice(0, 1).toUpperCase();

  const profileSections = [
    {
      id: "photo",
      num: 1,
      label: "Profile photo",
      sub: "Avatar & identity card",
      done: Boolean(profile.profilePhoto),
      badge: profile.profilePhoto ? "Added" : "Optional",
    },
    {
      id: "personal",
      num: 2,
      label: "Personal details",
      sub: "Name, email & phone",
      done: Boolean(profile.name?.trim() && profile.email?.trim()),
      badge:
        profile.name?.trim() && profile.email?.trim() ? "Ready" : "Required",
    },
    {
      id: "security",
      num: 3,
      label: "Security & password",
      sub: "Login & account protection",
      done: true,
      badge: "Active",
    },
    ...(showTwoFactor
      ? [{
          id: "two-factor",
          num: 4,
          label: "Two-factor authentication",
          sub: "Authenticator app sign-in",
          done: Boolean(profile.twoFactorEnabled),
          badge: profile.twoFactorEnabled ? "Enabled" : "Optional",
        }]
      : []),
  ];

  const completedCount = profileSections.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / profileSections.length) * 100);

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
        {/* Left Sticky Column: Profile Card + Section Navigator */}
        <aside className="flex flex-col gap-4 xl:sticky xl:top-[96px] xl:col-span-4 xl:max-h-[calc(100vh-116px)] xl:overflow-y-auto xl:pr-0.5">
          {/* Avatar & Account Summary */}
          <article
            id="bq-prof-sec-photo"
            className="bq-bento flex scroll-mt-[110px] flex-col items-center gap-5 p-6 text-center"
          >
          <div className="relative">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border-2 border-white shadow-[0_14px_30px_-10px_rgba(90,72,36,0.32)] bq-avatar-gold">
              {previewUrl && !photoFailed ? (
                <img
                  src={previewUrl}
                  alt={profile.name || "Profile preview"}
                  className="h-full w-full object-cover"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <span className="text-[40px] font-extrabold text-[#1e1d1a]">
                  {initial}
                </span>
              )}
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl border border-white bg-[#fffdf8] text-[#4f4b42] shadow-sm"
            >
              <Camera size={15} />
            </span>
          </div>

          <div className="min-w-0 leading-tight">
            <h2 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]">
              {profile.name || "Super Admin"}
            </h2>
            <p className="mt-1 flex items-center justify-center gap-1.5 truncate text-[13px] font-medium text-[#6f6a5f]">
              <Mail size={13} className="shrink-0" />
              <span className="truncate">{profile.email || "—"}</span>
            </p>
            {profile.phone && (
              <p className="mt-1 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#7a7364]">
                <Phone size={12.5} className="shrink-0" />
                <span>
                  {profile.phoneCountryCode} {profile.phone}
                </span>
              </p>
            )}
          </div>

          <div className="w-full border-t border-[#ece4d2] pt-4">
            <MediaPicker
              value={profile.profilePhoto}
              category="profile"
              label={uploadingPhoto ? "Saving photo…" : "Choose photo"}
              disabled={uploadingPhoto}
              onApply={applyPhoto}
              supportingText="Upload a photo, paste a link, or choose an avatar."
            />
            <span className="mt-2 block text-[11.5px] text-[#7a7364]">
              JPG, PNG or WebP. Max 5 MB.
            </span>
          </div>
          </article>

          {/* Sticky Section Navigator (same template as Product Setup) */}
          <nav aria-label="Profile sections" className="bq-bento p-4 sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <span className="block text-[10.5px] font-bold tracking-[0.12em] text-[#a16207]">
                  ACCOUNT SETUP
                </span>
                <h2 className="mt-0.5 text-[17px] font-bold text-[#1e1d1a]">
                  Profile sections
                </h2>
                <p className="mt-0.5 text-[12px] text-[#6f6a5f]">
                  Jump quickly across your account settings.
                </p>
              </div>
              <span className="rounded-full bg-[#f2ede0] px-2.5 py-1 text-[11.5px] font-bold text-[#3c382f] tabular-nums">
                {completedCount}/{profileSections.length}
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
              {profileSections.map((step) => {
                const isCurrent = activeSection === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => scrollToSection(step.id)}
                    className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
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
                    <StatusPill
                      tone={step.done ? "mint" : "neutral"}
                      dot={false}
                    >
                      {step.badge}
                    </StatusPill>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Right: Forms Stack */}
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Personal Details (z-20 so country dropdown floats above Security card but stays below sticky header z-30) */}
          <article
            id="bq-prof-sec-personal"
            className="bq-bento relative z-20 scroll-mt-[110px] overflow-visible p-6"
          >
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

          {/* Change Password */}
          <article
            id="bq-prof-sec-security"
            className="bq-bento relative z-10 scroll-mt-[110px] p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                <ShieldCheck size={18} />
              </span>
              <div>
                <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                  Security & password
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
            <div id="bq-prof-sec-two-factor">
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
