"use client";

import { useSyncExternalStore } from "react";

const themes = [
  { id: "editorial", label: "Editorial" },
  { id: "luxury", label: "Luxury" },
  { id: "minimal", label: "Minimal" },
] as const;

type ThemeId = (typeof themes)[number]["id"];

function isTheme(value: string | null): value is ThemeId {
  return value === "editorial" || value === "luxury" || value === "minimal";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("wr-theme-change", onStoreChange);
  return () => window.removeEventListener("wr-theme-change", onStoreChange);
}

function getSnapshot(): ThemeId {
  const current = document.documentElement.getAttribute("data-theme");
  return isTheme(current) ? current : "editorial";
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => "editorial" as ThemeId);

  function choose(next: ThemeId) {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("wr-theme", next);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event("wr-theme-change"));
  }

  return (
    <div className="flex items-center gap-1" role="group" aria-label="Visual theme">
      {themes.map((item) => {
        const active = item.id === theme;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => choose(item.id)}
            className={`rounded-md px-2 py-1 text-xs ${
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
