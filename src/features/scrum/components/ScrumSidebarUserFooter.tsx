import { useTranslation } from "react-i18next";
import {
  CircleUserIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  SlidersHorizontalIcon,
  UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLogout } from "@/features/auth";
import { useAuth } from "@/shared/hooks/useAuth";

export const ScrumSidebarUserFooter = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const logoutMutation = useLogout();

  const displayName = user?.username || "User";
  const displayEmail = user?.email || "";
  const initial = displayName[0]?.toUpperCase() ?? "U";

  return (
    <SidebarFooter className="border-t border-border p-3 group-data-[collapsible=icon]:px-2">
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="rounded-lg hover:bg-white/[0.04] data-[popup-open]:bg-white/[0.07] data-[popup-open]:text-foreground"
                />
              }
            >
              {user?.avatarUrl ? (
                <Avatar className="size-8 shrink-0 rounded-lg border border-border">
                  <AvatarImage src={user.avatarUrl} alt={displayName} />
                  <AvatarFallback className="rounded-lg bg-surface-subtle text-xs font-semibold text-muted-foreground">
                    {initial}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-subtle text-muted-foreground">
                  <UserIcon className="size-4" />
                </div>
              )}

              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-[13px] font-medium text-foreground">
                  {displayName}
                </span>
                {displayEmail && (
                  <span className="truncate text-[11px] text-muted-foreground">
                    {displayEmail}
                  </span>
                )}
              </div>

              <MoreHorizontalIcon className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="right"
              align="end"
              sideOffset={12}
              className="w-56 rounded-xl border border-border bg-popover p-1.5 shadow-2xl"
            >
              <div className="px-2.5 py-1.5">
                <p className="truncate text-[13px] font-medium text-foreground">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {displayEmail}
                  </p>
                )}
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground">
                <CircleUserIcon className="size-4 text-accent" />
                <span>{t("nav.profile")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] text-foreground-secondary focus:bg-white/[0.06] focus:text-foreground">
                <SlidersHorizontalIcon className="size-4 text-muted-foreground" />
                <span>{t("nav.settings")}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                variant="destructive"
                disabled={logoutMutation.isPending}
                onClick={() => logoutMutation.mutate()}
                className="gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] text-red-400 focus:bg-red-500/10 focus:text-red-400"
              >
                <LogOutIcon className="size-4" />
                <span>{t("nav.logOut")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
};
