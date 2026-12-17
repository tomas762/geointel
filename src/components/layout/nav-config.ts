import {
  LayoutDashboard,
  Globe,
  Map,
  ListFilter,
  Activity,
  Flame,
  Mountain,
  CloudLightning,
  Cloud,
  BarChart3,
  PlayCircle,
  GitCompare,
  Search,
  Bookmark,
  FileText,
  Download,
  Database,
  HeartPulse,
  Settings,
  Info,
  BookOpen,
  Code2,
} from "lucide-react";

export type NavTranslationKey =
  | "overview"
  | "globe"
  | "map"
  | "events"
  | "earthquakes"
  | "wildfires"
  | "volcanoes"
  | "storms"
  | "weather"
  | "analytics"
  | "replay"
  | "compare"
  | "search"
  | "saved"
  | "reports"
  | "exports"
  | "sources"
  | "status"
  | "settings"
  | "about"
  | "methodology"
  | "docs";

export interface NavItem {
  href: string;
  labelKey: NavTranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  group: "core" | "hazards" | "analysis" | "tools" | "system";
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", labelKey: "overview", icon: LayoutDashboard, group: "core" },
  { href: "/globe", labelKey: "globe", icon: Globe, group: "core" },
  { href: "/map", labelKey: "map", icon: Map, group: "core" },
  { href: "/events", labelKey: "events", icon: ListFilter, group: "core" },

  { href: "/earthquakes", labelKey: "earthquakes", icon: Activity, group: "hazards" },
  { href: "/wildfires", labelKey: "wildfires", icon: Flame, group: "hazards" },
  { href: "/volcanoes", labelKey: "volcanoes", icon: Mountain, group: "hazards" },
  { href: "/storms", labelKey: "storms", icon: CloudLightning, group: "hazards" },
  { href: "/weather", labelKey: "weather", icon: Cloud, group: "hazards" },

  { href: "/analytics", labelKey: "analytics", icon: BarChart3, group: "analysis" },
  { href: "/replay", labelKey: "replay", icon: PlayCircle, group: "analysis" },
  { href: "/compare", labelKey: "compare", icon: GitCompare, group: "analysis" },

  { href: "/search", labelKey: "search", icon: Search, group: "tools" },
  { href: "/saved", labelKey: "saved", icon: Bookmark, group: "tools" },
  { href: "/reports", labelKey: "reports", icon: FileText, group: "tools" },
  { href: "/exports", labelKey: "exports", icon: Download, group: "tools" },

  { href: "/sources", labelKey: "sources", icon: Database, group: "system" },
  { href: "/status", labelKey: "status", icon: HeartPulse, group: "system" },
  { href: "/settings", labelKey: "settings", icon: Settings, group: "system" },
  { href: "/about", labelKey: "about", icon: Info, group: "system" },
  { href: "/methodology", labelKey: "methodology", icon: BookOpen, group: "system" },
  { href: "/docs", labelKey: "docs", icon: Code2, group: "system" },
];
