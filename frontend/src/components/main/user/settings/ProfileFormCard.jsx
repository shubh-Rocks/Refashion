"use client";

import { useSettings } from "@/hooks/useSettingsData";
import { useAuthStore } from "@/store/authStore";
import { profileUpdateSchema } from "@/validations/settings.validation";
import { useState, useRef, useEffect } from "react";
import { uploadToImageKit } from "@/services/imageKit.service";

export default function ProfileFormCard() {
  const { user } = useAuthStore();
  const fileInputRef = useRef(null);
  const { updateUserDetails, isUpdatingDetails } = useSettings();

  const [formData, setFormData] = useState({
    fullname: "",
    bio: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        fullname: user.fullname ?? "",
        bio: user.bio ?? "",
        phone: user.phone ?? "",
      });
    }
  }, [user]);

  function getInitials(fullName) {
    if (!fullName || typeof fullName !== "string") return "";

    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 0 || parts[0] === "") return "";

    const firstInitial = parts[0][0];
    const secondInitial = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (firstInitial + secondInitial).toUpperCase();
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, avatar: "Choose an image file" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, avatar: "Image must be 5MB or smaller" }));
      return;
    }
    setIsUploadingAvatar(true);
    setErrors((prev) => ({ ...prev, avatar: undefined }));
    try {
      const uploaded = await uploadToImageKit(file, "/avatars");
      if (!uploaded?.url) throw new Error("ImageKit did not return an image URL");
      await updateUserDetails({ avatar: uploaded.url });
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        avatar:
          error?.response?.data?.message ||
          error?.response?.data?.errors?.[0]?.message ||
          error.message ||
          "Avatar upload failed",
      }));
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    if (!updateUserDetails) return;

    const currentFullname = (user?.fullname ?? "").trim();
    const currentBio = (user?.bio ?? "").trim();
    const currentPhone = (user?.phone ?? "").trim();

    const candidate = {};
    const nextFullname = (formData.fullname ?? "").trim();
    const nextBio = (formData.bio ?? "").trim();
    const nextPhone = (formData.phone ?? "").trim();

    if (nextFullname !== currentFullname) candidate.fullname = nextFullname;
    if (nextBio !== currentBio) candidate.bio = nextBio;
    if (nextPhone !== currentPhone) candidate.phone = nextPhone;

    if (Object.keys(candidate).length === 0) {
      setErrors({ form: "Update at least one field before saving" });
      return;
    }

    const parsed = profileUpdateSchema.safeParse(candidate);
    if (!parsed.success) {
      const flat = parsed.error.flatten();
      setErrors({
        fullname: flat.fieldErrors.fullname?.[0],
        bio: flat.fieldErrors.bio?.[0],
        phone: flat.fieldErrors.phone?.[0],
        form: flat.formErrors[0],
      });
      return;
    }

    updateUserDetails(parsed.data);
  };

  return (
    <section className="bg-white border border-[#e6e4dd] rounded-xl p-6 md:p-8 shadow-xs">
      <h2 className="text-xl font-bold text-[#115035] mb-6">Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Avatar Row */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-[#115035] text-white flex items-center justify-center text-xl font-bold shrink-0 overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile avatar" className="w-full h-full object-cover" />
            ) : getInitials(user?.fullname) || "U"}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 text-sm font-medium text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg hover:bg-[#faf9f5] transition-colors shadow-xs"
          >
            {isUploadingAvatar ? "Uploading..." : "Change avatar"}
          </button>
        </div>
        {errors.avatar && <p className="-mt-4 text-xs text-red-600">{errors.avatar}</p>}

        {/* Name */}
        <div>
          <label
            htmlFor="fullname"
            className="block text-sm font-semibold text-[#1f2922] mb-1.5"
          >
            Name
          </label>
          <input
            id="fullname"
            name="fullname"
            type="text"
            value={formData.fullname}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
          />
          {errors.fullname && (
            <p className="mt-1 text-xs text-red-600">{errors.fullname}</p>
          )}
        </div>

        {/* Bio */}
        <div>
          <label
            htmlFor="bio"
            className="block text-sm font-semibold text-[#1f2922] mb-1.5"
          >
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            value={formData.bio}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
          />
          {errors.bio && (
            <p className="mt-1 text-xs text-red-600">{errors.bio}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-semibold text-[#1f2922] mb-1.5"
          >
            Phone (optional)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
          )}
        </div>

        {errors.form && <p className="text-xs text-red-600">{errors.form}</p>}

        <div className="pt-2">
          <button
            type="submit"
            disabled={isUpdatingDetails}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#115035] rounded-lg hover:bg-[#0d402a] disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
          >
            {isUpdatingDetails ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </section>
  );
}
