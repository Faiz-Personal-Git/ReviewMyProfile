import { useNotificationMessage } from '../../common/notifications.js';

import { useEffect, useState } from "react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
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

  const [profileMessage, setProfileMessage] = useNotificationMessage('success');
  const [profileError, setProfileError] = useNotificationMessage('error');
  const [photoMessage, setPhotoMessage] = useNotificationMessage('success');
  const [photoError, setPhotoError] = useNotificationMessage('error');
  const [passwordMessage, setPasswordMessage] = useNotificationMessage('success');
  const [passwordError, setPasswordError] = useNotificationMessage('error');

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
        if (!cancelled) {
          setProfileError(
            error.message || "Could not load your profile."
          );
        }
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
    setProfileError("");
    setProfileMessage("");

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
      setProfileMessage("Your profile details have been saved.");
    } catch (error) {
      setProfileError(
        error.message || "Could not save your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function applyPhoto(selection) {
    setUploadingPhoto(true);
    setPhotoError("");
    setPhotoMessage("");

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
        setPhotoMessage(
          "Your compressed profile photo has been uploaded."
        );
      } else {
        const result = await apiRequest("/users/profile", {
          method: "PATCH",
          token: session?.accessToken,
          body: {
            profilePhoto: selection.url,
          },
        });

        syncSession(result.data);
        setPhotoMessage("Your profile photo has been updated.");
      }
    } catch (error) {
      setPhotoError(
        error.message || "Could not upload your profile photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        "Your new password must be at least 8 characters."
      );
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

      setPasswordMessage(
        result.message || "Your password has been changed."
      );
    } catch (error) {
      setPasswordError(
        error.message || "Could not change your password."
      );
    } finally {
      setChangingPassword(false);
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

        {photoMessage && (
          <p className="gr-profile-message" role="status">
            {photoMessage}
          </p>
        )}

        {photoError && (
          <p className="gr-profile-error" role="alert">
            {photoError}
          </p>
        )}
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
            {profileMessage && (
              <p className="gr-profile-message" role="status">
                {profileMessage}
              </p>
            )}

            {profileError && (
              <p className="gr-profile-error" role="alert">
                {profileError}
              </p>
            )}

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
            {passwordMessage && (
              <p className="gr-profile-message" role="status">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="gr-profile-error" role="alert">
                {passwordError}
              </p>
            )}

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
    </div>
  );
}
