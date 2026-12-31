"use client";

import { useRecentActivity } from "@/hooks/useRecentActivity";
import {
  Activity,
  Flag,
  MessageCircle,
  PackagePlus,
  ShoppingBag,
  UserRoundPen,
} from "lucide-react";

const activityDisplay = {
  ITEM_LISTED: {
    label: "Listed an item",
    Icon: PackagePlus,
  },
  CART_ITEM_ADDED: {
    label: "Added an item to cart",
    Icon: ShoppingBag,
  },
  REPORT_SUBMITTED: {
    label: "Submitted a product report",
    Icon: Flag,
  },
  PROFILE_UPDATED: {
    label: "Updated profile details",
    Icon: UserRoundPen,
  },
  MESSAGE_SENT: {
    label: "Sent a chat message",
    Icon: MessageCircle,
  },
};

function formatActivityDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function RecentActivity() {
  const { data, isLoading, isError } = useRecentActivity();
  const activities = data?.activities ?? [];

  return (
    <section className="rounded-xl border border-[#DCD9CD] bg-white px-5 py-4 shadow-xs">
      <h3 className="text-2xl font-semibold text-forest">Recent activity</h3>

      {isLoading ? (
        <div className="mt-4 space-y-3" aria-label="Loading recent activity">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-12 animate-pulse rounded-lg bg-cream" />
          ))}
        </div>
      ) : isError ? (
        <p className="mt-4 text-sm text-sage">Could not load recent activity.</p>
      ) : activities.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-cream p-3 text-sm text-sage">
          <Activity className="h-4 w-4 shrink-0" />
          <p>Your activity will appear here as you use the app.</p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-[#E9E6DC]">
          {activities.map((entry) => {
            const display = activityDisplay[entry.type] ?? {
              label: "Activity",
              Icon: Activity,
            };
            const Icon = display.Icon;

            return (
              <li key={entry.id} className="flex items-center gap-3 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6EDD8] text-forest">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-forest">
                    {display.label}
                  </p>
                  {entry.metadata?.title && (
                    <p className="truncate text-xs text-sage">
                      {entry.metadata.title}
                    </p>
                  )}
                </div>
                <time
                  dateTime={entry.createdAt}
                  className="shrink-0 text-right text-xs text-sage"
                >
                  {formatActivityDate(entry.createdAt)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
