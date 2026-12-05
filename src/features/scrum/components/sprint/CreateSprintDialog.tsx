import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CreateSprintForm } from "../../forms/create-sprint/CreateSprintForm";
import type { ProjectDetailResponse } from "../../types";

type CreateSprintDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDetailResponse;
};

export const CreateSprintDialog = ({
  open,
  onOpenChange,
  project,
}: CreateSprintDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-xl"
      >
        {open && (
          <CreateSprintForm
            project={project}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
