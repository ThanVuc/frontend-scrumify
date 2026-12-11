import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "@tanstack/react-form";
import { toast } from "@/components/ui/toast";
import { useCreateMorePreference } from "@/shared/hooks/useCreateMorePreference";
import { useCreatePbi } from "../../hooks";
import {
  PBI_PRIORITY,
  createPbiSchema,
  type CreatePbiRequest,
} from "../../types";

type UseCreatePbiFormOptions = {
  projectId: string;
  defaultSprintId?: string;
  onClose: () => void;
};

export const useCreatePbiForm = ({
  projectId,
  defaultSprintId,
  onClose,
}: UseCreatePbiFormOptions) => {
  const { t } = useTranslation();
  const createPbiMutation = useCreatePbi(projectId);
  const [createMore, setCreateMore] = useCreateMorePreference("pbi");
  const [defaultValues, setDefaultValues] = useState<CreatePbiRequest>(() => ({
    title: "",
    description: "",
    priority: PBI_PRIORITY.MEDIUM,
    storyPoints: null,
    epicId: null,
    sprintId: defaultSprintId ?? null,
  }));

  const form = useForm({
    defaultValues,

    validators: {
      onSubmit: createPbiSchema,
    },

    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await createPbiMutation.mutateAsync(value);
        toast.add({
          title: t("pbi.create.successTitle"),
          description: t("pbi.create.successDescription", {
            code: created.code,
            title: created.title,
          }),
          type: "success",
        });

        const nextValues: CreatePbiRequest = createMore
          ? {
              title: "",
              description: "",
              priority: value.priority,
              storyPoints: value.storyPoints,
              epicId: value.epicId,
              sprintId: value.sprintId,
            }
          : {
              title: "",
              description: "",
              priority: PBI_PRIORITY.MEDIUM,
              storyPoints: null,
              epicId: null,
              sprintId: defaultSprintId ?? null,
            };

        setDefaultValues(nextValues);
        formApi.reset(nextValues);
        createPbiMutation.reset();

        if (!createMore) {
          onClose();
        }
      } catch {
        // Error state is handled via createPbiMutation.error
      }
    },
  });

  return {
    form,
    createPbiMutation,
    createMore,
    setCreateMore,
  };
};

export type CreatePbiForm = ReturnType<typeof useCreatePbiForm>["form"];
