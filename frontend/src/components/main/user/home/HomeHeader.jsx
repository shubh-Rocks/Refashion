"use client";

import Link from "next/link";
import { Coins } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useWalletData } from "@/hooks/useWalletData";

export default function DashboardHeader() {
  const { user } = useAuthStore();
  const { query } = useWalletData();
  const points = query?.data?.balance;

  const firstName = user?.fullname?.trim().split(/\s+/)[0] || "there";

  return (
    <header className="w-full border-b border-[#e6e4dd] px-4 py-8 md:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#6b7268] uppercase mb-2">
            Your Community Wardrobe
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#115035] mb-2">
            Welcome back, {firstName}.
          </h1>
          <p className="text-sm md:text-base text-[#5c645a]">
            Good finds are already in circulation. See what&apos;s waiting for
            its next story.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Points Badge */}
          <Link
            href="/wallet"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#dcdad2] rounded-xl text-sm font-bold text-[#115035] hover:bg-[#faf9f5] transition-colors shadow-xs"
          >
            <Coins size={18} className="text-[#d4a024]" />
            <span className="md:text-2xl">{points}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
