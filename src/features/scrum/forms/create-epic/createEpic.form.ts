import { useTranslation } from "react-i18next";
import { useForm } from "@tanstack/react-form";
import { toast } from "@/components/ui/toast";
import { useCreateMorePreference } from "@/shared/hooks/useCreateMorePreference";
import { useCreateEpic } from "../../hooks";
import { createEpicSchema, type CreateEpicRequest } from "../../types";

type UseCreateEpicFormOptions = {
  projectId: string;
  onClose: () => void;
};

export const useCreateEpicForm = ({
  projectId,
  onClose,
}: UseCreateEpicFormOptions) => {
  const { t } = useTranslation();
  const createEpicMutation = useCreateEpic(projectId);
  const [createMore, setCreateMore] = useCreateMorePreference("epic");

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
    } as CreateEpicRequest,

    validators: {
      onSubmit: createEpicSchema,
    },

    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await createEpicMutation.mutateAsync(value);
        toast.add({
          title: t("epic.create.successTitle"),
          description: t("epic.create.successDescription", {
            code: created.code,
            name: created.name,
          }),
          type: "success",
        });
        formApi.reset();
        createEpicMutation.reset();

        if (!createMore) {
          onClose();
        }
      } catch {
        // Error state is handled via createEpicMutation.error
      }
    },
  });

  return {
    form,
    createEpicMutation,
    createMore,
    setCreateMore,
  };
};

export type CreateEpicForm = ReturnType<typeof useCreateEpicForm>["form"];
