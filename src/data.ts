import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query,
  setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, ensureSignedIn, storage } from './firebase';
import { DEFAULT_MEMBERS } from './defaultMembers';
import { AnnalEntry, EventMember, GameEvent, LIMIT, Member } from './types';

const clamp = (v: number) => Math.max(-LIMIT, Math.min(LIMIT, v));
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ---------- Default roster (the members offered when making a new event) ----------

export async function loadRoster(): Promise<Member[]> {
  await ensureSignedIn();
  const snap = await getDocs(collection(db, 'roster'));
  if (snap.empty) {
    const batch = writeBatch(db);
    DEFAULT_MEMBERS.forEach((m, i) => batch.set(doc(db, 'roster', m.id), { ...m, order: i }));
    await batch.commit();
    return DEFAULT_MEMBERS;
  }
  return snap.docs
    .map((d) => d.data() as Member & { order?: number })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(({ id, name, photo }) => ({ id, name, photo }));
}

export async function saveRosterMember(m: Member, order: number) {
  await ensureSignedIn();
  await setDoc(doc(db, 'roster', m.id), { ...m, order });
}

export async function deleteRosterMember(id: string) {
  await ensureSignedIn();
  await deleteDoc(doc(db, 'roster', id));
}

// ---------- Photos ----------

/** Upload a locally picked photo to Storage and return its download URL. Leaves URLs/defaults alone. */
export async function uploadPhotoIfLocal(photo: string): Promise<string> {
  if (photo.startsWith('default:') || photo.startsWith('http')) return photo;
  await ensureSignedIn();
  const blob = await (await fetch(photo)).blob();
  const r = ref(storage, `photos/${newId()}.jpg`);
  await uploadBytes(r, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(r);
}

// ---------- Events ----------

export async function createEvent(name: string, members: Member[]): Promise<string> {
  await ensureSignedIn();
  const eventMembers: EventMember[] = members.map((m) => ({ ...m, x: 0, y: 0 }));
  const r = await addDoc(collection(db, 'events'), {
    name, createdAt: Date.now(), members: eventMembers,
  });
  return r.id;
}

export async function listEvents(): Promise<GameEvent[]> {
  await ensureSignedIn();
  const snap = await getDocs(query(collection(db, 'events'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GameEvent, 'id'>) }));
}

export async function deleteEvent(id: string) {
  await ensureSignedIn();
  const annals = await getDocs(collection(db, 'events', id, 'annals'));
  const batch = writeBatch(db);
  annals.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(db, 'events', id));
  await batch.commit();
}

export function watchEvent(id: string, cb: (e: GameEvent | null) => void) {
  return onSnapshot(doc(db, 'events', id), (d) =>
    cb(d.exists() ? { id: d.id, ...(d.data() as Omit<GameEvent, 'id'>) } : null));
}

export function watchAnnals(eventId: string, cb: (a: AnnalEntry[]) => void) {
  return onSnapshot(
    query(collection(db, 'events', eventId, 'annals'), orderBy('createdAt', 'desc')),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnalEntry, 'id'>) }))),
  );
}

async function addAnnal(eventId: string, entry: Omit<AnnalEntry, 'id' | 'createdAt'>) {
  await addDoc(collection(db, 'events', eventId, 'annals'), { ...entry, createdAt: Date.now() });
}

async function readMembers(eventId: string): Promise<EventMember[]> {
  const d = await getDoc(doc(db, 'events', eventId));
  return (d.data()?.members ?? []) as EventMember[];
}

/** Move a member on the compass and record it in the annals. */
export async function moveMember(eventId: string, memberId: string, dx: number, dy: number, description: string) {
  await ensureSignedIn();
  const members = await readMembers(eventId);
  const m = members.find((x) => x.id === memberId);
  if (!m) return;
  m.x = clamp(m.x + dx);
  m.y = clamp(m.y + dy);
  await updateDoc(doc(db, 'events', eventId), { members });
  await addAnnal(eventId, { kind: 'move', memberName: m.name, dx, dy, x: m.x, y: m.y, description });
}

/** Add or update a member of an event (keeps their position when editing). */
export async function upsertEventMember(eventId: string, member: Member) {
  await ensureSignedIn();
  const members = await readMembers(eventId);
  const existing = members.find((m) => m.id === member.id);
  if (existing) {
    const oldName = existing.name;
    existing.name = member.name;
    existing.photo = member.photo;
    await updateDoc(doc(db, 'events', eventId), { members });
    await addAnnal(eventId, {
      kind: 'member', memberName: member.name,
      description: oldName !== member.name ? `Renamed from ${oldName}` : 'Member details edited',
    });
  } else {
    members.push({ ...member, x: 0, y: 0 });
    await updateDoc(doc(db, 'events', eventId), { members });
    await addAnnal(eventId, { kind: 'member', memberName: member.name, description: 'Joined the event' });
  }
}

export async function removeEventMember(eventId: string, memberId: string) {
  await ensureSignedIn();
  const members = await readMembers(eventId);
  const gone = members.find((m) => m.id === memberId);
  await updateDoc(doc(db, 'events', eventId), { members: members.filter((m) => m.id !== memberId) });
  if (gone) await addAnnal(eventId, { kind: 'member', memberName: gone.name, description: 'Removed from the event' });
}
