"use client";

import { useState, useEffect, useCallback } from "react";

type Theme = "system" | "light" | "dark";

const VALID_THEMES: Theme[] = ["system", "light", "dark"];

const labels: Record<Theme, string> = {
  system: "系统",
  light: "浅色",
  dark: "深色",
};

// 根据当前模式和系统偏好，决定是否启用深色
function shouldEnableDark(theme: Theme): boolean {
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function safeStorage(
  fn: () => void,
  fallback?: () => void
): void {
  try {
    fn();
  } catch {
    fallback?.();
  }
}

function applyTheme(theme: Theme) {
  safeStorage(() => {
    document.documentElement.classList.toggle("dark", shouldEnableDark(theme));
    localStorage.setItem("theme", theme);
  });
}

function getStoredTheme(): Theme {
  let raw: string | null = "system";
  safeStorage(() => {
    raw = localStorage.getItem("theme");
  });
  return VALID_THEMES.includes(raw as Theme) ? (raw as Theme) : "system";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("system");

  // 初始化：从 localStorage 读取并应用
  useEffect(() => {
    const stored = getStoredTheme();
    applyTheme(stored);
    setTheme(stored);
  }, []);

  // 系统模式时，监听系统偏好变化
  const handleSystemChange = useCallback(() => {
    if (getStoredTheme() === "system") {
      applyTheme("system");
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", handleSystemChange);
    return () => mq.removeEventListener("change", handleSystemChange);
  }, [handleSystemChange]);

  // 按当前视觉主题循环：浅 → 深 → 系统（避免死点击）
  function cycle() {
    const isDark = shouldEnableDark(theme);
    const next: Theme = isDark ? "system" : theme === "light" ? "dark" : "light";
    applyTheme(next);
    setTheme(next);
  }

  return (
    <button
      onClick={cycle}
      className="h-8 w-8 flex items-center justify-center rounded-lg border border-zinc-300 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800 cursor-pointer"
      title={`当前：${labels[theme]}模式`}
    >
      {theme === "system" ? "💻" : theme === "light" ? "☀️" : "🌙"}
    </button>
  );
}
