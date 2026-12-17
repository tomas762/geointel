"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Globe,
  Map,
  Search,
  BarChart3,
} from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useUiStore } from "@/stores/ui-store";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function CommandPalette() {
  const t = useTranslations("command");
  const router = useRouter();
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const [query, setQuery] = useState("");

  useKeyboardShortcut({
    key: "k",
    ctrlOrMeta: true,
    onTrigger: () => setOpen(!open),
  });

  useKeyboardShortcut({
    key: "/",
    enabled: !open,
    onTrigger: () => setOpen(true),
  });

  useKeyboardShortcut({
    key: "g",
    enabled: !open,
    onTrigger: () => router.push("/dashboard"),
  });

  useKeyboardShortcut({
    key: "3",
    enabled: !open,
    onTrigger: () => router.push("/globe"),
  });

  useKeyboardShortcut({
    key: "a",
    enabled: !open,
    onTrigger: () => router.push("/analytics"),
  });

  const actions = useMemo(
    () => [
      { id: "overview", label: t("goOverview"), href: "/dashboard", key: "G", icon: LayoutDashboard },
      { id: "globe", label: t("openGlobe"), href: "/globe", key: "3", icon: Globe },
      { id: "map", label: t("openMap"), href: "/map", key: "M", icon: Map },
      { id: "events", label: t("searchEvents"), href: "/events", key: "/", icon: Search },
      { id: "analytics", label: t("goAnalytics"), href: "/analytics", key: "A", icon: BarChart3 },
    ],
    [t]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [actions, query]);

  function navigate(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-0 overflow-hidden">
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <div className="border-b border-[#1B2A38] p-3">
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
          />
        </div>
        <div className="p-2">
          <div className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-[#8C9EAF]">
            {t("quickActions")}
          </div>
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[#8C9EAF]">
              {t("noResults")}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((action) => {
                const Icon = action.icon;
                return (
                  <li key={action.id}>
                    <button
                      type="button"
                      onClick={() => navigate(action.href)}
                      className="flex w-full items-center justify-between rounded-[5px] px-3 py-2 text-left text-sm text-[#E7EEF5] hover:bg-[#101B28] hover:text-[#00D4E8] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[#8C9EAF]" />
                        {action.label}
                      </span>
                      <kbd className="rounded border border-[#1B2A38] bg-[#05090F] px-1.5 py-0.5 font-mono text-[10px] text-[#8C9EAF]">
                        {action.key}
                      </kbd>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
