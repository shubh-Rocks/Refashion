"use client";

export default function ConversationItem({ conversation, isActive, onSelect }) {
  const { user, lastMessage, timestamp, unreadCount } = conversation;

  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-3.5 px-5 py-4 text-left border-b border-[#E5E3D8] transition-colors ${
        isActive ? "bg-[#E6EDD8]" : "bg-transparent hover:bg-[#F3F1E7]"
      }`}
    >
      {/* Avatar */}
      <div className="w-11 h-11 rounded-full bg-[#165B33] text-white flex items-center justify-center font-medium text-sm shrink-0">
        {user.initials}
      </div>

      {/* Text Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[#165B33] text-[15px] truncate">
            {user.name}
          </span>
          <span className="text-xs text-[#6B7265] shrink-0">{timestamp}</span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-sm text-[#4A5244] truncate">{lastMessage}</p>
          {unreadCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-[#D99B26] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
