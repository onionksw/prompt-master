"use client";

import { useState, useEffect } from "react";
import type { AnalysisResult } from "@/app/api/analyze/route";

export interface HistoryItem {
  id: string;
  prompt: string;
  result: AnalysisResult;
  createdAt: number;
}

const STORAGE_KEY = "prompt-master-history";
const MAX_ITEMS = 30;

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  const hour = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);
  if (min < 1) return "방금 전";
  if (min < 60) return `${min}분 전`;
  if (hour < 24) return `${hour}시간 전`;
  if (day < 7) return `${day}일 전`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const save = (next: HistoryItem[]) => {
    setHistory(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const addItem = (prompt: string, result: AnalysisResult): HistoryItem => {
    const item: HistoryItem = {
      id: Date.now().toString(),
      prompt,
      result,
      createdAt: Date.now(),
    };
    save([item, ...history].slice(0, MAX_ITEMS));
    return item;
  };

  const removeItem = (id: string) => {
    save(history.filter((h) => h.id !== id));
  };

  const clearAll = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    history: history.map((h) => ({ ...h, timeLabel: relativeTime(h.createdAt) })),
    addItem,
    removeItem,
    clearAll,
  };
}
