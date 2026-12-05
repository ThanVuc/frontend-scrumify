import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CreateTaskForm } from "../../forms/create-task/CreateTaskForm";
import type { ProjectDetailResponse } from "../../types";

type CreateTaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDetailResponse;
  defaultPbiId?: string;
  sprintId?: string;
  onAddPbisToSprint?: () => void;
};

export const CreateTaskDialog = ({
  open,
  onOpenChange,
  project,
  defaultPbiId,
  sprintId,
  onAddPbisToSprint,
}: CreateTaskDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-2xl"
      >
        {open && (
          <CreateTaskForm
            project={project}
            defaultPbiId={defaultPbiId}
            sprintId={sprintId}
            onAddPbisToSprint={onAddPbisToSprint}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
