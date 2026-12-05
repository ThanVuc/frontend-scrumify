import { Dialog, DialogContent } from "@/components/ui/dialog";
import { UpdateSprintForm } from "../../forms/update-sprint/UpdateSprintForm";
import type { SprintResponse } from "../../types";

type UpdateSprintDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  sprint: SprintResponse | null;
};

export const UpdateSprintDialog = ({
  open,
  onOpenChange,
  projectId,
  projectName,
  sprint,
}: UpdateSprintDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-xl"
      >
        {open && sprint && (
          <UpdateSprintForm
            projectId={projectId}
            projectName={projectName}
            sprint={sprint}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
