import { useTranslation } from "react-i18next";
import { CheckSquareIcon, CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CLIENT_ERROR_CODE } from "@/shared/constants";
import { ApiError } from "@/shared/types/error";
import { ScrumModalHeader } from "../../components/ScrumModalHeader";
import { useProjectPbis } from "../../hooks";
import type { ProjectDetailResponse } from "../../types";
import { useCreateTaskForm } from "./createTask.form";
import { CreateTaskActions } from "./CreateTaskActions";
import { CreateTaskFields } from "./CreateTaskFields";

type CreateTaskFormProps = {
  project: ProjectDetailResponse;
  defaultPbiId?: string;
  onClose: () => void;
};

export const CreateTaskForm = ({
  project,
  defaultPbiId,
  onClose,
}: CreateTaskFormProps) => {
  const { t } = useTranslation();
  const { data: backlog } = useProjectPbis(project.id);
  const { form, createTaskMutation, createMore, setCreateMore } =
    useCreateTaskForm({
      projectId: project.id,
      defaultPbiId,
      onClose,
    });

  const errorCode =
    createTaskMutation.error instanceof ApiError
      ? createTaskMutation.error.code
      : createTaskMutation.error instanceof TypeError
        ? CLIENT_ERROR_CODE.NETWORK_ERROR
        : CLIENT_ERROR_CODE.UNKNOWN_ERROR;

  const errorMessage =
    createTaskMutation.error instanceof ApiError &&
    createTaskMutation.error.message &&
    createTaskMutation.error.message !== errorCode
      ? createTaskMutation.error.message
      : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
    >
      <form.Subscribe selector={(state) => state.values.pbiId}>
        {(pbiId) => {
          const selectedPbi = backlog?.pbis.find((item) => item.id === pbiId);
          return (
            <ScrumModalHeader
              icon={<CheckSquareIcon className="size-3.5 text-info" />}
              badge={
                <span className="font-mono text-xs font-medium text-foreground">
                  {selectedPbi ? selectedPbi.code : project.codePrefix}
                </span>
              }
              title={t("task.create.headerTitle")}
            />
          );
        }}
      </form.Subscribe>

      {createTaskMutation.isError && (
        <div className="px-6 pt-4">
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("task.create.errorTitle")}</AlertTitle>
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

      <CreateTaskFields form={form} project={project} />

      <CreateTaskActions
        form={form}
        createMore={createMore}
        onCreateMoreChange={setCreateMore}
      />
    </form>
  );
};
