"use client";

import { useState } from "react";
import { Copy, Check, ArrowRight, TrendingUp, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnalysisResult } from "@/app/api/analyze/route";

function CopyButton({ text, light = false }: { text: string; light?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        "flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        copied
          ? "bg-[#1A1A1A] text-white focus-visible:ring-white"
          : light
          ? "text-white/60 hover:bg-white/10 hover:text-white focus-visible:ring-white"
          : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#1A1A1A] focus-visible:ring-[#1A1A1A]"
      )}
    >
      {copied ? <><Check className="w-3 h-3" />복사됨</> : <><Copy className="w-3 h-3" /><span className="hidden sm:inline">복사</span></>}
    </button>
  );
}

function ScoreBadge({ score, variant }: { score: number; variant: "before" | "after" }) {
  return (
    <div className={cn(
      "flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums",
      variant === "before" ? "bg-[#FEF2F2] text-[#EF4444]" : "bg-[#F0FDF4] text-[#22C55E]"
    )}>
      <TrendingUp className="w-2.5 h-2.5" />
      {score}점
    </div>
  );
}

export function ComparisonView({ original, result }: { original: string; result: AnalysisResult }) {
  const { optimizedPrompt, insights, improvements, scores } = result;

  return (
    <div className="flex-1 overflow-auto px-3 py-4 sm:px-6 sm:py-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-3 sm:gap-4">

        {/* Score + tags bar */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-4 sm:py-3 bg-[#F9F9F9] border border-[#E4E4E7] rounded-lg">
          <div className="flex items-center gap-2 text-xs shrink-0">
            <span className="font-medium text-[#1A1A1A]">품질 점수</span>
            <ScoreBadge score={scores.before} variant="before" />
            <ArrowRight className="w-3 h-3 text-[#71717A]" />
            <ScoreBadge score={scores.after} variant="after" />
          </div>
          {improvements.length > 0 && (
            <>
              <div className="h-3 w-px bg-[#E4E4E7] hidden sm:block shrink-0" />
              <div className="flex items-center gap-1.5 flex-wrap">
                {improvements.map((tag, i) => (
                  <span key={i} className="text-[11px] text-[#71717A] bg-white border border-[#E4E4E7] px-2 py-0.5 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Comparison panels */}
        <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
          {/* Original */}
          <div className="flex-1 flex flex-col border border-[#E4E4E7] rounded-lg overflow-hidden bg-white min-w-0">
            <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 border-b border-[#E4E4E7] bg-[#FAFAFA]">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                <span className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">Original</span>
              </div>
              <CopyButton text={original} />
            </div>
            <div className="p-3 sm:p-4 flex-1">
              <p className="text-sm text-[#1A1A1A] leading-relaxed whitespace-pre-wrap break-words">{original}</p>
            </div>
          </div>

          {/* Arrow — desktop only */}
          <div className="hidden md:flex items-center justify-center shrink-0">
            <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center">
              <ArrowRight className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Optimized */}
          <div className="flex-1 flex flex-col border border-[#1A1A1A] rounded-lg overflow-hidden bg-white shadow-sm min-w-0">
            <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 bg-[#1A1A1A]">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span className="text-xs font-semibold text-white uppercase tracking-wider">Optimized</span>
              </div>
              <CopyButton text={optimizedPrompt} light />
            </div>
            <div className="p-3 sm:p-4 flex-1">
              <p className="text-sm text-[#1A1A1A] leading-relaxed whitespace-pre-wrap break-words">{optimizedPrompt}</p>
            </div>
          </div>
        </div>

        {/* Insights */}
        {insights.length > 0 && (
          <div className="border border-[#E4E4E7] rounded-lg overflow-hidden bg-white">
            <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4 sm:py-3 border-b border-[#E4E4E7] bg-[#FAFAFA]">
              <Lightbulb className="w-3.5 h-3.5 text-[#71717A]" />
              <span className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">Insights</span>
            </div>
            <div className="divide-y divide-[#F4F4F5]">
              {insights.map((insight, i) => (
                <div key={i} className="flex gap-3 px-3 py-3 sm:px-4">
                  <span className="text-[11px] font-semibold text-[#A1A1AA] mt-0.5 shrink-0 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[13px] text-[#1A1A1A] leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
