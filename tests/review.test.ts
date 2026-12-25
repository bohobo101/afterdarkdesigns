import { describe, expect, it } from 'vitest';
import { fetchReview, isReview, safeLink } from '../src/money/review';

const good = { v: 1, brief: { refreshedAt: '2030-01-01T00:00:00Z', summary: { week: 'a', month: 'b' }, ranges: { week: { from_: '2030-01-01', to: '2030-01-07' }, month: { from_: '2030-01-01', to: '2030-01-31' } } } };
const reply = (body: unknown, status = 200) => ({ ok: status < 300, status, json: async () => body }) as Response;

describe('review file', () => {
  it('accepts the review shape only', () => {
    expect(isReview(good)).toBe(true);
    expect(isReview({ v: 1 })).toBe(false);
  });
  it('only links to https', () => {
    expect(safeLink('javascript:alert(1)')).toBeUndefined();
    expect(safeLink('https://example.com')).toBe('https://example.com');
  });
  it('returns null when Drive has no file', async () => {
    expect(await fetchReview('t', (async () => reply({ files: [] })) as typeof fetch)).toBeNull();
  });
  it('asks for the owner’s newest file, then reads it', async () => {
    const urls: string[] = [];
    const get = (async (u: string) => { urls.push(u); return reply(urls.length === 1 ? { files: [{ id: 'abc' }] } : good); }) as unknown as typeof fetch;
    expect(await fetchReview('t', get)).toEqual(good);
    expect(decodeURIComponent(urls[0])).toContain("'me'+in+owners");
    expect(urls[1]).toContain('/abc?alt=media');
  });
  it('reports the status when Drive refuses', async () => {
    await expect(fetchReview('t', (async () => reply({}, 403)) as typeof fetch)).rejects.toThrow('403');
  });
});
