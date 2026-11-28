import { useTranslation } from "react-i18next";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import folderIcon from "@/components/icons/akar-icons--folder.svg?raw";
import questionIcon from "@/components/icons/akar-icons--question.svg?raw";
import newsIcon from "@/components/icons/news.svg?raw";
import { ScrumSidebarUserFooter } from "./ScrumSidebarUserFooter";

export const SCRUM_NAV_ITEMS = [
  {
    titleKey: "nav.dailyNews" as const,
    path: "/",
    icon: newsIcon,
  },
  {
    titleKey: "nav.projects" as const,
    path: "/projects",
    icon: folderIcon,
  },
  {
    titleKey: "nav.supports" as const,
    path: "/supports",
    icon: questionIcon,
  },
] as const;

type ScrumSidebarProps = {
  activePath: string;
  onSelectItem: (path: string) => void;
};

export const ScrumSidebar = ({
  activePath,
  onSelectItem,
}: ScrumSidebarProps) => {
  const { t } = useTranslation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3">
        <div className="flex items-center gap-2.5 px-2.5 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            S
          </div>
          <span className="truncate text-sm font-semibold text-foreground group-data-[collapsible=icon]:hidden">
            Scrumify
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {SCRUM_NAV_ITEMS.map((item) => {
                const label = t(item.titleKey);

                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      tooltip={label}
                      isActive={item.path === activePath}
                      onClick={() => onSelectItem(item.path)}
                      className="rounded-lg text-[13px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground data-active:bg-white/[0.07] data-active:text-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
                        dangerouslySetInnerHTML={{ __html: item.icon }}
                      />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <ScrumSidebarUserFooter />

      <SidebarRail />
    </Sidebar>
  );
};
