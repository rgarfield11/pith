export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      sessions: {
        Row: {
          id: string;
          user_id: string;
          topic: string;
          category: string;
          duration_seconds: number;
          score: number;
          letter_grade: LetterGrade;
          transcript: string;
          fluff_events: FluffEvent[];
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['sessions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['sessions']['Insert']>;
      };
      fluff_words: {
        Row: {
          id: string;
          user_id: string | null;
          word: string;
          is_default: boolean;
        };
        Insert: Omit<Database['public']['Tables']['fluff_words']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['fluff_words']['Insert']>;
      };
      topics: {
        Row: {
          id: string;
          category: TopicCategory;
          text: string;
        };
        Insert: Omit<Database['public']['Tables']['topics']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['topics']['Insert']>;
      };
    };
  };
}

export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export type TopicCategory =
  | 'business'
  | 'storytelling'
  | 'current_events'
  | 'persuasion'
  | 'impromptu';

export interface FluffEvent {
  word: string;
  timestamp_seconds: number;
  transcript_segment: string;
}
