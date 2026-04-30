export type CrossDocumentIssue = {
  section_id: string;
  issue: string;
};

export function runCrossDocumentCheck(_sections: any[]): CrossDocumentIssue[] {
  return [];
}
