"use client";

import { useState, useEffect, useCallback } from "react";

type Theme = "system" | "light" | "dark";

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

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", shouldEnableDark(theme));
  localStorage.setItem("theme", theme);
}

function getStoredTheme(): Theme {
  return (localStorage.getItem("theme") as Theme) || "system";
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

  function cycle() {
    const next: Theme =
      theme === "system" ? "light" : theme === "light" ? "dark" : "system";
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
