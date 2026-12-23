export type Member = {
  id: string;
  name: string;
  /** "default:<n>" for a bundled picture, otherwise a small JPEG data URI stored in Firestore. */
  photo: string;
};

export type EventMember = Member & { x: number; y: number };

export type GameEvent = {
  id: string;
  name: string;
  createdAt: number;
  members: EventMember[];
};

export type AnnalEntry = {
  id: string;
  createdAt: number;
  kind: 'move' | 'member';
  /** Set on entries written since replays were added; older ones are matched by name. */
  memberId?: string;
  memberName: string;
  dx?: number;
  dy?: number;
  x?: number;
  y?: number;
  description: string;
};

/** The compass runs from -LIMIT to +LIMIT on both axes. */
export const LIMIT = 10;
