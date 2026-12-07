import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useTodayDailyCheckin } from "../hooks";
import { DailyCheckinModal } from "./DailyCheckinModal";

export const DailyCheckinGuard = () => {
  const { data, isCachedCompleted } = useTodayDailyCheckin();
  const [isCompletedView, setIsCompletedView] = useState(false);
  const [dismissedAfterComplete, setDismissedAfterComplete] = useState(false);

  const shouldShowModal =
    !dismissedAfterComplete &&
    (isCompletedView || (!isCachedCompleted && data?.required === true));

  return (
    <>
      <Outlet />
      {shouldShowModal && data && (
        <DailyCheckinModal
          open={shouldShowModal}
          data={data}
          isCompletedView={isCompletedView}
          onCompleted={() => setIsCompletedView(true)}
          onContinue={() => {
            setIsCompletedView(false);
            setDismissedAfterComplete(true);
          }}
        />
      )}
    </>
  );
};
