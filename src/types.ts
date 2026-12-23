export type Member = {
  id: string;
  name: string;
  /** "default:<n>" for a bundled picture, otherwise a download URL (or local URI before upload). */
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
  memberName: string;
  dx?: number;
  dy?: number;
  x?: number;
  y?: number;
  description: string;
};

/** The compass runs from -LIMIT to +LIMIT on both axes. */
export const LIMIT = 10;
