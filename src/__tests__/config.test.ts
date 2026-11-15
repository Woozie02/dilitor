import {
  serializeSet,
  deserializeSet,
  HISTORY_CAP,
  PAGE_SIZE,
  SWIPE_THRESHOLD,
  BATCH_DELETE_CHUNK_SIZE,
} from '../constants/config';

describe('Serialization Helpers (Gap 5 Resolution)', () => {
  it('correctly serializes a Set of string IDs to a JSON string array', () => {
    const originalSet = new Set(['photo_1', 'photo_2', 'video_3']);
    const serialized = serializeSet(originalSet);

    expect(typeof serialized).toBe('string');
    const parsed = JSON.parse(serialized);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toEqual(['photo_1', 'photo_2', 'video_3']);
  });

  it('correctly deserializes a valid JSON array into a Set<string>', () => {
    const raw = JSON.stringify(['id_a', 'id_b', 'id_c']);
    const restored = deserializeSet(raw);

    expect(restored instanceof Set).toBe(true);
    expect(restored.size).toBe(3);
    expect(restored.has('id_a')).toBe(true);
    expect(restored.has('id_b')).toBe(true);
    expect(restored.has('id_c')).toBe(true);
  });

  it('handles null, undefined, and empty inputs gracefully without throwing', () => {
    expect(deserializeSet(null).size).toBe(0);
    expect(deserializeSet(undefined).size).toBe(0);
    expect(deserializeSet('').size).toBe(0);
  });

  it('handles corrupt JSON gracefully by returning an empty Set', () => {
    expect(deserializeSet('{not_an_array}').size).toBe(0);
    expect(deserializeSet('invalid_json_string').size).toBe(0);
  });
});

describe('System Configuration Constants', () => {
  it('defines safe bounded history and batch size constants', () => {
    expect(HISTORY_CAP).toBe(50);
    expect(PAGE_SIZE).toBe(30);
    expect(SWIPE_THRESHOLD).toBe(0.30);
    expect(BATCH_DELETE_CHUNK_SIZE).toBe(150);
  });
});
