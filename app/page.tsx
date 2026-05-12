"use client";

import { useState } from "react";
import {
  Sparkles, ArrowUp, AlertCircle, MessageCircle, LayoutGrid,
  Code2, FileText, Megaphone, BarChart2, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PromptSidebar } from "@/components/prompt-master/PromptSidebar";
import { WorkspaceTopBar } from "@/components/prompt-master/WorkspaceTopBar";
import { ComparisonView } from "@/components/prompt-master/ComparisonView";
import { GalleryModal } from "@/components/prompt-master/GalleryModal";
import { useHistory, type HistoryItem } from "@/hooks/useHistory";
import type { AnalysisResult } from "@/app/api/analyze/route";

// ── Purpose mode ─────────────────────────────────────────────────────────────

const PURPOSES = [
  { id: "general",   label: "일반",        Icon: Sparkles  },
  { id: "code",      label: "코드 생성",   Icon: Code2     },
  { id: "document",  label: "문서·보고서", Icon: FileText  },
  { id: "marketing", label: "마케팅·카피", Icon: Megaphone },
  { id: "data",      label: "데이터 분석", Icon: BarChart2 },
  { id: "meeting",   label: "회의·소통",   Icon: Users     },
] as const;

type PurposeId = typeof PURPOSES[number]["id"];

const PLACEHOLDERS: Record<PurposeId, { normal: string; casual: string }> = {
  general: {
    normal:  "개선하고 싶은 프롬프트를 입력하세요.\n\n예: \"리액트로 투두리스트 만들어줘\"",
    casual:  "편하게 말해보세요.\n\n예: \"남자친구 생일인데 선물 뭐 사줄까. 예산은 5만원 정도\"",
  },
  code: {
    normal:  "코드 관련 프롬프트를 입력하세요.\n\n예: \"파이썬으로 CSV 읽어서 날짜순 정렬하는 스크립트 만들어줘\"",
    casual:  "만들고 싶은 코드 편하게 말해봐요.\n\n예: \"엑셀 파일 열어서 합계 자동 계산해주는 거 만들어줘\"",
  },
  document: {
    normal:  "문서·보고서 관련 프롬프트를 입력하세요.\n\n예: \"Q2 매출 분석 보고서 초안 작성해줘\"",
    casual:  "어떤 문서 만들지 편하게 말해봐요.\n\n예: \"팀장한테 보낼 주간 업무 정리 좀 써줘\"",
  },
  marketing: {
    normal:  "마케팅·카피 관련 프롬프트를 입력하세요.\n\n예: \"20대 여성 타겟 인스타그램 광고 카피 3개 써줘\"",
    casual:  "어떤 홍보 글 쓸지 편하게 말해봐요.\n\n예: \"카페 새 메뉴 인스타에 올릴 글 써줘\"",
  },
  data: {
    normal:  "데이터 분석 관련 프롬프트를 입력하세요.\n\n예: \"월별 매출 데이터로 계절성 추이를 분석해줘\"",
    casual:  "어떤 데이터 분석이 필요한지 말해봐요.\n\n예: \"지난달이랑 이번달 판매량 비교해줘\"",
  },
  meeting: {
    normal:  "회의·커뮤니케이션 관련 프롬프트를 입력하세요.\n\n예: \"스프린트 회고 회의 아젠다 만들어줘\"",
    casual:  "어떤 소통이 필요한지 편하게 말해봐요.\n\n예: \"상사한테 휴가 신청하는 메일 써줘\"",
  },
};

function PurposeSelector({
  value,
  onChange,
}: {
  value: PurposeId;
  onChange: (id: PurposeId) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden">
      {PURPOSES.map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id as PurposeId)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1",
            value === id
              ? "bg-[#1A1A1A] text-white"
              : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#EBEBEB] hover:text-[#1A1A1A]"
          )}
        >
          <Icon className="w-3 h-3" />
          {label}
        </button>
      ))}
    </div>
  );
}

// ── Input area ──────────────────────────────────────────────────────────────

function PromptInputArea({
  value,
  onChange,
  onSubmit,
  onOpenGallery,
  isLoading,
  casualMode,
  onToggleCasual,
  purpose,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onOpenGallery: () => void;
  isLoading: boolean;
  casualMode: boolean;
  onToggleCasual: () => void;
  purpose: PurposeId;
}) {
  const MAX = 2000;
  const placeholder = casualMode
    ? PLACEHOLDERS[purpose].casual
    : PLACEHOLDERS[purpose].normal;

  return (
    <div className="bg-white border border-[#E4E4E7] rounded-2xl shadow-sm overflow-hidden transition-colors focus-within:border-[#A1A1AA]">
      {/* Mode toggle bar */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <button
          onClick={onToggleCasual}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1",
            casualMode
              ? "bg-[#1A1A1A] text-white"
              : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#EBEBEB] hover:text-[#1A1A1A]"
          )}
        >
          <MessageCircle className="w-3 h-3" />
          구어체 모드
        </button>

        <button
          onClick={onOpenGallery}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all",
            "bg-[#F4F4F5] text-[#71717A] hover:bg-[#EBEBEB] hover:text-[#1A1A1A]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
          )}
        >
          <LayoutGrid className="w-3 h-3" />
          갤러리
        </button>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onSubmit(); }
        }}
        rows={4}
        placeholder={placeholder}
        className="w-full resize-none px-4 pt-2 pb-2 sm:px-5 text-sm text-[#1A1A1A] placeholder:text-[#A1A1AA] focus:outline-none bg-transparent leading-relaxed"
      />

      <div className="flex items-center justify-between px-3 pb-3 pt-1 sm:px-4">
        <span className={cn("text-xs transition-colors", value.length > MAX * 0.9 ? "text-[#EF4444]" : "text-[#A1A1AA]")}>
          {value.length} / {MAX}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#A1A1AA] hidden sm:block">⌘ + Enter</span>
          <button
            onClick={onSubmit}
            disabled={!value.trim() || isLoading}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1",
              value.trim() && !isLoading
                ? "bg-[#1A1A1A] text-white hover:bg-[#2D2D2D]"
                : "bg-[#F4F4F5] text-[#A1A1AA] cursor-not-allowed"
            )}
          >
            {isLoading
              ? <><Sparkles className="w-3.5 h-3.5 animate-pulse" />분석 중...</>
              : <><ArrowUp className="w-3.5 h-3.5" />분석하기</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Casual mode hint ────────────────────────────────────────────────────────

function CasualModeHint() {
  return (
    <div className="flex items-start gap-2.5 px-4 py-3 bg-[#F9F9F9] border border-[#E4E4E7] rounded-xl">
      <MessageCircle className="w-4 h-4 text-[#71717A] shrink-0 mt-0.5" />
      <div>
        <p className="text-[12px] font-medium text-[#1A1A1A]">구어체 모드가 켜졌어요</p>
        <p className="text-[11px] text-[#71717A] mt-0.5 leading-relaxed">
          친구한테 문자 보내듯 편하게 쓰면 돼요. AI가 잘 이해할 수 있도록 다듬어 드릴게요.
        </p>
      </div>
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function Home() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [originalPrompt, setOriginalPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [casualMode, setCasualMode] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [purpose, setPurpose] = useState<PurposeId>("general");

  const { history, addItem, removeItem } = useHistory();

  const handleAnalyze = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    setOriginalPrompt(input);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, casualMode, purpose }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "분석 중 오류가 발생했습니다."); return; }
      const item = addItem(input, data);
      setActiveId(item.id);
      setResult(data);
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setOriginalPrompt(item.prompt);
    setInput(item.prompt);
    setResult(item.result);
    setActiveId(item.id);
    setError(null);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setInput("");
    setOriginalPrompt("");
    setActiveId(null);
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex h-full">

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/25 z-30 lg:hidden" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full z-40 transition-transform duration-200 ease-out",
        "lg:relative lg:translate-x-0 lg:z-auto",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <PromptSidebar
          history={history}
          activeId={activeId}
          onNew={() => { handleReset(); closeSidebar(); }}
          onSelect={handleSelectHistory}
          onRemove={removeItem}
          onClose={closeSidebar}
        />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <WorkspaceTopBar
          isAnalyzed={!!result}
          isLoading={isLoading}
          onReset={handleReset}
          onMenuToggle={() => setSidebarOpen((v) => !v)}
        />

        {result ? (
          <ComparisonView original={originalPrompt} result={result} />
        ) : (
          <div className="flex-1 overflow-auto flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
            <div className="w-full max-w-2xl flex flex-col gap-5 sm:gap-6">

              {/* Hero */}
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E4E4E7] bg-[#F9F9F9] mb-4">
                  <Sparkles className="w-3 h-3 text-[#71717A]" />
                  <span className="text-[11px] font-medium text-[#71717A] uppercase tracking-widest">AI 프롬프트 최적화 도구</span>
                </div>
                <h1 className="text-[1.75rem] sm:text-[2rem] font-semibold text-[#1A1A1A] tracking-tight leading-tight mb-3">
                  더 나은 프롬프트,<br />더 나은 결과
                </h1>
                <p className="text-[13px] sm:text-[14px] text-[#71717A] leading-relaxed">
                  편하게 쓰면 돼요. AI가 잘 알아듣도록 다듬어 드릴게요.
                </p>
              </div>

              {/* Purpose selector */}
              <PurposeSelector value={purpose} onChange={setPurpose} />

              {/* Casual mode hint */}
              {casualMode && <CasualModeHint />}

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 px-3 py-3 sm:px-4 bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                  <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#EF4444]">{error}</p>
                </div>
              )}

              {/* Input */}
              <PromptInputArea
                value={input}
                onChange={setInput}
                onSubmit={handleAnalyze}
                onOpenGallery={() => setGalleryOpen(true)}
                isLoading={isLoading}
                casualMode={casualMode}
                onToggleCasual={() => setCasualMode((v) => !v)}
                purpose={purpose}
              />

            </div>
          </div>
        )}
      </div>

      {/* Gallery modal */}
      {galleryOpen && (
        <GalleryModal
          onSelect={(text) => { setInput(text); setCasualMode(true); }}
          onClose={() => setGalleryOpen(false)}
        />
      )}

    </div>
  );
}
