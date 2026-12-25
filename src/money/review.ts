/** The review file the weekly task saves to Google Drive. Nothing from it is kept in this repo. */
export const REVIEW_FILE = 'review-look-ahead.json';

type Row = { id: string };
export type View = 'week' | 'month';
export type Review = {
  v: 1;
  brief: {
    refreshedAt: string;
    summary: Record<View, string>;
    ranges: Record<View, { from_: string; to: string }>;
    kpis?: (Row & { view: View; label: string; value: number; note: string })[];
    priorities?: (Row & { rank: number; text: string; why: string; due: string; link: string })[];
    upcoming?: (Row & { date: string; time?: string; text: string; kind: string; note?: string })[];
    items?: (Row & { type: string; date: string; text: string; detail?: string; link?: string })[];
    feedback?: (Row & { title: string; text: string })[];
    themes?: (Row & { name: string; week: number; month: number })[];
    weeks?: (Row & { name: string; n: number })[];
    long?: (Row & { name: string; m3: number; m6: number })[];
    longnotes?: (Row & { title: string; text: string })[];
    projects?: (Row & { name: string; text: string; asof?: string })[];
    history?: (Row & { date: string; text: string })[];
    money?: (Row & { label: string; value: string; asof: string; note: string })[];
  };
  wellbeing?: {
    updatedOn: string;
    areas: (Row & { name: string; summary: string; progress?: (Row & { date: string; text: string })[]; advice?: (Row & { text: string })[] })[];
  };
};

export const isReview = (x: unknown): x is Review => {
  const r = x as Review;
  return !!r && r.v === 1 && !!r.brief && typeof r.brief.refreshedAt === 'string' && !!r.brief.summary && !!r.brief.ranges?.week && !!r.brief.ranges?.month;
};

export const safeLink = (u?: string) => (u && u.startsWith('https://') ? u : undefined);

const API = 'https://www.googleapis.com/drive/v3/files';

/** Reads the newest copy that the signed-in person owns. Null means there is none. */
export async function fetchReview(token: string, get: typeof fetch = fetch): Promise<Review | null> {
  const headers = { Authorization: `Bearer ${token}` };
  const q = new URLSearchParams({
    q: `name = '${REVIEW_FILE}' and 'me' in owners and trashed = false`,
    orderBy: 'modifiedTime desc', pageSize: '1', fields: 'files(id)',
  });
  const list = await get(`${API}?${q}`, { headers });
  if (!list.ok) throw new Error(`${list.status}`);
  const id = (await list.json()).files?.[0]?.id;
  if (!id) return null;
  const file = await get(`${API}/${encodeURIComponent(id)}?alt=media`, { headers });
  if (!file.ok) throw new Error(`${file.status}`);
  const data = await file.json();
  if (!isReview(data)) throw new Error('format');
  return data;
}
