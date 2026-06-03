"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  BookOpen,
  CalendarDays,
  Heart,
  Map as MapIcon,
  Settings,
} from "lucide-react";

export type NavKey = "map" | "memories" | "favorites" | "anniversaries" | "capsule" | "settings";

const navItems = [
  { key: "map", label: "地图", icon: MapIcon, href: "/map" },
  { key: "memories", label: "回忆", icon: BookOpen, href: "/memories" },
  { key: "favorites", label: "收藏", icon: Heart, href: "/favorites" },
  { key: "anniversaries", label: "纪念日", icon: CalendarDays, href: "/anniversaries" },
  { key: "capsule", label: "时光盒", icon: Archive, href: "/time-capsule" },
  { key: "settings", label: "设置", icon: Settings, href: "/settings" },
] satisfies Array<{
  key: NavKey;
  label: string;
  icon: typeof MapIcon;
  href: string;
}>;

export default function GlobalNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/map") return pathname === "/map";
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 sm:bottom-8">
      <div className="flex items-center gap-1.5 rounded-[14px] border border-[#D8DDD8]/78 bg-[#FAFBF7]/88 px-3 py-2.5 shadow-[0_12px_42px_rgba(90,102,112,0.12)] backdrop-blur-xl">
        {/* Decorative pixel heart */}
        <div className="mr-1 hidden h-8 w-8 items-center justify-center sm:flex">
          <svg className="h-5 w-5 pixelated" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 2h2v2H2zm6 0h2v2H8zM1 4h1v1H1zm3 0h4v1H4zm6 0h1v1h-1zM0 5h1v1H0zm4 0h4v1H4zm7 0h1v1h-1zM1 6h1v1H1zm3 0h4v1H4zm6 0h1v1h-1zM2 7h1v1H2zm5 0h1v1H7zM3 8h1v1H3zm3 0h1v1H6zM4 9h2v1H4z" fill="#F5DCE0" />
            <path d="M3 3h1v1H3zm4 0h1v1H7zM2 4h1v1H2zm6 0h1v1H8zM1 5h1v1H1zm8 0h1v1h-1zM1 6h1v1H1zm8 0h1v1h-1zM2 7h1v1H2zm6 0h1v1H8zM3 8h1v1H3zm4 0h1v1H7zM4 9h1v1H4zm2 0h1v1H6z" fill="#E8B8C2" />
          </svg>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`group relative flex flex-col items-center gap-1 rounded-[10px] px-3.5 py-2 text-[11px] font-semibold transition-all duration-200 sm:px-4 ${
                active
                  ? "bg-[#F5DCE0]/68 text-[#D86F82] shadow-[0_4px_12px_rgba(216,111,130,0.15)]"
                  : "text-[#5A6670]/62 hover:bg-[#F5DCE0]/32 hover:text-[#5A6670]"
              }`}
            >
              <Icon className={`h-4.5 w-4.5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`} />
              <span>{item.label}</span>
              
              {/* Active indicator dot */}
              {active && (
                <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#D86F82]" />
              )}
            </Link>
          );
        })}

        {/* Decorative pixel element */}
        <div className="ml-1 hidden h-8 w-8 items-center justify-center sm:flex">
          <svg className="h-4 w-4 pixelated" viewBox="0 0 8 8" aria-hidden="true">
            <path d="M3 0h2v1H3zM1 1h1v1H1zm4 0h1v1H5zM0 2h1v1H0zm6 0h1v1H6zM0 4h1v1H0zm6 0h1v1H6zM1 5h1v1H1zm4 0h1v1H5zM3 6h2v1H3z" fill="#D6E8F0" />
            <path d="M2 2h4v1H2zM1 3h6v1H1z" fill="#A8C8DC" />
          </svg>
        </div>
      </div>
    </nav>
  );
}
