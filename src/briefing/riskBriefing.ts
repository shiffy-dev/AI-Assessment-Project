export type RiskBriefing = {
  summary: string;
  items: any[];
};

export function generateRiskBriefing(_diff: any, _contradictions: any): RiskBriefing {
  return {
    summary: "",
    items: [],
  };
}
