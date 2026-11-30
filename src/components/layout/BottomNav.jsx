import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function BottomNav({ nav }) {
  const location = useLocation();

  return (
    <nav
      aria-label="Navigasi mudah alih"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DEE3D8]"
    >
      <div className="flex items-center justify-around h-16 px-1.5 max-w-lg mx-auto">
        {nav.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== "/dashboard" &&
              item.path !== "/parent" &&
              item.path !== "/teacher" &&
              location.pathname.startsWith(item.path));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl min-w-[56px] min-h-[44px] transition-colors whitespace-nowrap ${
                isActive
                  ? "text-[#133E30] bg-[#EDF4F0]"
                  : "text-[#6A8077] hover:text-[#10261F]"
              }`}
            >
              <item.icon
                className={`w-[19px] h-[19px] ${
                  isActive ? "text-[#133E30]" : "text-[#7A9087]"
                }`}
              />
              <span className={`text-[10px] leading-none ${isActive ? "font-bold" : "font-medium"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}