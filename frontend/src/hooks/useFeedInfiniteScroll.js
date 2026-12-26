import { userService } from "@/services/user.service";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useFeedInfiniteScroll = (filters = {}) => {
  const normalized = {
    limit: filters.limit || 8,
    search: filters.searchQuery?.trim() || "",
    category:
      filters.category && filters.category !== "all" ? filters.category : "",
    condition:
      filters.condition && filters.condition !== "all" ? filters.condition : "",
  };

  return useInfiniteQuery({
    queryKey: ["feedItems", normalized],
    initialPageParam: null,
    queryFn: async ({ pageParam, queryKey }) => {
      const [, current] = queryKey;
      return userService.getItems({
        cursor: pageParam,
        limit: current.limit,
        category: current.category,
        condition: current.condition,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? lastPage.nextCursor : undefined,
    staleTime: 30 * 1000,
  });
};
