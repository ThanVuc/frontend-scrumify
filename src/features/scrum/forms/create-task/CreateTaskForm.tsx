import { useTranslation } from "react-i18next";
import { CheckSquareIcon, CircleAlertIcon, PlusIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  sprintId?: string;
  onAddPbisToSprint?: () => void;
  onClose: () => void;
};

export const CreateTaskForm = ({
  project,
  defaultPbiId,
  sprintId,
  onAddPbisToSprint,
  onClose,
}: CreateTaskFormProps) => {
  const { t } = useTranslation();
  const { data: backlog, isLoading: isPbisLoading } = useProjectPbis(
    project.id,
  );
  const unlockedPbis = (backlog?.pbis ?? []).filter((item) => !item.isLocked);
  const availablePbis = sprintId
    ? unlockedPbis.filter(
        (item) => (item.sprint?.id ?? item.sprintId) === sprintId,
      )
    : unlockedPbis;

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

  const showEmptySprintBanner =
    Boolean(sprintId) && !isPbisLoading && availablePbis.length === 0;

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
          const selectedPbi = availablePbis.find((item) => item.id === pbiId);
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

      {showEmptySprintBanner && (
        <div className="px-6 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-xs">
            <p className="text-foreground-secondary">
              {t("sprint.board.noSprintPbisForTask")}
            </p>
            {onAddPbisToSprint && (
              <Button
                type="button"
                size="xs"
                onClick={() => {
                  onClose();
                  onAddPbisToSprint();
                }}
                className="gap-1.5 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground hover:bg-accent-hover"
              >
                <PlusIcon className="size-3.5" />
                <span>{t("sprint.board.addPbis")}</span>
              </Button>
            )}
          </div>
        </div>
      )}

      <CreateTaskFields
        form={form}
        project={project}
        sprintId={sprintId}
        onAddPbisToSprint={
          onAddPbisToSprint
            ? () => {
                onClose();
                onAddPbisToSprint();
              }
            : undefined
        }
      />

      <CreateTaskActions
        form={form}
        createMore={createMore}
        onCreateMoreChange={setCreateMore}
      />
    </form>
  );
};
