"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "system" | "light" | "dark";

const VALID_THEMES: Theme[] = ["system", "light", "dark"];

const labels: Record<Theme, string> = {
  system: "系统",
  light: "浅色",
  dark: "深色",
};

const STORAGE_KEY = "theme";

// 同一标签页内 localStorage 变化不会触发 storage 事件，需自行广播
const THEME_CHANGE_EVENT = "mini-mall:theme-change";

// 根据当前模式和系统偏好，决定是否启用深色
function shouldEnableDark(theme: Theme): boolean {
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function safeStorage(fn: () => void, fallback?: () => void): void {
  try {
    fn();
  } catch {
    fallback?.();
  }
}

// 写入 DOM（外部系统）+ 持久化
function applyTheme(theme: Theme) {
  safeStorage(() => {
    document.documentElement.classList.toggle("dark", shouldEnableDark(theme));
    localStorage.setItem(STORAGE_KEY, theme);
  });
}

function getStoredTheme(): Theme {
  let raw: string | null = "system";
  safeStorage(() => {
    raw = localStorage.getItem(STORAGE_KEY);
  });
  return VALID_THEMES.includes(raw as Theme) ? (raw as Theme) : "system";
}

/**
 * 订阅外部状态变化：其它标签页的 localStorage 改动、系统配色偏好变化，
 * 以及当前标签页 cycle() 主动发出的广播。
 */
function subscribe(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  // 外部来源变化后，先重新应用到 DOM，再通知 React 重读快照
  const syncTheme = () => {
    applyTheme(getStoredTheme());
    onStoreChange();
  };

  window.addEventListener("storage", syncTheme);
  mq.addEventListener("change", syncTheme);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", syncTheme);
    mq.removeEventListener("change", syncTheme);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

// 服务端拿不到 localStorage，统一回退 system（与 layout 内联脚本的默认行为一致）
const getServerSnapshot = (): Theme => "system";

export function ThemeToggle() {
  // 主题属于外部状态（localStorage），用 useSyncExternalStore 订阅，
  // 避免在 effect 内同步 setState 造成的级联渲染
  const theme = useSyncExternalStore(subscribe, getStoredTheme, getServerSnapshot);

  // 挂载后把已存储的主题同步到 DOM（与外部系统同步，不涉及 setState）
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  // 三档循环：系统 → 浅色 → 深色 → 系统
  function cycle() {
    const next: Theme =
      theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    applyTheme(next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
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
