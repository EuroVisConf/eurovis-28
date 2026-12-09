export type ContentState = 'draft' | 'scheduled' | 'published';

interface StatefulContent {
  state: ContentState;
  expected?: string;
  nextAction?: { label: string; href: string };
}

export function isProductionVisible(state: ContentState): boolean {
  return state !== 'draft';
}

export function assertScheduledMetadata(content: StatefulContent): void {
  if (content.state !== 'scheduled') return;
  if (!content.expected)
    throw new Error('Scheduled content needs an expected publication period.');
  if (!content.nextAction)
    throw new Error('Scheduled content needs a next action.');
}
