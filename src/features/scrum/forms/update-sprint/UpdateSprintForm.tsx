import { useTranslation } from "react-i18next";
import { CalendarIcon, CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumModalHeader } from "../../components/ScrumModalHeader";
import type { SprintResponse } from "../../types";
import { useUpdateSprintForm } from "./updateSprint.form";
import { UpdateSprintActions } from "./UpdateSprintActions";
import { UpdateSprintFields } from "./UpdateSprintFields";

type UpdateSprintFormProps = {
  projectId: string;
  projectName: string;
  sprint: SprintResponse;
  hideHeader?: boolean;
  canStartSprint?: boolean;
  isStartingSprint?: boolean;
  onStartSprint?: () => Promise<boolean>;
  onClose: () => void;
};

export const UpdateSprintForm = ({
  projectId,
  projectName,
  sprint,
  hideHeader = false,
  canStartSprint = false,
  isStartingSprint = false,
  onStartSprint,
  onClose,
}: UpdateSprintFormProps) => {
  const { t } = useTranslation();
  const { form, updateSprintMutation, isPlanned, handleSaveAndStart } =
    useUpdateSprintForm({
      projectId,
      sprint,
      onStartSprint,
      onClose,
    });

  const errorCode =
    updateSprintMutation.error instanceof ApiError
      ? updateSprintMutation.error.code
      : updateSprintMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    updateSprintMutation.error instanceof ApiError &&
    updateSprintMutation.error.message &&
    updateSprintMutation.error.message !== errorCode
      ? updateSprintMutation.error.message
      : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
    >
      {!hideHeader && (
        <ScrumModalHeader
          icon={<CalendarIcon className="size-3.5 text-info" />}
          badge={
            <span className="font-mono text-xs font-medium text-foreground">
              {projectName}
            </span>
          }
          title={t("sprint.update.headerTitle")}
        />
      )}

      {updateSprintMutation.isError && (
        <div className="px-6 pt-4">
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("sprint.update.errorTitle")}</AlertTitle>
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

      <UpdateSprintFields form={form} isPlanned={isPlanned} />

      <UpdateSprintActions
        form={form}
        canStartSprint={canStartSprint}
        isStartingSprint={isStartingSprint}
        onSaveAndStart={handleSaveAndStart}
        onCancel={onClose}
      />
    </form>
  );
};
