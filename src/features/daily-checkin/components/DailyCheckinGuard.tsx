import { useState } from "react";
import { useTodayDailyCheckin } from "../hooks";
import { DailyCheckinModal } from "./DailyCheckinModal";

type DailyCheckinGuardInnerProps = {
  projectId: string;
  sprintId: string;
};

const DailyCheckinGuardInner = ({
  projectId,
  sprintId,
}: DailyCheckinGuardInnerProps) => {
  const { data, isCachedCompleted } = useTodayDailyCheckin(projectId, sprintId);
  const [isCompletedView, setIsCompletedView] = useState(false);
  const [dismissedAfterComplete, setDismissedAfterComplete] = useState(false);

  const shouldShowModal =
    !dismissedAfterComplete &&
    (isCompletedView || (!isCachedCompleted && data?.required === true));

  if (!shouldShowModal || !data) {
    return null;
  }

  return (
    <DailyCheckinModal
      open={shouldShowModal}
      projectId={projectId}
      sprintId={sprintId}
      data={data}
      isCompletedView={isCompletedView}
      onCompleted={() => setIsCompletedView(true)}
      onContinue={() => {
        setIsCompletedView(false);
        setDismissedAfterComplete(true);
      }}
    />
  );
};

type DailyCheckinGuardProps = {
  projectId?: string;
  sprintId?: string;
};

export const DailyCheckinGuard = ({
  projectId,
  sprintId,
}: DailyCheckinGuardProps) => {
  if (!projectId || !sprintId) {
    return null;
  }

  return (
    <DailyCheckinGuardInner
      key={`${projectId}:${sprintId}`}
      projectId={projectId}
      sprintId={sprintId}
    />
  );
};
