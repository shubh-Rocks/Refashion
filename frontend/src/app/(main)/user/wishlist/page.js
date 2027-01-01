"use client";

import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import FeedItemCard from "@/components/main/user/home/FeedItemCard";
import { useGetWishlist } from "@/hooks/useWishlistData";
import { useAuthStore } from "@/store/authStore";

export default function WishlistPage() {
  const { data, isLoading, isError, error } = useGetWishlist();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const entries = data?.wishlist ?? [];
  const items = entries.map((entry) => ({
    ...entry.item,
    isWishlisted: true,
  }));

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-4 py-8 text-[#1d3b2b] sm:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <Link
          href="/user/home"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6560] hover:text-[#14532d]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to browsing
        </Link>

        <header className="flex items-center gap-3 border-b border-[#e6e4dd] pb-5">
          <Heart className="h-6 w-6 text-[#14532d]" />
          <div>
            <h1 className="text-2xl font-bold text-[#14532d]">Wishlist</h1>
            <p className="mt-1 text-sm text-[#6b7268]">
              Items you saved for later.
            </p>
          </div>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="mb-3 aspect-[4/4.6] rounded-xl bg-[#e9e6dc]" />
                <div className="mb-2 h-4 w-3/4 rounded bg-[#e9e6dc]" />
                <div className="h-3 w-1/2 rounded bg-[#e9e6dc]" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-[#e6e4dd] bg-white p-8 text-center">
            <p className="text-sm font-medium text-red-700">
              {error?.response?.data?.message || "Could not load your wishlist."}
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d8d9d1] bg-white px-6 py-14 text-center">
            <Heart className="mx-auto h-8 w-8 text-[#8a958b]" />
            <h2 className="mt-3 font-semibold text-[#14532d]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-sm text-[#6b7268]">
              Save an item from the feed or its detail page to find it here.
            </p>
            <Link
              href="/user/home"
              className="mt-5 inline-flex rounded-lg bg-[#14532d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f3f22]"
            >
              Browse items
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <FeedItemCard
                key={item.id}
                item={item}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
