"use client";

export default function MessageBubble({ message }) {
  const isMe = message.sender === "me";

  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
          isMe
            ? "bg-[#165B33] text-white rounded-2xl rounded-br-sm"
            : "bg-white text-[#1F291E] border border-[#E5E3D8] rounded-2xl rounded-bl-sm"
        }`}
      >
        {message.text}
      </div>
    </div>
  );
}
