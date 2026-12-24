import { useMemo, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import DynamicBuilderPanel from "./DynamicBuilderPanel.jsx";
import { safetyTagToBuilder } from "./profileAdapters.js";

/**
 * Shared Creator-style DynamicBuilderPanel wrapper for ALL 4 Safety Tag dashboards
 * (Pet, Family, Luggage, Vehicle).
 * - Handles real backend cover photo upload (`POST /safety-tags/:tagType/cover`)
 * - Forwards `dirtyCount` & `onReset` so the sticky Butter-Gold Reset/Save dock works identically to Creator!
 */
export default function SafetyBuilderSection({
  tagType = "pet",
  profile = {},
  onChangeBuilderConfig,
  onProfileChange,
  uploading = false,
  saving = false,
  dirtyCount = 0,
  canSave = true,
  onSave,
  onReset,
  activeTab = "content",
  onTabChange,
}) {
  const { session } = useAuth();
  const token = session?.accessToken;
  const [coverUploading, setCoverUploading] = useState(false);

  const { builderProfile, builderConfig } = useMemo(
    () => safetyTagToBuilder(tagType, profile, profile?.builderConfig),
    [tagType, profile]
  );

  const handleApplyMedia = async (target, selection, blockId = null) => {
    let imageUrl = selection?.url || "";
    try {
      if (selection?.file && token) {
        setCoverUploading(true);
        const form = new FormData();
        form.append("photo", selection.file);
        const endpoint =
          target === "profilePhoto"
            ? `/safety-tags/${tagType}/photo`
            : `/safety-tags/${tagType}/cover`;
        const result = await apiRequest(endpoint, {
          method: "POST",
          token,
          body: form,
        });
        imageUrl =
          result?.data?.coverPhoto ||
          result?.data?.profilePhoto ||
          imageUrl;
      }
      if (!imageUrl) return;
      if (target === "gallery-block" && blockId) {
        onChangeBuilderConfig?.({
          ...builderConfig,
          blocks: builderConfig.blocks.map((block) =>
            block.id === blockId
              ? {
                  ...block,
                  data: {
                    ...(block.data || {}),
                    items: [
                      ...(Array.isArray(block.data?.items) ? block.data.items : []),
                      { title: "Gallery image", image: imageUrl, caption: "" },
                    ],
                  },
                }
              : block
          ),
        });
        notifySuccess("Gallery image added. Save changes to publish it.");
      } else if (target === "coverPhoto" || target === "profilePhoto") {
        onProfileChange?.(target, imageUrl);
        notifySuccess(
          target === "coverPhoto"
            ? "Cover image saved. Click Save changes to publish."
            : "Profile photo updated."
        );
      }
    } catch (err) {
      if (!err?.notificationShown) {
        notifyError(err?.message || "Could not upload this image.");
      }
    } finally {
      setCoverUploading(false);
    }
  };

  return (
    <DynamicBuilderPanel
      profile={builderProfile}
      config={builderConfig}
      onConfigChange={onChangeBuilderConfig}
      onProfileChange={onProfileChange}
      onApplyMedia={handleApplyMedia}
      uploading={uploading || coverUploading}
      dirtyCount={dirtyCount}
      saving={saving}
      canSave={canSave}
      onSave={onSave}
      onReset={onReset || (() => onChangeBuilderConfig?.(null))}
      activeTab={activeTab}
      onTabChange={onTabChange}
      profileType={tagType}
      addFieldHint={`Add ${tagType} details, medical info, FAQs & gallery`}
    />
  );
}
