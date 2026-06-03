"use client";

import { usePathname } from "next/navigation";
import GlobalNav from "./GlobalNav";

export default function NavWrapper() {
  const pathname = usePathname();
  
  // Don't show nav on entry/login page
  if (pathname === "/") return null;
  
  return <GlobalNav />;
}
