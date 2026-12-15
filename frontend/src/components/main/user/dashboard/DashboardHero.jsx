"use client";

import {
  ArrowRight,
  CheckCheck,
  Clock,
  Gift,
  Repeat,
  Shirt,
} from "lucide-react";

export default function DashboardHero() {
  const cardsDetails = [
    { id: 1, title: "items listed", Icon: Shirt },
    { id: 2, title: "Active swaps", Icon: Repeat },
    { id: 3, title: "Completed swaps", Icon: CheckCheck },
    { id: 4, title: "Items redeemed", Icon: Gift },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cardsDetails.map(({ id, title, Icon }) => (
          <div
            key={id}
            className="p-4 bg-cream border border-[#DCD9CD] rounded-xl flex items-center justify-between gap-3 min-h-32"
          >
            <p className="text-sm font-medium text-forest capitalize">
              {title}
            </p>
            <span className="w-9 h-9 rounded-lg bg-[#E6EDD8] text-forest flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </span>
          </div>
        ))}
      </div>

      {/* Pending Approval Banner */}
      <div className="bg-mustard/60 text-forest py-4 px-4 rounded-2xl flex items-center justify-between gap-3">
        <p className="font-medium text-sm flex items-center gap-3">
          <Clock className="w-4 h-4 shrink-0" />
          <span>item is waiting for admin approval</span>
        </p>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className=" bg-white border-[#DCD9CD] shadow-xs hover:shadow-md active:translate-y-px px-5 py-3 rounded-xl">
          <h3 className="text-2xl font-semibold text-forest ">Recent activity</h3>

        </div>
        <div className="bg-white border-[#DCD9CD] shadow-xs hover:shadow-md active:translate-y-px px-5 py-3 rounded-xl">
          <h3 className="text-2xl font-semibold text-forest">Notification</h3>
        </div>
      </div>
    </div>
  );
}
