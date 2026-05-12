"use client";

import { Sparkles, RotateCcw, Settings, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { TopProgressBar } from "./TopProgressBar";

interface WorkspaceTopBarProps {
  isAnalyzed: boolean;
  isLoading: boolean;
  onReset: () => void;
  onMenuToggle: () => void;
}

export function WorkspaceTopBar({ isAnalyzed, isLoading, onReset, onMenuToggle }: WorkspaceTopBarProps) {
  return (
    <header className="relative shrink-0 h-12 border-b border-[#E4E4E7] bg-white flex items-center justify-between px-4 sm:px-6">
      <TopProgressBar loading={isLoading} />

      <div className="flex items-center gap-2">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuToggle}
          className={cn(
            "lg:hidden p-1.5 rounded-lg text-[#71717A]",
            "hover:bg-[#F4F4F5] hover:text-[#1A1A1A] transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
          )}
          aria-label="메뉴"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="w-5 h-5 bg-[#1A1A1A] rounded flex items-center justify-center">
          <Sparkles className="w-3 h-3 text-white" />
        </div>
        <span className="text-[13px] font-semibold text-[#1A1A1A] tracking-tight">
          Prompt Master
        </span>
      </div>

      <div className="flex items-center gap-1">
        {isAnalyzed && (
          <button
            onClick={onReset}
            className={cn(
              "flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg",
              "text-xs font-medium text-[#71717A]",
              "hover:bg-[#F4F4F5] hover:text-[#1A1A1A] transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
            )}
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">새 프롬프트</span>
          </button>
        )}
        <button
          className={cn(
            "p-1.5 rounded-lg text-[#71717A]",
            "hover:bg-[#F4F4F5] hover:text-[#1A1A1A] transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
          )}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
