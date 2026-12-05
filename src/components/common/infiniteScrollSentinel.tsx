import { useEffect, useRef } from "react";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InfiniteScrollSentinelProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError?: boolean;
  onLoadMore: () => void;
  onRetry?: () => void;
  loadingLabel?: string;
  retryLabel?: string;
  className?: string;
}

export const InfiniteScrollSentinel = ({
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError = false,
  onLoadMore,
  onRetry,
  loadingLabel = "Loading more...",
  retryLabel = "Retry",
  className,
}: InfiniteScrollSentinelProps) => {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || isFetchNextPageError) {
      return;
    }

    const node = sentinelRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      {
        rootMargin: "200px 0px",
        threshold: 0,
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError]);

  if (isFetchingNextPage) {
    return (
      <div
        className={cn(
          "flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground",
          className,
        )}
      >
        <Loader2Icon className="size-3.5 animate-spin" />
        <span>{loadingLabel}</span>
      </div>
    );
  }

  if (isFetchNextPageError && onRetry) {
    return (
      <div className={cn("flex items-center justify-center py-4", className)}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="rounded-full border-border bg-white/[0.04] px-3.5 text-xs text-foreground-secondary hover:bg-white/[0.08] hover:text-foreground"
        >
          {retryLabel}
        </Button>
      </div>
    );
  }

  if (!hasNextPage) {
    return null;
  }

  return (
    <div
      ref={sentinelRef}
      className={cn("h-4 w-full", className)}
      aria-hidden="true"
    />
  );
};
