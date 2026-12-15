"use client";

import DashboardHeader from "./DashboardHeader";
import DashboardHero from "./DashboardHero";

export default function DashboardLayout() {
  return (
    <div className="w-full max-w-7xl mx-auto py-4 sm:py-6 px-4 sm:px-6 lg:px-10 flex flex-col gap-6 sm:gap-8 bg-cream min-h-dvh">
      <DashboardHeader />
      <DashboardHero />
    </div>
  );
}
