import { useTranslation } from "react-i18next";
import { CircleAlertIcon, LayersIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumModalHeader } from "../../components/ScrumModalHeader";
import type { ProjectDetailResponse } from "../../types";
import { useCreateEpicForm } from "./createEpic.form";
import { CreateEpicActions } from "./CreateEpicActions";
import { CreateEpicFields } from "./CreateEpicFields";

type CreateEpicFormProps = {
  project: ProjectDetailResponse;
  onClose: () => void;
};

export const CreateEpicForm = ({ project, onClose }: CreateEpicFormProps) => {
  const { t } = useTranslation();
  const { form, createEpicMutation, createMore, setCreateMore } =
    useCreateEpicForm({
      projectId: project.id,
      onClose,
    });

  const errorCode =
    createEpicMutation.error instanceof ApiError
      ? createEpicMutation.error.code
      : createEpicMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    createEpicMutation.error instanceof ApiError &&
    createEpicMutation.error.message &&
    createEpicMutation.error.message !== errorCode
      ? createEpicMutation.error.message
      : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
    >
      <ScrumModalHeader
        icon={<LayersIcon className="size-3.5 text-info" />}
        badge={
          <span className="font-mono text-xs font-medium text-foreground">
            {project.codePrefix}
          </span>
        }
        title={t("epic.create.headerTitle")}
      />

      {createEpicMutation.isError && (
        <div className="px-6 pt-4">
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("epic.create.errorTitle")}</AlertTitle>
            <AlertDescription>
              {errorMessage && <p>{errorMessage}</p>}
              <p>
                {t("projects.errorCodeLabel")}{" "}
                <span className="break-all font-mono font-medium">
                  {errorCode}
                </span>
              </p>
            </AlertDescription>
          </Alert>
        </div>
      )}

      <CreateEpicFields form={form} />

      <CreateEpicActions
        form={form}
        createMore={createMore}
        onCreateMoreChange={setCreateMore}
      />
    </form>
  );
};
