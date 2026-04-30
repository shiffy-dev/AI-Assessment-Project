export type StakeholderRouting = {
  recipients: string[];
};

export function routeToStakeholders(_briefing: any): StakeholderRouting {
  return {
    recipients: [],
  };
}
