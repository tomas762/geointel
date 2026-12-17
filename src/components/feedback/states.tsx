"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  SearchX,
  CloudOff,
  Clock,
  WifiOff,
  Globe2,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[8px] bg-[#121F2C]",
        className
      )}
    />
  );
}

export function EmptyState({
  onClear,
  className,
}: {
  onClear?: () => void;
  className?: string;
}) {
  const t = useTranslations("states");
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[10px] border border-[#233443] bg-[#0C1520] p-8 text-center",
        className
      )}
    >
      <SearchX className="h-8 w-8 text-[#00D4E8]" />
      <h3 className="mt-3 text-base font-semibold text-[#E7EEF5]">
        {t("emptyTitle")}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-[#8C9EAF]">{t("emptyDesc")}</p>
      {onClear ? (
        <Button variant="secondary" size="sm" onClick={onClear} className="mt-4">
          {t("clearFilters")}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  providerName,
  onRetry,
  className,
}: {
  providerName?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const t = useTranslations("states");
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[10px] border border-[#FF5252]/40 bg-[#0C1520] p-8 text-center",
        className
      )}
    >
      <CloudOff className="h-8 w-8 text-[#FF5252]" />
      <h3 className="mt-3 text-base font-semibold text-[#E7EEF5]">
        {t("errorTitle")}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-[#8C9EAF]">
        {providerName ? `${providerName} — ` : ""}
        {t("errorDesc")}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {onRetry ? (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RotateCw className="h-3.5 w-3.5" />
            {t("retry")}
          </Button>
        ) : null}
        <Link
          href="/status"
          className="inline-flex h-8 items-center rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
        >
          {t("viewStatus")}
        </Link>
      </div>
    </div>
  );
}

export function StaleBanner({
  ageLabel,
  onRefresh,
  className,
}: {
  ageLabel?: string;
  onRefresh?: () => void;
  className?: string;
}) {
  const t = useTranslations("states");
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#FF8A24]/40 bg-[#FF8A24]/10 px-4 py-2.5 text-xs",
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <Clock className="h-4 w-4 shrink-0 text-[#FF8A24]" />
        <div>
          <span className="font-semibold text-[#E7EEF5]">
            {t("staleTitle")}
          </span>{" "}
          <span className="text-[#8C9EAF]">{t("staleDesc")}</span>
          {ageLabel ? (
            <span className="ml-2 font-mono text-[#FF8A24]">{ageLabel}</span>
          ) : null}
        </div>
      </div>
      {onRefresh ? (
        <Button variant="secondary" size="sm" onClick={onRefresh}>
          {t("refresh")}
        </Button>
      ) : null}
    </div>
  );
}

export function OfflineBanner({
  onRetry,
  className,
}: {
  onRetry?: () => void;
  className?: string;
}) {
  const t = useTranslations("states");
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#233443] bg-[#121F2C] px-4 py-2.5 text-xs",
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <WifiOff className="h-4 w-4 shrink-0 text-[#00D4E8]" />
        <div>
          <span className="font-semibold text-[#E7EEF5]">
            {t("offlineTitle")}
          </span>{" "}
          <span className="text-[#8C9EAF]">{t("offlineDesc")}</span>
        </div>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t("retry")}
        </Button>
      ) : null}
    </div>
  );
}

export function NoWebGLFallback({ className }: { className?: string }) {
  const t = useTranslations("states");
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[10px] border border-[#233443] bg-[#0C1520] p-8 text-center",
        className
      )}
    >
      <Globe2 className="h-9 w-9 text-[#00D4E8]" />
      <h3 className="mt-3 text-base font-semibold text-[#E7EEF5]">
        {t("noWebglTitle")}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-[#8C9EAF]">{t("noWebglDesc")}</p>
      <Link
        href="/map"
        className="mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#00D4E8] px-4 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
      >
        {t("use2dMap")}
      </Link>
    </div>
  );
}
