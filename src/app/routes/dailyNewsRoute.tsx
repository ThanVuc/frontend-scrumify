import { useState } from "react";
import { DailyNewsPage } from "@/features/daily-news";
import { CreateProjectDialog } from "@/features/scrum";

export const DailyNewsRoute = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <>
      <DailyNewsPage onNewProject={() => setIsCreateOpen(true)} />
      <CreateProjectDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      />
    </>
  );
};
