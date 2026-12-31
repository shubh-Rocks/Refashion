"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    let active = true;

    const completeGoogleLogin = async () => {
      setLoading(true);
      try {
        const res = await authService.getme();
        if (!active) return;

        const user =
          res?.data?.user ??
          res?.data?.data?.user ??
          res?.data?.data ??
          res?.data;

        if (!user) {
          router.replace("/login?error=session_failed");
          return;
        }

        setUser(user);

        const destination =
          user.role?.toUpperCase() === "ADMIN"
            ? "/admin/dashboard"
            : "/user/home";

        // Start the protected page with a fresh auth check after OAuth.
        window.location.replace(destination);
      } catch (err) {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          router.replace("/login?error=unauthorized");
        } else {
          router.replace("/login?error=network");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    completeGoogleLogin();

    return () => {
      active = false;
    };
  }, [router, setUser, setLoading]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffef7] text-[#14603c]">
      <p className="text-base font-medium">Completing Google sign-in...</p>
    </div>
  );
}
