import { useTranslation } from "react-i18next";
import { CalendarIcon, CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumModalHeader } from "../../components/ScrumModalHeader";
import type { ProjectDetailResponse } from "../../types";
import { useCreateSprintForm } from "./createSprint.form";
import { CreateSprintActions } from "./CreateSprintActions";
import { CreateSprintFields } from "./CreateSprintFields";

type CreateSprintFormProps = {
  project: ProjectDetailResponse;
  onClose: () => void;
};

export const CreateSprintForm = ({
  project,
  onClose,
}: CreateSprintFormProps) => {
  const { t } = useTranslation();
  const { form, createSprintMutation, createMore, setCreateMore } =
    useCreateSprintForm({
      projectId: project.id,
      onClose,
    });

  const errorCode =
    createSprintMutation.error instanceof ApiError
      ? createSprintMutation.error.code
      : createSprintMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    createSprintMutation.error instanceof ApiError &&
    createSprintMutation.error.message &&
    createSprintMutation.error.message !== errorCode
      ? createSprintMutation.error.message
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
        icon={<CalendarIcon className="size-3.5 text-info" />}
        badge={
          <span className="font-mono text-xs font-medium text-foreground">
            {project.name}
          </span>
        }
        title={t("sprint.create.headerTitle")}
      />

      {createSprintMutation.isError && (
        <div className="px-6 pt-4">
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("sprint.create.errorTitle")}</AlertTitle>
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

      <CreateSprintFields form={form} />

      <CreateSprintActions
        form={form}
        createMore={createMore}
        onCreateMoreChange={setCreateMore}
        onCancel={onClose}
      />
    </form>
  );
};
