import type { FluffEvent, LetterGrade } from '@/types';

export const DEFAULT_FLUFF_WORDS = [
  'um', 'uh', 'like', 'you know', 'basically', 'literally',
  'actually', 'right', 'so', 'kind of', 'sort of', 'i mean',
];

const DEDUCTION_PER_FLUFF = 3;
const FREQUENCY_THRESHOLD_PER_MINUTE = 2;
const FREQUENCY_DEDUCTION = 5;

export function detectFluffEvents(
  transcript: string,
  timestamps: WordTimestamp[],
  fluffWords: string[],
): FluffEvent[] {
  const events: FluffEvent[] = [];
  const lower = transcript.toLowerCase();

  for (const fluff of fluffWords) {
    let searchFrom = 0;
    while (true) {
      const idx = lower.indexOf(fluff, searchFrom);
      if (idx === -1) break;

      const wordTimestamp = findClosestTimestamp(timestamps, idx, transcript);
      const segment = extractSegment(transcript, idx, fluff.length);

      events.push({
        word: fluff,
        timestamp_seconds: wordTimestamp,
        transcript_segment: segment,
      });

      searchFrom = idx + fluff.length;
    }
  }

  return events.sort((a, b) => a.timestamp_seconds - b.timestamp_seconds);
}

export function calculateScore(
  fluffEvents: FluffEvent[],
  durationSeconds: number,
): number {
  const base = 100;
  const rawDeduction = fluffEvents.length * DEDUCTION_PER_FLUFF;

  const durationMinutes = Math.max(durationSeconds / 60, 0.5);
  const frequencyPerMinute = fluffEvents.length / durationMinutes;
  const frequencyDeduction =
    frequencyPerMinute > FREQUENCY_THRESHOLD_PER_MINUTE ? FREQUENCY_DEDUCTION : 0;

  return Math.max(0, base - rawDeduction - frequencyDeduction);
}

export function scoreToLetterGrade(score: number): LetterGrade {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  charOffset: number;
}

function findClosestTimestamp(
  timestamps: WordTimestamp[],
  charOffset: number,
  transcript: string,
): number {
  if (timestamps.length === 0) return 0;

  const wordsBeforeOffset = transcript.slice(0, charOffset).split(/\s+/).length - 1;
  const clamped = Math.min(wordsBeforeOffset, timestamps.length - 1);
  return timestamps[clamped]?.start ?? 0;
}

function extractSegment(transcript: string, idx: number, fluffLen: number): string {
  const sentenceStart = Math.max(0, transcript.lastIndexOf('.', idx) + 1);
  const sentenceEnd = transcript.indexOf('.', idx + fluffLen);
  const end = sentenceEnd === -1 ? transcript.length : sentenceEnd + 1;
  return transcript.slice(sentenceStart, end).trim();
}
