"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function TopProgressBar({ loading }: { loading: boolean }) {
  const [width, setWidth] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    let t4: ReturnType<typeof setTimeout>;

    if (loading) {
      setMounted(true);
      setWidth(0);
      t1 = setTimeout(() => setWidth(35), 50);
      t2 = setTimeout(() => setWidth(65), 800);
      t3 = setTimeout(() => setWidth(85), 2500);
    } else if (mounted) {
      setWidth(100);
      t4 = setTimeout(() => {
        setMounted(false);
        setWidth(0);
      }, 500);
    }

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  if (!mounted) return null;

  return (
    <div className="absolute top-0 left-0 right-0 h-[2px] bg-transparent z-50 overflow-hidden">
      <div
        className={cn("h-full bg-[#1A1A1A]")}
        style={{
          width: `${width}%`,
          transition: width === 0
            ? "none"
            : width === 100
            ? "width 200ms ease-out"
            : "width 1200ms cubic-bezier(0.1, 0.4, 0.2, 1)",
        }}
      />
    </div>
  );
}
