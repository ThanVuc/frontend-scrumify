import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "@tanstack/react-form";
import { toast } from "@/components/ui/toast";
import { useCreateMorePreference } from "@/shared/hooks/useCreateMorePreference";
import { getDefaultSprintDates } from "../../components/sprint/SprintMetadata";
import { useCreateSprint } from "../../hooks";
import { createSprintSchema, type CreateSprintRequest } from "../../types";

type UseCreateSprintFormOptions = {
  projectId: string;
  onClose: () => void;
};

export const useCreateSprintForm = ({
  projectId,
  onClose,
}: UseCreateSprintFormOptions) => {
  const { t } = useTranslation();
  const createSprintMutation = useCreateSprint(projectId);
  const [createMore, setCreateMore] = useCreateMorePreference("sprint");
  const [defaultValues, setDefaultValues] = useState<CreateSprintRequest>(() => {
    const defaultDates = getDefaultSprintDates(2);
    return {
      name: "",
      goal: "",
      startDate: defaultDates.startDate,
      endDate: defaultDates.endDate,
    };
  });

  const form = useForm({
    defaultValues,

    validators: {
      onSubmit: createSprintSchema,
    },

    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await createSprintMutation.mutateAsync(value);
        toast.add({
          title: t("sprint.create.successTitle"),
          description: t("sprint.create.successDescription", {
            name: created.name,
          }),
          type: "success",
        });

        const nextValues: CreateSprintRequest = createMore
          ? {
              name: "",
              goal: "",
              startDate: value.startDate,
              endDate: value.endDate,
            }
          : (() => {
              const defaultDates = getDefaultSprintDates(2);
              return {
                name: "",
                goal: "",
                startDate: defaultDates.startDate,
                endDate: defaultDates.endDate,
              };
            })();

        setDefaultValues(nextValues);
        formApi.reset(nextValues);
        createSprintMutation.reset();

        if (!createMore) {
          onClose();
        }
      } catch {
        // Error state is handled via createSprintMutation.error
      }
    },
  });

  return {
    form,
    createSprintMutation,
    createMore,
    setCreateMore,
  };
};

export type CreateSprintFormInstance = ReturnType<
  typeof useCreateSprintForm
>["form"];
