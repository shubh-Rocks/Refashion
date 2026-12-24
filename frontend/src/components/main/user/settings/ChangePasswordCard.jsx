"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useSettings } from "@/hooks/useSettingsData";
import { changePasswordSchema } from "@/validations/settings.validation";

export default function ChangePasswordCard() {
  const { changePassword, isChangingPassword } = useSettings();
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
    setStatusMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    setStatusMessage("");
    if (!changePassword) return;

    const parsed = changePasswordSchema.safeParse(passwords);
    if (!parsed.success) {
      console.log(parsed.error.flatten().fieldErrors);
      const flat = parsed.error.flatten();
      setErrors({
        currentPassword: flat.fieldErrors.currentPassword?.[0],
        newPassword: flat.fieldErrors.newPassword?.[0],
        form: flat.formErrors[0],
      });
      return;
    }

    changePassword(parsed.data, {
      onSuccess: () => {
        setPasswords({ currentPassword: "", newPassword: "" });
        setShowCurrent(false);
        setShowNew(false);
        setStatusMessage("Password updated.");
      },
      onError: (err) => {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Could not update password.";
        setErrors({ form: message });
      },
    });
  };

  return (
    <section className="bg-white border border-[#e6e4dd] rounded-xl p-6 md:p-8 shadow-xs">
      <h2 className="text-xl font-bold text-[#115035] mb-6">Change password</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="currentPassword"
            className="block text-sm font-semibold text-[#1f2922] mb-1.5"
          >
            Current password
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              name="currentPassword"
              type={showCurrent ? "text" : "password"}
              value={passwords.currentPassword}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 pr-10 text-sm text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
            />
            {passwords.currentPassword && (
              <button
                type="button"
                aria-label={showCurrent ? "Hide password" : "Show password"}
                onClick={() => setShowCurrent((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7268] hover:text-[#1f2922]"
              >
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            )}
          </div>
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.currentPassword}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="block text-sm font-semibold text-[#1f2922] mb-1.5"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              name="newPassword"
              type={showNew ? "text" : "password"}
              value={passwords.newPassword}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 pr-10 text-sm text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
            />
            {passwords.newPassword && (
              <button
                type="button"
                aria-label={showNew ? "Hide password" : "Show password"}
                onClick={() => setShowNew((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7268] hover:text-[#1f2922]"
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            )}
          </div>
          {errors.newPassword && (
            <p className="mt-1 text-xs text-red-600">{errors.newPassword}</p>
          )}
        </div>

        {errors.form && <p className="text-xs text-red-600">{errors.form}</p>}
        {statusMessage && (
          <p className="text-xs text-[#115035] font-medium">{statusMessage}</p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isChangingPassword}
            className="px-4 py-2.5 text-sm font-medium text-[#1f2922] bg-white border border-[#dcdad2] rounded-lg hover:bg-[#faf9f5] disabled:opacity-60 transition-colors shadow-xs cursor-pointer"
          >
            {isChangingPassword ? "Updating..." : "Update password"}
          </button>
        </div>
      </form>
    </section>
  );
}
