"use client";

import { useEffect, useRef } from "react";
import { useFeedInfiniteScroll } from "@/hooks/useFeedInfiniteScroll";
import FeedItemCard from "./FeedItemCard";

function CardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/4.6] w-full rounded-xl bg-[#e9e6dc] mb-3" />
      <div className="h-4 w-3/4 bg-[#e9e6dc] rounded mb-1.5" />
      <div className="h-3 w-1/2 bg-[#e9e6dc] rounded" />
    </div>
  );
}

export default function ScrollFeedSection({ filters, currentUserId }) {
  const sentinelRef = useRef(null);
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeedInfiniteScroll(filters);

  const items = data?.pages.flatMap((page) => page?.items ?? []) ?? [];

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <CardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-[#e6e4dd] bg-white p-8 text-center">
        <p className="text-sm font-semibold text-[#115035]">
          {error?.message || "Failed to load feed items."}
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#e6e4dd] bg-white p-10 text-center">
        <p className="text-base font-bold text-[#115035] mb-1">
          No items found
        </p>
        <p className="text-sm text-[#6b7268]">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <section className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <FeedItemCard
            key={item.id}
            item={item}
            currentUserId={currentUserId}
          />
        ))}
      </div>

      {isFetchingNextPage && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-10" />

      {!hasNextPage && (
        <p className="text-center text-xs font-medium text-[#6b7268] py-4">
          No more items to show.
        </p>
      )}
    </section>
  );
}
