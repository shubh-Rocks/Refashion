"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChartArea,
  Coins,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Repeat,
  Settings,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { authService } from "@/services/auth.service";
import { useRouter } from "next/navigation";

const links = [
  { label: "Browse", href: "#browse" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Community", href: "#community" },
];

export default function Navbar() {
  const router = useRouter();

  const { user, isAuthenticated, logout } = useAuthStore();

  const [message, setMessage] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [open, setOpen] = useState(false);

  const [dropDownOpen, setDropDownOpen] = useState(false);
  const dropDownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropDownRef.current && !dropDownRef.current.contains(event.target))
        setDropDownOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setMessage("");

    try {
      await authService.logout();
      logout();
      router.push("/login");
      router.refresh();
    } catch {
      setMessage("Could not log out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  function getInitials(fullName) {
    if (!fullName || typeof fullName !== "string") return "";

    const parts = fullName.trim().split(/\s+/);

    if (parts.length === 0 || parts[0] === "") return "";

    const firstInitial = parts[0][0];
    const secondInitial = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (firstInitial + secondInitial).toUpperCase();
  }
  return (
    <header className="sticky top-0 z-50 border-b border-moss/40 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <div className="flex items-center gap-65">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="font-medium text-forest/80 transition hover:text-forest"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="hidden items-center gap-6 md:flex">
          {isAuthenticated ? (
            <>
              <a href="/user/cart">
                <ShoppingCart className="text-green-800" />
              </a>

              <a href="/user/messages">
                <MessageCircle className="text-green-800" />
              </a>

              <a href="/user/notifications">
                <Bell className="text-green-800" />
              </a>

              <a
                href="/user/list-items"
                className="inline-flex items-center gap-2 rounded-md bg-forest px-3 py-1.5 font-medium text-sm text-cream transition hover:bg-forest/90"
              >
                <Plus className="size-4" />
                List item
              </a>
              <div className="relative" ref={dropDownRef}>
                {user?.avatar ? (
                  <button
                    onClick={() => setDropDownOpen((prev) => !prev)}
                    type="button"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-forest text-sm font-semibold text-white transition hover:bg-forest/90"
                    aria-expanded={dropDownOpen}
                    aria-label="User menu"
                  >
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  </button>
                ) : (
                  <button
                    onClick={() => setDropDownOpen((prev) => !prev)}
                    type="button"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-forest text-sm font-semibold text-white transition hover:bg-forest/90"
                    aria-expanded={dropDownOpen}
                    aria-label="User menu"
                  >
                    {getInitials(user.fullname)}
                  </button>
                )}

                {dropDownOpen && (
                  <div className="absolute right-0 mt-3 w-56 rounded-xl border border-moss/40 bg-cream p-2 shadow-lg">
                    {/* User Info Header */}
                    <div className="border-b border-moss/30 px-3 py-2">
                      <p className="text-sm font-semibold text-forest">
                        {user?.fullname || user?.name || "User"}
                      </p>
                      {user?.email && (
                        <p className="truncate text-xs text-forest/70">
                          {user.email}
                        </p>
                      )}
                    </div>

                    {/* Links List */}
                    <div className="flex flex-col py-1">
                      <Link
                        href="/user/profile"
                        onClick={() => setDropDownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest/10"
                      >
                        <User className="size-4" />
                        My Profile
                      </Link>

                      <Link
                        href="/user/my-swaps"
                        onClick={() => setDropDownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest/10"
                      >
                        <Repeat className="size-4" />
                        My Swaps
                      </Link>
                      <Link
                        href="/user/points"
                        onClick={() => setDropDownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest/10"
                      >
                        <Coins className="size-4" />
                        Points & History
                      </Link>
                      <Link
                        href="/user/wishlist"
                        onClick={() => setDropDownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest/10"
                      >
                        <Heart className="size-4" />
                        Wishlist
                      </Link>
                      <Link
                        href="/user/settings"
                        onClick={() => setDropDownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest/10"
                      >
                        <Settings className="size-4" />
                        Settings
                      </Link>
                    </div>

                    {/* Logout Action */}
                    <div className="border-t border-moss/30 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <LogOut className="size-4" />
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <a href="/login" className="font-medium text-forest">
                Log in/Sign up
              </a>
              <a
                href="/signup"
                className="inline-flex items-center gap-2 rounded-md bg-forest px-5 py-3 font-semibold text-cream transition hover:bg-forest/90"
              >
                List item <ArrowRight className="size-4" />
              </a>
            </>
          )}
        </div>

        <button
          className="grid size-10 place-items-center rounded-md text-forest md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-moss/40 bg-cream px-6 pb-6 md:hidden">
          <nav className="flex flex-col py-2">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3 font-medium text-forest"
              >
                {l.label}
              </a>
            ))}
            <a href="/login" className="py-3 font-medium text-forest">
              Log in
            </a>
          </nav>
          <a
            href="/list"
            className="flex items-center justify-center gap-2 rounded-md bg-forest px-5 py-3 font-semibold text-cream"
          >
            List item <ArrowRight className="size-4" />
          </a>
        </div>
      )}
    </header>
  );
}
