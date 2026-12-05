import { useTranslation } from "react-i18next";
import { useForm } from "@tanstack/react-form";
import { toast } from "@/components/ui/toast";
import { normalizeSprintStatus } from "../../components/sprint/SprintMetadata";
import { useUpdateSprint } from "../../hooks";
import {
  SPRINT_STATUS,
  updateSprintSchema,
  type SprintResponse,
  type UpdateSprintFormValues,
  type UpdateSprintRequest,
} from "../../types";

type UseUpdateSprintFormOptions = {
  projectId: string;
  sprint: SprintResponse;
  onClose: () => void;
};

export const useUpdateSprintForm = ({
  projectId,
  sprint,
  onClose,
}: UseUpdateSprintFormOptions) => {
  const { t } = useTranslation();
  const updateSprintMutation = useUpdateSprint(projectId);
  const isPlanned =
    normalizeSprintStatus(sprint.status) === SPRINT_STATUS.PLANNED;

  const form = useForm({
    defaultValues: {
      name: sprint.name,
      goal: sprint.goal ?? "",
      startDate: sprint.startDate ?? null,
      endDate: sprint.endDate ?? null,
    } as UpdateSprintFormValues,

    validators: {
      onSubmit: updateSprintSchema,
    },

    onSubmit: async ({ value }) => {
      const payload: UpdateSprintRequest = {
        name: value.name.trim(),
        goal: value.goal.trim() || null,
        ...(isPlanned
          ? {
              startDate: value.startDate || null,
              endDate: value.endDate || null,
            }
          : {}),
      };

      try {
        const updated = await updateSprintMutation.mutateAsync({
          sprintId: sprint.id,
          data: payload,
        });
        toast.add({
          title: t("sprint.update.successTitle"),
          description: t("sprint.update.successDescription", {
            name: updated.name,
          }),
          type: "success",
        });
        onClose();
      } catch {
        // Error state is handled via updateSprintMutation.error
      }
    },
  });

  return {
    form,
    updateSprintMutation,
    isPlanned,
  };
};

export type UpdateSprintFormInstance = ReturnType<
  typeof useUpdateSprintForm
>["form"];
