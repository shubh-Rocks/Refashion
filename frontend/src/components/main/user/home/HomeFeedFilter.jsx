"use client";

import { Search } from "lucide-react";

const CATEGORIES = [
  { id: "all", label: "All pieces" },
  { id: "accessories", label: "Accessories" },
];

const CONDITION = [
  { id: "new with tags", label: "New with tags" },
  { id: "like new", label: "Like new" },
];

export default function HomeFeedFilter({
  activeCategory = "all",
  activeCondition = "all",
  onCategoryChange,
  onConditionChange,
  searchQuery = "",
  onSearchChange,
}) {
  return (
    <section className="w-full bg-[#fcfbf7] px-4 py-8 md:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto">
        {/* Top Row: Eyebrow + Heading + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#5c7566] uppercase mb-1.5">
              THE COMMUNITY COLLECTION
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#115035]">
              All pieces
            </h2>
          </div>

          <div className="relative w-full md:w-[340px]">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b7268]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search the wardrobe"
              aria-label="Search the wardrobe"
              className="w-full pl-10 pr-4 py-2.5 text-sm text-[#1f2922] placeholder:text-[#6b7268] bg-white border border-[#dcdad2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#115035]/20 focus:border-[#115035]"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange?.(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                  isActive
                    ? "bg-[#115035] text-white"
                    : "bg-[#f6f4ec] text-[#115035] border border-[#e2dfd5] hover:bg-[#ece9de]"
                }`}
              >
                {category.label}
              </button>
            );
          })}

          {/* Condition Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {CONDITION.map((condition) => {
              const isActive = activeCondition === condition.id;
              return (
                <button
                  key={condition.id}
                  type="button"
                  onClick={() => onConditionChange?.(condition.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#115035] text-white"
                      : "bg-[#f6f4ec] text-[#115035] border border-[#e2dfd5] hover:bg-[#ece9de]"
                  }`}
                >
                  {condition.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
