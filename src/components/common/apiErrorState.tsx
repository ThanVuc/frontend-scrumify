import { useTranslation } from "react-i18next";
import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ApiErrorStateProps = {
  title?: string;
  description?: string;
  errorCode?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  compact?: boolean;
  className?: string;
};

export const ApiErrorState = ({
  title,
  description,
  errorCode,
  onRetry,
  retryLabel,
  secondaryAction,
  compact = false,
  className,
}: ApiErrorStateProps) => {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-border bg-surface text-center",
        compact ? "px-4 py-8" : "px-6 py-14",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
        <AlertTriangleIcon className="size-5" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">
        {title ?? t("common.apiError.title")}
      </h3>

      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description ?? t("common.apiError.description")}
      </p>

      {errorCode && (
        <p className="mt-2 font-mono text-xs text-muted-foreground/80">
          {t("projects.errorCodeLabel")}{" "}
          <span className="break-all font-medium text-muted-foreground">
            {errorCode}
          </span>
        </p>
      )}

      {(onRetry || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="h-auto gap-2 rounded-lg border-border bg-surface-elevated px-4 py-2 text-xs font-medium text-foreground hover:bg-white/[0.08]"
            >
              <RefreshCwIcon className="size-3.5 text-muted-foreground" />
              <span>{retryLabel ?? t("common.apiError.retryAction")}</span>
            </Button>
          )}
          {secondaryAction && (
            <Button
              type="button"
              variant="ghost"
              onClick={secondaryAction.onClick}
              className="h-auto rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
