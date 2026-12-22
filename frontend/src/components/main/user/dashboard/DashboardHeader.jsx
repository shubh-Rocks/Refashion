"use client";

import { useAuthStore } from "@/store/authStore";
import { ArrowRight, Plus, Repeat } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import PaymentPopup from "./PaymentPopup";
import { useWalletData } from "@/hooks/useWalletData";

export default function DashboardHeader() {
  const { user } = useAuthStore();
  const { query } = useWalletData();
  const points = query?.data?.balance;
  const firstName = user?.fullname?.trim().split(/\s+/)[0] || "there";

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePaymentSubmit = async (validAmount) => {
    try {
      setIsSubmitting(true);
      setIsOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-10 p-3 sm:p-4">
      {/* Left: Greeting + Action Buttons */}
      <div className="min-w-0 flex flex-col gap-3">
        <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-sage">
          MY HUB
        </p>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-forest tracking-tight break-words">
          Welcome back, {firstName}
        </h1>

        <p className="text-xs sm:text-sm font-medium tracking-wide text-sage">
          Here&apos;s what&apos;s moving in your wardrobe.
        </p>

        {/* Responsive Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mt-2">
          <Link
            href="/user/list-items"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-forest px-3.5 py-2 sm:px-4 sm:py-2.5 font-medium text-xs sm:text-sm text-cream shadow-xs hover:bg-forest/90 active:translate-y-px transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>List new item</span>
          </Link>

          <Link
            href="/user/browse"
            className="inline-flex items-center justify-center rounded-lg bg-cream hover:bg-mustard/60 px-3.5 py-2 sm:px-4 sm:py-2.5 font-medium text-xs sm:text-sm text-forest border border-[#DCD9CD] shadow-xs hover:shadow-md active:translate-y-px transition-all whitespace-nowrap"
          >
            Browse items
          </Link>

          <Link
            href="/user/swaps"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cream hover:bg-mustard/60 px-3.5 py-2 sm:px-4 sm:py-2.5 font-medium text-xs sm:text-sm text-forest border border-[#DCD9CD] shadow-xs hover:shadow-md active:translate-y-px transition-all whitespace-nowrap"
          >
            <Repeat className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>View swaps</span>
          </Link>
        </div>
      </div>

      {/* Right: Points Balance Card */}
      <div className="bg-forest/95 w-full lg:w-[380px] min-h-36 flex items-stretch justify-between gap-4 rounded-xl p-5 sm:p-6 shrink-0">
        <div className="flex flex-col justify-between gap-3 min-w-0">
          <h2 className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#9eb8a5]">
            POINTS BALANCE
          </h2>

          <p className="text-4xl sm:text-5xl font-bold text-white leading-none">
            {points}
          </p>

          <Link
            href="/user/points"
            className="text-xs sm:text-sm inline-flex items-center gap-1.5 font-normal text-[#9eb8a5] hover:text-white transition-colors w-fit"
          >
            <span>View history</span>
            <ArrowRight className="w-4 h-4 text-[#9eb8a5]/80 shrink-0" />
          </Link>
        </div>

        <div className="flex items-end shrink-0">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="bg-mustard hover:bg-mustard/90 rounded-lg px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm text-forest font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Add Points
          </button>
          <PaymentPopup
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onSubmit={handlePaymentSubmit}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </header>
  );
}
