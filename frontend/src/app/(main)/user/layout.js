"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Navbar from "@/components/landing/Navbar";

export default function UserLayout({ children }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (user?.role !== "USER") {
      router.replace("/");
    }
  }, [user, isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFBFA]">
        <p className="text-sm font-medium text-gray-500 animate-pulse">
          Loading...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "USER") {
    return null;
  }

  return (
    <div>
      <Navbar />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <main className="flex-1 overflow-y-auto bg-cream">
          {children}
          <ReactQueryDevtools />
        </main>
      </div>
    </div>
  );
}
