import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CreateEpicForm } from "../../forms/create-epic/CreateEpicForm";
import type { ProjectDetailResponse } from "../../types";

type CreateEpicDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDetailResponse;
};

export const CreateEpicDialog = ({
  open,
  onOpenChange,
  project,
}: CreateEpicDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-xl border border-border bg-modal p-0 shadow-2xl ring-0 sm:max-w-xl"
      >
        {open && (
          <CreateEpicForm
            project={project}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
