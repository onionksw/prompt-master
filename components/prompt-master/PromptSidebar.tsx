"use client";

import { Plus, Clock, Sparkles, ChevronRight, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HistoryItem } from "@/hooks/useHistory";

interface PromptSidebarProps {
  history: (HistoryItem & { timeLabel: string })[];
  activeId: string | null;
  onNew: () => void;
  onSelect: (item: HistoryItem) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

export function PromptSidebar({ history, activeId, onNew, onSelect, onRemove, onClose }: PromptSidebarProps) {
  return (
    <aside className="w-64 border-r border-[#E4E4E7] bg-white flex flex-col h-full shrink-0">
      {/* Branding */}
      <div className="p-4 border-b border-[#E4E4E7]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#1A1A1A] rounded flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-[#1A1A1A] tracking-tight">Prompt Master</span>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            className={cn(
              "lg:hidden p-1 rounded-lg text-[#71717A]",
              "hover:bg-[#F4F4F5] hover:text-[#1A1A1A] transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
            )}
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={onNew}
          className={cn(
            "w-full flex items-center justify-center gap-2",
            "px-3 py-2 rounded-lg border border-[#E4E4E7]",
            "text-sm font-medium text-[#1A1A1A]",
            "hover:bg-[#F4F4F5] transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
          )}
        >
          <Plus className="w-3.5 h-3.5" />
          새 프롬프트
        </button>
      </div>

      {/* History */}
      <div className="flex-1 overflow-auto p-3">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 pb-8">
            <Clock className="w-5 h-5 text-[#D4D4D8]" />
            <p className="text-[11px] text-[#A1A1AA] text-center leading-relaxed">
              아직 분석 기록이 없습니다.<br />프롬프트를 입력해보세요.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5 px-2 mb-2">
              <Clock className="w-3 h-3 text-[#71717A]" />
              <span className="text-[11px] font-medium text-[#71717A] uppercase tracking-widest">히스토리</span>
            </div>
            <div className="space-y-0.5">
              {history.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "group relative rounded-lg transition-colors",
                    activeId === item.id ? "bg-[#F4F4F5]" : "hover:bg-[#F9F9F9]"
                  )}
                >
                  <button
                    onClick={() => { onSelect(item); onClose(); }}
                    className="w-full text-left px-3 py-2.5 pr-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1 rounded-lg"
                  >
                    <div className="flex items-start gap-1">
                      <p className="text-[13px] text-[#1A1A1A] truncate leading-snug flex-1">{item.prompt}</p>
                      {activeId === item.id && (
                        <ChevronRight className="w-3 h-3 text-[#71717A] mt-0.5 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] mt-0.5">{item.timeLabel}</p>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
                    className={cn(
                      "absolute right-2 top-1/2 -translate-y-1/2",
                      "p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity",
                      "text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#FEF2F2]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
                    )}
                    aria-label="삭제"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="p-4 border-t border-[#E4E4E7]">
        <p className="text-[11px] text-[#A1A1AA] text-center">Prompt Master v1.0</p>
      </div>
    </aside>
  );
}
