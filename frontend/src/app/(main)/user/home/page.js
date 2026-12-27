"use client";

import HomeFeedFilter from "@/components/main/user/home/HomeFeedFilter";
import DashboardHeader from "@/components/main/user/home/HomeHeader";
import ScrollFeedSection from "@/components/main/user/home/ScrollFeedSection";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";

export default function ProfilePage() {
  const { user } = useAuthStore();
  const currentUserId = user?.id;
  const [category, setCategory] = useState("all");
  const [condition, setCondition] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  return (
    <main className="min-h-screen bg-cream p-3">
      <DashboardHeader />
      <HomeFeedFilter
        activeCategory={category}
        onCategoryChange={setCategory}
        activeCondition={condition}
        onConditionChange={setCondition}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <ScrollFeedSection
        filters={{ category, condition, searchQuery, limit: 8 }}
        currentUserId={currentUserId}
      />
    </main>
  );
}
