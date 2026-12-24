import type { ReactNode } from "react";
import { useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { getNavDirection } from "@/lib/nav-transition";

const DIR_CLASS = {
  forward: "page-forward",
  back: "page-back",
  push: "page-push",
  pop: "page-pop",
  fade: "page-fade",
  none: "",
} as const;

export function MobileShell({ children, hideNav = false }: { children: ReactNode; hideNav?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [dir] = useState(() => getNavDirection(pathname));

  return (
    <div className="phone-shell flex flex-col overflow-x-clip">
      <div className={`flex-1 flex flex-col ${hideNav ? "pb-2" : "pb-20"} ${DIR_CLASS[dir]}`}>
        {children}
      </div>
    </div>
  );
}
