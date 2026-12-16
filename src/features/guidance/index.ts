export {
  DetectGuidanceWidget,
  GuidanceFloatingWidget,
  StarterGuidelineWidget,
  type GuidanceFloatingWidgetProps,
} from "./components";
export { useDismissStarterGuideline, useProjectGuidance } from "./hooks";
export {
  isStarterHelpOpened,
  markStarterHelpOpened,
} from "./services/starterHelpStorage";
export {
  GUIDANCE_RULE_CODE,
  GUIDANCE_SCOPE,
  GUIDANCE_SEVERITY,
  GUIDANCE_TARGET_TYPE,
  STARTER_STEP,
} from "./types";
export type {
  DetectGuidanceResponse,
  GuidanceQueryParams,
  GuidanceRecommendationResponse,
  GuidanceResponse,
  GuidanceRuleCode,
  GuidanceScope,
  GuidanceSeverity,
  GuidanceTargetType,
  StarterGuidelineDismissResponse,
  StarterGuidelineResponse,
  StarterStepKey,
  StarterStepResponse,
} from "./types";
