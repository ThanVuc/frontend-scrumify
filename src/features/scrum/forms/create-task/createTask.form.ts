import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "@tanstack/react-form";
import { toast } from "@/components/ui/toast";
import { useCreateMorePreference } from "@/shared/hooks/useCreateMorePreference";
import { useCreateTask } from "../../hooks";
import {
  PBI_PRIORITY,
  TASK_WORK_TYPE,
  createTaskSchema,
  type CreateTaskRequest,
} from "../../types";

type UseCreateTaskFormOptions = {
  projectId: string;
  defaultPbiId?: string;
  onClose: () => void;
};

export const useCreateTaskForm = ({
  projectId,
  defaultPbiId,
  onClose,
}: UseCreateTaskFormOptions) => {
  const { t } = useTranslation();
  const createTaskMutation = useCreateTask(projectId);
  const [createMore, setCreateMore] = useCreateMorePreference("task");
  const [defaultValues, setDefaultValues] = useState<CreateTaskRequest>(() => ({
    title: "",
    description: "",
    pbiId: defaultPbiId ?? "",
    workType: TASK_WORK_TYPE.DEVELOPMENT,
    isDebt: false,
    assigneeId: null,
    priority: PBI_PRIORITY.MEDIUM,
    estimatedTimeHour: null,
    startDate: null,
    dueDate: null,
  }));

  const form = useForm({
    defaultValues,

    validators: {
      onSubmit: createTaskSchema,
    },

    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await createTaskMutation.mutateAsync(value);
        toast.add({
          title: t("task.create.successTitle"),
          description: t("task.create.successDescription", {
            code: created.code,
            title: created.title,
          }),
          type: "success",
        });

        const nextValues: CreateTaskRequest = createMore
          ? {
              title: "",
              description: "",
              pbiId: value.pbiId,
              workType: value.workType,
              isDebt: value.isDebt,
              assigneeId: value.assigneeId,
              priority: value.priority,
              estimatedTimeHour: value.estimatedTimeHour,
              startDate: value.startDate,
              dueDate: value.dueDate,
            }
          : {
              title: "",
              description: "",
              pbiId: defaultPbiId ?? "",
              workType: TASK_WORK_TYPE.DEVELOPMENT,
              isDebt: false,
              assigneeId: null,
              priority: PBI_PRIORITY.MEDIUM,
              estimatedTimeHour: null,
              startDate: null,
              dueDate: null,
            };

        setDefaultValues(nextValues);
        formApi.reset(nextValues);
        createTaskMutation.reset();

        if (!createMore) {
          onClose();
        }
      } catch {
        // Error state is handled via createTaskMutation.error
      }
    },
  });

  return {
    form,
    createTaskMutation,
    createMore,
    setCreateMore,
  };
};

export type CreateTaskFormInstance = ReturnType<
  typeof useCreateTaskForm
>["form"];
