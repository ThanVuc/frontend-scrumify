import { useTranslation } from "react-i18next";
import { CalendarIcon, ListChecksIcon, SlidersHorizontalIcon } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UpdateSprintForm } from "../../forms/update-sprint/UpdateSprintForm";
import type { SprintResponse } from "../../types";
import { ScrumModalHeader } from "../ScrumModalHeader";
import { AddPbisToSprintBody } from "./AddPbisToSprintDialog";

type PlanSprintDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  sprint: SprintResponse | null;
  hasActiveSprint: boolean;
  isStartingSprint: boolean;
  onStartSprint: (sprint: SprintResponse) => Promise<boolean>;
};

export const PlanSprintDialog = ({
  open,
  onOpenChange,
  projectId,
  projectName,
  sprint,
  hasActiveSprint,
  isStartingSprint,
  onStartSprint,
}: PlanSprintDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-2xl"
      >
        {open && sprint && (
          <div>
            <ScrumModalHeader
              icon={<CalendarIcon className="size-3.5 text-info" />}
              badge={
                <span className="font-mono text-xs font-medium text-foreground">
                  {projectName}
                </span>
              }
              title={
                !hasActiveSprint
                  ? t("sprint.plan.headerTitleWithActivate")
                  : t("sprint.plan.headerTitle")
              }
            />

            <Tabs defaultValue="details" className="gap-0">
              <div className="px-6 pt-3">
                <TabsList className="inline-flex h-7 w-fit items-center rounded-md border border-border bg-surface p-0.5">
                  <TabsTrigger
                    value="details"
                    className="inline-flex h-full items-center gap-1.5 rounded-[5px] border-0 px-2.5 py-0 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-active:border-transparent data-active:bg-surface-elevated data-active:text-foreground data-active:shadow-xs dark:data-active:border-transparent dark:data-active:bg-surface-elevated [&_svg]:size-3.5 data-active:[&_svg]:text-info"
                  >
                    <SlidersHorizontalIcon className="shrink-0" />
                    <span>{t("sprint.plan.tabDetails")}</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="pbis"
                    className="inline-flex h-full items-center gap-1.5 rounded-[5px] border-0 px-2.5 py-0 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-active:border-transparent data-active:bg-surface-elevated data-active:text-foreground data-active:shadow-xs dark:data-active:border-transparent dark:data-active:bg-surface-elevated [&_svg]:size-3.5 data-active:[&_svg]:text-info"
                  >
                    <ListChecksIcon className="shrink-0" />
                    <span>{t("sprint.plan.tabPbis")}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="details">
                <UpdateSprintForm
                  key={`${sprint.id}-details`}
                  hideHeader
                  projectId={projectId}
                  projectName={projectName}
                  sprint={sprint}
                  canStartSprint={!hasActiveSprint}
                  isStartingSprint={isStartingSprint}
                  onStartSprint={() => onStartSprint(sprint)}
                  onClose={() => onOpenChange(false)}
                />
              </TabsContent>

              <TabsContent value="pbis">
                <AddPbisToSprintBody
                  key={`${sprint.id}-pbis`}
                  hideHeader
                  keepOpenOnSuccess
                  projectId={projectId}
                  sprintId={sprint.id}
                  sprintName={sprint.name}
                  startDate={sprint.startDate}
                  endDate={sprint.endDate}
                  canStartSprint={!hasActiveSprint}
                  isStartingSprint={isStartingSprint}
                  onStartSprint={() => onStartSprint(sprint)}
                  onClose={() => onOpenChange(false)}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
