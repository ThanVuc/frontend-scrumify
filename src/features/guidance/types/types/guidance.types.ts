import type {
  GUIDANCE_RULE_CODE,
  GUIDANCE_SCOPE,
  GUIDANCE_SEVERITY,
  GUIDANCE_TARGET_TYPE,
  STARTER_STEP,
} from "../constants/guidance.constants";

export type StarterStepKey = (typeof STARTER_STEP)[keyof typeof STARTER_STEP];

export type GuidanceScope =
  (typeof GUIDANCE_SCOPE)[keyof typeof GUIDANCE_SCOPE];

export type GuidanceTargetType =
  (typeof GUIDANCE_TARGET_TYPE)[keyof typeof GUIDANCE_TARGET_TYPE];

export type GuidanceRuleCode =
  (typeof GUIDANCE_RULE_CODE)[keyof typeof GUIDANCE_RULE_CODE];

export type GuidanceSeverity =
  (typeof GUIDANCE_SEVERITY)[keyof typeof GUIDANCE_SEVERITY];

export interface StarterStepResponse {
  key: StarterStepKey | string;
  title: string;
  description: string;
  completed: boolean;
}

export interface StarterGuidelineResponse {
  projectId: string;
  dismissed: boolean;
  dismissedAt: string | null;
  completed: boolean;
  visible: boolean;
  completedStepsCount: number;
  totalStepsCount: number;
  steps: StarterStepResponse[];
}

export interface StarterGuidelineDismissResponse {
  projectId: string;
  userId: string;
  dismissed: boolean;
  dismissedAt: string;
}

export interface GuidanceRecommendationResponse {
  ruleCode: GuidanceRuleCode | string;
  severity: GuidanceSeverity | string;
  targetType: GuidanceTargetType | string;
  targetId: string;
  targetCode: string | null;
  targetTitle: string;
  title: string;
}

export interface DetectGuidanceResponse {
  projectId: string;
  healthy: boolean;
  activeWarningsCount: number;
  items: GuidanceRecommendationResponse[];
}

export interface GuidanceResponse {
  projectId: string;
  starter: StarterGuidelineResponse;
  detect: DetectGuidanceResponse;
}

export interface GuidanceQueryParams {
  scope?: GuidanceScope;
  entityId?: string;
}
