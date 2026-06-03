"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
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
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#FAFBF7]/95 backdrop-blur-xl border-t border-[#D8DDD8]/60 shadow-[0_-4px_20px_rgba(90,102,112,0.08)]">
      {/* Safe area padding for devices with home indicator */}
      <div className="pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around px-2 py-2 sm:px-4 sm:py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.key}
                href={item.href}
                className="group relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 min-w-[44px] min-h-[44px] sm:px-4 sm:py-2.5 transition-all duration-200 active:scale-95"
              >
                {/* Active background with animation */}
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-xl bg-[#F5DCE0]/60"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                
                <div className="relative z-10">
                  <Icon 
                    className={`h-5 w-5 sm:h-6 sm:w-6 transition-colors duration-200 ${
                      active ? "text-[#D86F82]" : "text-[#5A6670]/60 group-hover:text-[#5A6670]"
                    }`} 
                  />
                </div>
                
                <span className={`relative z-10 text-[10px] sm:text-xs font-semibold transition-colors duration-200 ${
                  active ? "text-[#D86F82]" : "text-[#5A6670]/60 group-hover:text-[#5A6670]"
                }`}>
                  {item.label}
                </span>
                
                {/* Active indicator dot */}
                {active && (
                  <motion.span 
                    className="absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#D86F82]"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
