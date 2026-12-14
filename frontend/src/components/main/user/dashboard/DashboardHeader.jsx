"use client";

import { useAuthStore } from "@/store/authStore";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DashboardHeader() {
  const { user } = useAuthStore();
  const firstName = user?.fullname.trim().split(/\s+/)[0];
  return (
    <header className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-10 p-3">
      {" "}
      <div className="min-w-0 flex flex-col justify-evenly gap-3">
        <p className="text-xs sm:text-sm font-semibold tracking-widest text-sage mb-3.5">
          MY HUB
        </p>
        <h1 className="text-5xl font-bold text-forest">
          Welcome back,
          {""}
          {firstName}
          <p className="text-xs sm:text-sm font-semibold tracking-widest text-sage m-3">
            Here's what's moving in your wardrobe.
          </p>
        </h1>
      </div>
      <div className="bg-forest/95 w-full lg:w-[380px] xl:w-[380px] min-h-36  max-w-[800px] min-h-36 flex flex-col justify-between gap-3 rounded-xl p-5 sm:p-6 shrink-0">
        <h2 className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#9eb8a5]">
          POINTS BALANCE
        </h2>
        <p className="text-5xl font-bold text-white ">420</p>
        <Link
          className="text-sm inline-flex items-center gap-1.5 font-normal text-[#9eb8a5] hover:text-white transition-colors w-fit "
          href="/user/points"
        >
          <span>Veiw history </span>
          <ArrowRight className="w-4 h-4 text-[#9eb8a5]/80" />
        </Link>
      </div>
    </header>
  );
}
