import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { parentMobileArea } from "@/lib/parentPortalNavigation.mjs";

export default function BottomNav({ nav, parentPortal = false, onMore, menuOpen = false }) {
  const location = useLocation();
  const activeParent = parentPortal ? parentMobileArea(location.pathname) : null;
  const items = parentPortal
    ? [...nav.filter(item => ["home", "children", "rewards"].includes(item.area))
      .map(item => ({ ...item, label: item.area === "children" ? "Anak" : item.area === "rewards" ? "Ganjaran" : item.label })),
      { area: "more", icon: Menu, label: "Lagi" }]
    : nav;

  return <nav aria-label="Navigasi mudah alih"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DEE3D8] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
    <div className="mx-auto flex h-16 max-w-lg items-center justify-around gap-1 px-2">
      {items.map(item => {
        const selected = parentPortal ? activeParent === item.area
          : (location.pathname === item.path || !["/dashboard", "/parent", "/teacher"].includes(item.path) && location.pathname.startsWith(item.path + "/"));
        const style = `flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#26765A] ${selected ? "bg-[#EAF3ED] text-[#133E30]" : "text-[#4C6559] hover:text-[#10261F]"}`;
        const body = <><item.icon aria-hidden="true" className="size-[19px] shrink-0" />
          <span className={`text-[11px] leading-none ${selected ? "font-extrabold" : "font-semibold"}`}>{item.label}</span></>;
        return item.area === "more" ? (
          <button type="button" key={item.area} aria-label="Lagi: menu navigasi" aria-haspopup="dialog"
            aria-expanded={menuOpen} onClick={onMore} className={style}>{body}</button>
        ) : <Link key={item.path} to={item.path} aria-current={selected ? "page" : undefined}
              className={style}>{body}</Link>;
      })}
    </div>
  </nav>;
}
