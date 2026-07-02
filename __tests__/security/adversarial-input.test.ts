import { isSafeInAppRoute, resolveNotificationRoute } from '@/shared/utils/safe-route';
import { parseNotificationList, parseNotificationRow } from '@/shared/utils/safe-api';
import {
  parseBoundedNumber,
  sanitizeName,
  sanitizeText,
  validateIsoDateField,
  validatePersonName,
} from '@/shared/utils/input-safety';

const XSS_PAYLOAD = '<script>alert("xss")</script>';
const SQL_PAYLOAD = "'; DROP TABLE children; --";
const EMOJI_NAME = '👶'.repeat(40);
const LONG_NAME = 'A'.repeat(500);

describe('adversarial route handling', () => {
  it('rejects prefix bypass routes', () => {
    expect(isSafeInAppRoute('/(app)/settings-evil')).toBe(false);
    expect(isSafeInAppRoute('/(app)/coach../../secret')).toBe(false);
    expect(resolveNotificationRoute('/(app)/settings/profile')).toBe('/(app)/settings/profile');
  });

  it('rejects javascript and external schemes', () => {
    expect(resolveNotificationRoute('javascript:alert(1)')).toBeUndefined();
    expect(resolveNotificationRoute('https://evil.test/(app)/child')).toBeUndefined();
  });
});

describe('adversarial API payloads', () => {
  it('drops null and corrupted notification rows', () => {
    expect(parseNotificationRow(null)).toBeNull();
    expect(parseNotificationRow({})).toBeNull();
    expect(parseNotificationRow({ id: '   ' })).toBeNull();
  });

  it('sanitizes unexpected notification fields', () => {
    const row = parseNotificationRow({
      id: 'n-1',
      title: XSS_PAYLOAD,
      body: SQL_PAYLOAD,
      type: 'not-a-real-type',
      created_at: null,
      is_read: 'yes',
      action_url: '/(app)/settings-evil',
    });

    expect(row?.title).toContain('script');
    expect(row?.body).toContain('DROP TABLE');
    expect(row?.category).toBe('milestone');
    expect(row?.createdAt).toBeTruthy();
    expect(row?.route).toBeUndefined();
  });

  it('parses mixed valid and invalid list items', () => {
    const list = parseNotificationList([
      { id: 'a', title: 'Hi', body: 'Body', type: 'coach', created_at: '2026-01-01', is_read: false },
      null,
      { id: '', title: 'Bad' },
    ]);
    expect(list).toHaveLength(1);
    expect(list[0]?.id).toBe('a');
  });
});

describe('adversarial form input', () => {
  it('rejects invalid ISO dates including impossible dates', () => {
    expect(validateIsoDateField('2024-02-30')).toMatch(/not valid/i);
    expect(validateIsoDateField('9999-99-99')).toMatch(/not valid|format/i);
    expect(validateIsoDateField('')).toMatch(/required/i);
  });

  it('rejects NaN and out-of-range numbers', () => {
    expect(parseBoundedNumber('not-a-number', { min: 1, max: 10 }).status).toBe('invalid');
    expect(parseBoundedNumber('NaN', { min: 1, max: 10 }).status).toBe('invalid');
    expect(parseBoundedNumber('Infinity', { min: 1, max: 10 }).status).toBe('invalid');
    expect(parseBoundedNumber('999', { min: 1, max: 10 }).status).toBe('invalid');
    expect(parseBoundedNumber('', { min: 1, max: 10 }).status).toBe('empty');
  });

  it('caps extremely long and emoji-heavy names', () => {
    expect(validatePersonName('   ')).toBeTruthy();
    expect(sanitizeName(LONG_NAME).length).toBeLessThanOrEqual(80);
    expect(sanitizeName(EMOJI_NAME).length).toBeLessThanOrEqual(80);
    expect(sanitizeName("Baby\0Hidden")).not.toContain('\0');
  });

  it('strips control characters from free text', () => {
    const dirty = `Hello\u0000${XSS_PAYLOAD}`;
    const clean = sanitizeText(dirty, 200);
    expect(clean).not.toContain('\0');
    expect(clean.length).toBeLessThanOrEqual(200);
  });
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { useCommunityStore } from '@/features/community/stores/community-store';
import { useCoachStore } from '@/features/coach/stores/coach-store';

describe('adversarial store mutations', () => {
  beforeEach(() => {
    useCommunityStore.setState({ posts: [], comments: [] });
    useCoachStore.setState({ sessions: [], messages: [] });
  });

  it('ignores comments on missing posts', () => {
    useCommunityStore.getState().addComment('missing-post', SQL_PAYLOAD);
    expect(useCommunityStore.getState().comments).toHaveLength(0);
  });

  it('prevents like counts from going negative', () => {
    useCommunityStore.setState({
      posts: [
        {
          id: 'p1',
          author: 'Mom',
          authorId: 'me',
          isAnonymous: false,
          content: 'Hi',
          category: 'newborn',
          likes: 0,
          likedByMe: true,
          commentCount: 0,
          createdAt: new Date().toISOString(),
          savedByMe: false,
        },
      ],
      comments: [],
    });

    useCommunityStore.getState().toggleLike('p1');
    expect(useCommunityStore.getState().posts[0]?.likes).toBe(0);
  });

  it('rejects empty coach messages', () => {
    useCoachStore.getState().createSession('Test');
    const sessionId = useCoachStore.getState().sessions[0]?.id;
    expect(sessionId).toBeTruthy();
    expect(() => useCoachStore.getState().sendMessage(sessionId!, '   ')).toThrow();
  });

  it('caps XSS-heavy coach messages', () => {
    const sessionId = useCoachStore.getState().createSession('Test');
    const payload = XSS_PAYLOAD.repeat(200);
    useCoachStore.getState().sendMessage(sessionId, payload);
    const msg = useCoachStore.getState().messages.find((m) => m.role === 'user');
    expect(msg?.content.length).toBeLessThanOrEqual(4000);
  });
});
