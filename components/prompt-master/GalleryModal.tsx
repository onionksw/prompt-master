"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all",    label: "전체",  emoji: "✨" },
  { id: "travel", label: "여행",  emoji: "✈️" },
  { id: "food",   label: "요리",  emoji: "🍳" },
  { id: "job",    label: "취업",  emoji: "💼" },
  { id: "gift",   label: "선물",  emoji: "🎁" },
  { id: "worry",  label: "고민",  emoji: "💭" },
  { id: "study",  label: "공부",  emoji: "📚" },
  { id: "health", label: "건강",  emoji: "💪" },
];

const PROMPTS = [
  // 여행
  { id: "t1", cat: "travel", emoji: "✈️", label: "여행", text: "제주도 3박4일 일정 짜줘. 혼자 가는 거야" },
  { id: "t2", cat: "travel", emoji: "✈️", label: "여행", text: "유럽 배낭여행 처음인데 어디서 시작하면 좋아?" },
  { id: "t3", cat: "travel", emoji: "✈️", label: "여행", text: "부산 당일치기 코스 추천해줘. 차 없어" },
  { id: "t4", cat: "travel", emoji: "✈️", label: "여행", text: "가족 4명이랑 국내 여행 어디 가면 좋을까. 아이 있어" },
  // 요리
  { id: "f1", cat: "food", emoji: "🍳", label: "요리", text: "오늘 저녁 뭐 해먹지. 냉장고에 계란이랑 양파밖에 없어" },
  { id: "f2", cat: "food", emoji: "🍳", label: "요리", text: "다이어트 중인데 맛있는 거 먹고 싶어. 레시피 추천해줘" },
  { id: "f3", cat: "food", emoji: "🍳", label: "요리", text: "떡볶이 만드는 법 알려줘. 집에 고추장 있어" },
  { id: "f4", cat: "food", emoji: "🍳", label: "요리", text: "손님 초대하는데 쉽고 있어 보이는 요리 뭐가 있어?" },
  // 취업
  { id: "j1", cat: "job", emoji: "💼", label: "취업", text: "자소서 쓰는데 지원동기 항목 어떻게 써야 해" },
  { id: "j2", cat: "job", emoji: "💼", label: "취업", text: "면접 때 1분 자기소개 어떻게 하면 좋을지 도와줘" },
  { id: "j3", cat: "job", emoji: "💼", label: "취업", text: "이직하고 싶은데 어떻게 시작해야 할지 모르겠어" },
  { id: "j4", cat: "job", emoji: "💼", label: "취업", text: "연봉 협상 어떻게 해야 잘 하는 거야" },
  // 선물
  { id: "g1", cat: "gift", emoji: "🎁", label: "선물", text: "남자친구 생일인데 뭐 사줄까. 예산 5만원" },
  { id: "g2", cat: "gift", emoji: "🎁", label: "선물", text: "부모님 결혼기념일 선물 뭐가 좋아. 특별한 거 하고 싶어" },
  { id: "g3", cat: "gift", emoji: "🎁", label: "선물", text: "친구 집들이 선물로 뭐가 좋을지 추천해줘" },
  { id: "g4", cat: "gift", emoji: "🎁", label: "선물", text: "직장 상사 퇴직 선물 뭐가 무난하고 좋을까" },
  // 고민
  { id: "w1", cat: "worry", emoji: "💭", label: "고민", text: "친구랑 싸웠는데 어떻게 화해하는 게 좋을까" },
  { id: "w2", cat: "worry", emoji: "💭", label: "고민", text: "회사 상사가 너무 힘든데 어떻게 해야 해" },
  { id: "w3", cat: "worry", emoji: "💭", label: "고민", text: "연애를 오래 못하는 것 같아. 뭐가 문제일까" },
  { id: "w4", cat: "worry", emoji: "💭", label: "고민", text: "20대 후반인데 진로가 너무 막막해. 어떻게 하면 좋지" },
  // 공부
  { id: "s1", cat: "study", emoji: "📚", label: "공부", text: "영어 공부 어떻게 시작하면 돼. 왕초보야" },
  { id: "s2", cat: "study", emoji: "📚", label: "공부", text: "수학 포기했는데 다시 시작하고 싶어. 혼자 공부하려고" },
  { id: "s3", cat: "study", emoji: "📚", label: "공부", text: "독서 습관 만들고 싶은데 어떻게 시작해야 해" },
  { id: "s4", cat: "study", emoji: "📚", label: "공부", text: "자격증 공부 시작하려는데 효율적으로 하는 방법 알려줘" },
  // 건강
  { id: "h1", cat: "health", emoji: "💪", label: "건강", text: "살 좀 빼고 싶어. 운동 진짜 싫어하는데 방법 있어?" },
  { id: "h2", cat: "health", emoji: "💪", label: "건강", text: "잠을 잘 못 자는데 어떻게 하면 좋아" },
  { id: "h3", cat: "health", emoji: "💪", label: "건강", text: "스트레스가 너무 심한데 해소하는 좋은 방법 있어?" },
  { id: "h4", cat: "health", emoji: "💪", label: "건강", text: "하루 종일 앉아서 일하는데 허리랑 목이 너무 아파" },
];

interface GalleryModalProps {
  onSelect: (text: string) => void;
  onClose: () => void;
}

export function GalleryModal({ onSelect, onClose }: GalleryModalProps) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = activeCategory === "all"
    ? PROMPTS
    : PROMPTS.filter((p) => p.cat === activeCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative w-full sm:max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[78vh]">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-[#E4E4E7] shrink-0">
          <div>
            <h2 className="text-[14px] font-semibold text-[#1A1A1A]">일상 프롬프트 갤러리</h2>
            <p className="text-[11px] text-[#71717A] mt-0.5">
              고르면 바로 입력창에 넣어드려요 — 그 다음엔 분석하기만 하면 돼요
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#1A1A1A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 px-4 py-3 overflow-x-auto border-b border-[#E4E4E7] shrink-0 [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1",
                activeCategory === cat.id
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#EBEBEB] hover:text-[#1A1A1A]"
              )}
            >
              <span className="text-[12px]">{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Prompt cards */}
        <div className="overflow-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filtered.map((prompt) => (
            <button
              key={prompt.id}
              onClick={() => { onSelect(prompt.text); onClose(); }}
              className={cn(
                "text-left p-4 border border-[#F3F4F6] rounded-xl transition-all group",
                "hover:border-[#1A1A1A] hover:bg-[#FAFAFA]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A] focus-visible:ring-offset-1"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">{prompt.emoji}</span>
                <span className="text-[10px] font-medium text-[#A1A1AA] uppercase tracking-wider">{prompt.label}</span>
              </div>
              <p className="text-[13px] text-[#1A1A1A] leading-snug">
                {prompt.text}
              </p>
              <p className="text-[11px] text-[#A1A1AA] mt-2 group-hover:text-[#71717A] transition-colors">
                탭해서 사용하기 →
              </p>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
