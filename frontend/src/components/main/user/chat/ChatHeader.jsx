"use client";

export default function ChatHeader({ conversation }) {
  if (!conversation) return null;
  const { user, item } = conversation;

  return (
    <header className="px-6 py-4 border-b border-[#E5E3D8] flex items-center justify-between gap-4 bg-[#FAF9F2]">
      {/* Recipient Info */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-full bg-[#165B33] text-white flex items-center justify-center font-medium text-sm shrink-0">
          {user.initials}
        </div>
        <div>
          <h2 className="font-semibold text-[#165B33] text-[15px] leading-tight">
            {user.name}
          </h2>
          <p className="text-xs text-[#6B7265] mt-0.5">{user.handle}</p>
        </div>
      </div>

      {/* Item Context Pill */}
      {item && (
        <div className="flex items-center gap-3 bg-[#F3F0E6] border border-[#E5E2D5] px-3 py-2 rounded-lg">
          <img
            src={item.image}
            alt={item.title}
            className="w-8 h-8 rounded object-cover bg-white"
          />
          <span className="text-xs font-medium text-[#2C352A] pr-1">
            {item.title}
          </span>
        </div>
      )}
    </header>
  );
}
