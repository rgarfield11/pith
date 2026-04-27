import {
  calculateScore,
  scoreToLetterGrade,
  detectFluffEvents,
} from '@/lib/scoring';
import type { WordTimestamp } from '@/lib/scoring';

const noTimestamps: WordTimestamp[] = [];

describe('calculateScore', () => {
  it('returns 100 when there are no fluff events', () => {
    expect(calculateScore([], 60)).toBe(100);
  });

  it('deducts 3 points per fluff event', () => {
    const events = Array.from({ length: 5 }, (_, i) => ({
      word: 'um',
      timestamp_seconds: i * 10,
      transcript_segment: 'I um said something.',
    }));
    expect(calculateScore(events, 300)).toBe(85);
  });

  it('applies frequency penalty when fluff exceeds 2 per minute', () => {
    const events = Array.from({ length: 6 }, (_, i) => ({
      word: 'like',
      timestamp_seconds: i * 5,
      transcript_segment: 'It was like really good.',
    }));
    // 6 events in 1 minute = 6/min > threshold → extra -5
    // 100 - (6 * 3) - 5 = 77
    expect(calculateScore(events, 60)).toBe(77);
  });

  it('never returns below 0', () => {
    const events = Array.from({ length: 50 }, (_, i) => ({
      word: 'um',
      timestamp_seconds: i,
      transcript_segment: 'um',
    }));
    expect(calculateScore(events, 60)).toBe(0);
  });
});

describe('scoreToLetterGrade', () => {
  it.each([
    [100, 'A'],
    [90, 'A'],
    [89, 'B'],
    [80, 'B'],
    [79, 'C'],
    [70, 'C'],
    [69, 'D'],
    [60, 'D'],
    [59, 'F'],
    [0, 'F'],
  ])('score %i → grade %s', (score, grade) => {
    expect(scoreToLetterGrade(score)).toBe(grade);
  });
});

describe('detectFluffEvents', () => {
  it('detects a single fluff word', () => {
    const transcript = 'I um went to the store.';
    const events = detectFluffEvents(transcript, noTimestamps, ['um']);
    expect(events).toHaveLength(1);
    expect(events[0].word).toBe('um');
  });

  it('detects multiple occurrences of the same word', () => {
    const transcript = 'Like I said, like totally.';
    const events = detectFluffEvents(transcript, noTimestamps, ['like']);
    expect(events).toHaveLength(2);
  });

  it('is case-insensitive', () => {
    const transcript = 'UM, that is correct.';
    const events = detectFluffEvents(transcript, noTimestamps, ['um']);
    expect(events).toHaveLength(1);
  });

  it('captures the surrounding sentence as transcript_segment', () => {
    const transcript = 'First sentence. I um paused here. Last sentence.';
    const events = detectFluffEvents(transcript, noTimestamps, ['um']);
    expect(events[0].transcript_segment).toBe('I um paused here.');
  });

  it('returns empty array when no fluff words present', () => {
    const transcript = 'This is a perfectly clean speech.';
    const events = detectFluffEvents(transcript, noTimestamps, ['um', 'like']);
    expect(events).toHaveLength(0);
  });

  it('returns events sorted by timestamp', () => {
    const timestamps: WordTimestamp[] = [
      { word: 'i', start: 0, end: 0.3, charOffset: 0 },
      { word: 'like', start: 0.5, end: 0.9, charOffset: 2 },
      { word: 'went', start: 1.0, end: 1.4, charOffset: 7 },
      { word: 'um', start: 2.0, end: 2.3, charOffset: 12 },
    ];
    const transcript = 'I like went um there.';
    const events = detectFluffEvents(transcript, timestamps, ['like', 'um']);
    expect(events[0].word).toBe('like');
    expect(events[1].word).toBe('um');
  });
});
