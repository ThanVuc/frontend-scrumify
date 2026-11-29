import { useTranslation } from "react-i18next";
import { FilterXIcon, SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EmptySearchStateProps = {
  title?: string;
  query?: string;
  description?: string;
  clearLabel?: string;
  onClear?: () => void;
  compact?: boolean;
  className?: string;
};

export const EmptySearchState = ({
  title,
  query,
  description,
  clearLabel,
  onClear,
  compact = false,
  className,
}: EmptySearchStateProps) => {
  const { t } = useTranslation();
  const trimmedQuery = query?.trim();

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "px-4 py-8" : "px-6 py-14",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-elevated text-muted-foreground">
        <SearchXIcon className="size-5" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">
        {title ?? t("common.emptySearch.title")}
      </h3>

      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description ? (
          description
        ) : trimmedQuery ? (
          <>
            {t("common.emptySearch.matchPrefix")}{" "}
            <span className="font-semibold text-foreground">
              “{trimmedQuery}”
            </span>
            . {t("common.emptySearch.matchSuffix")}
          </>
        ) : (
          t("common.emptySearch.descriptionNoQuery")
        )}
      </p>

      {onClear && (
        <Button
          type="button"
          variant="outline"
          onClick={onClear}
          className="mt-5 h-auto gap-2 rounded-lg border-border bg-surface-elevated px-4 py-2 text-xs font-medium text-foreground hover:bg-white/[0.08]"
        >
          <FilterXIcon className="size-3.5 text-muted-foreground" />
          <span>{clearLabel ?? t("common.emptySearch.clearAction")}</span>
        </Button>
      )}
    </div>
  );
};
