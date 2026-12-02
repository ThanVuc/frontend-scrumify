import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, CopyIcon, HashIcon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type ScrumCodePropertyRowProps = {
  code: string;
  isDebt?: boolean;
};

export const ScrumCodePropertyRow = ({
  code,
  isDebt = false,
}: ScrumCodePropertyRowProps) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.add({
        title: t("common.copiedCode", { code }),
        type: "success",
      });
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2 text-muted-foreground">
        <HashIcon className="size-3.5" />
        {t("common.code")}
      </span>

      <button
        type="button"
        onClick={handleCopy}
        title={t("common.copyCode")}
        aria-label={t("common.copyCode")}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors",
          isDebt
            ? "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20"
            : "border-border bg-surface-elevated text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground",
        )}
      >
        <span>{code}</span>
        {copied ? (
          <CheckIcon className="size-3 text-emerald-400" />
        ) : (
          <CopyIcon className="size-3 text-muted-foreground" />
        )}
      </button>
    </div>
  );
};
