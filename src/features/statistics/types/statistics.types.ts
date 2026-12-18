export const MY_STATISTIC_RANGE = {
  ALL: "ALL",
  LAST_3: "LAST_3",
  LAST_5: "LAST_5",
} as const;

export type MyStatisticRange =
  (typeof MY_STATISTIC_RANGE)[keyof typeof MY_STATISTIC_RANGE];

export interface SprintStatisticHeader {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  currentDay: number;
  totalDays: number;
}

export interface ActiveSprintKpis {
  totalStoryPoints: number;
  completedStoryPoints: number;
  completedStoryPointsPercentage: number;
  totalTasksCount: number;
  completedTasksCount: number;
  completedTasksPercentage: number;
  totalLoggedHours: number;
  totalEstimatedHours: number;
}

export interface BurndownPoint {
  dayNumber: number;
  date: string;
  idealRemainingSp: number;
  actualRemainingSp: number | null;
}

export interface PbiProgressSummary {
  completedCount: number;
  remainingCount: number;
  totalCount: number;
  completionPercentage: number;
}

export interface TaskStatusDistribution {
  totalTasksCount: number;
  todoCount: number;
  inProgressCount: number;
  inReviewCount: number;
  doneCount: number;
}

export interface WorkTypeHoursItem {
  workType: string;
  estimatedHours: number;
  actualHours: number;
}

export interface DailyLoggedHoursItem {
  dayNumber: number;
  date: string;
  loggedHours: number;
}

export interface DailyLoggedHoursSummary {
  averageHoursPerDay: number;
  days: DailyLoggedHoursItem[];
}

export interface ActiveSprintStatisticResponse {
  hasActiveSprint: boolean;
  sprint: SprintStatisticHeader | null;
  kpis: ActiveSprintKpis | null;
  burndown: BurndownPoint[];
  pbiProgress: PbiProgressSummary | null;
  taskStatusDistribution: TaskStatusDistribution | null;
  estimatedVsActualByWorkType: WorkTypeHoursItem[];
  dailyLoggedHours: DailyLoggedHoursSummary | null;
}

export interface HistoricalVelocitySprintItem {
  sprintId: string;
  name: string;
  startDate: string;
  endDate: string;
  committedSp: number;
  deliveredSp: number;
}

export interface HistoricalVelocitySummary {
  averageVelocitySp: number;
  sprints: HistoricalVelocitySprintItem[];
}

export interface CompletedSprintOption {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  completedAt: string;
}

export interface SelectedHistorySprintDetail {
  sprintId: string;
  name: string;
  startDate: string;
  endDate: string;
  committedSp: number;
  deliveredSp: number;
  deliveryRatePercentage: number;
  committedPbisCount: number;
  completedPbisCount: number;
  pbiCompletionPercentage: number;
  totalTasksCount: number;
  completedTasksCount: number;
  taskCompletionPercentage: number;
  estimatedHours: number;
  loggedHours: number;
}

export interface HistorySprintStatisticResponse {
  velocity: HistoricalVelocitySummary;
  completedSprints: CompletedSprintOption[];
  selectedSprint: SelectedHistorySprintDetail | null;
}

export interface MyStatisticKpis {
  completedTasksCount: number;
  totalLoggedHours: number;
  estimateAccuracyPercentage: number;
  estimationBiasHours: number;
}

export interface AccuracyTrendPoint {
  sprintId: string;
  sprintName: string;
  accuracyPercentage: number;
  biasHours: number;
}

export interface EstimationBreakdown {
  evaluatedTasksCount: number;
  accurateCount: number;
  accuratePercentage: number;
  underestimatedCount: number;
  underestimatedPercentage: number;
  overestimatedCount: number;
  overestimatedPercentage: number;
}

export interface PersonalSprintHoursItem {
  sprintId: string;
  sprintName: string;
  estimatedHours: number;
  actualHours: number;
}

export interface PersonalCompletionSummary {
  averageHoursPerTask: number;
  finishedWithinSprintCount: number;
  totalCompletedTasksCount: number;
  finishedWithinSprintPercentage: number;
  mostAccurateSprintName: string | null;
  mostAccurateSprintPercentage: number;
}

export interface MyStatisticResponse {
  range: MyStatisticRange;
  sprintsCount: number;
  kpis: MyStatisticKpis;
  accuracyTrend: AccuracyTrendPoint[];
  estimationBreakdown: EstimationBreakdown;
  estimatedVsActualBySprint: PersonalSprintHoursItem[];
  completionSummary: PersonalCompletionSummary;
}
