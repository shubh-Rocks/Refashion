"use client";
import { userService } from "@/services/user.service";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "./useDebounceApi";

export const useFeedInfiniteScroll = (filters = {}) => {
  const normalized = {
    limit: filters.limit || 8,
    search: filters.searchQuery?.trim() || "",
    category:
      filters.category && filters.category !== "all" ? filters.category : "",
    condition:
      filters.condition && filters.condition !== "all" ? filters.condition : "",
  };

  const debouncedSearch = useDebounce(normalized.search, 500);

  return useInfiniteQuery({
    queryKey: ["feedItems", { ...normalized, search: debouncedSearch }],
    initialPageParam: null,
    queryFn: async ({ pageParam, queryKey }) => {
      const [, current] = queryKey;
      return userService.getItems({
        cursor: pageParam,
        limit: current.limit,
        search: debouncedSearch,
        category: current.category,
        condition: current.condition,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? lastPage.nextCursor : undefined,
    staleTime: 30 * 1000,
  });
};
