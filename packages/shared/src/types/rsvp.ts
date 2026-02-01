export enum PunctuationType {
  NONE = 'none',
  COMMA = 'comma',
  PERIOD = 'period',
  QUESTION = 'question',
  EXCLAMATION = 'exclamation',
  COLON = 'colon',
  SEMICOLON = 'semicolon',
  PARAGRAPH_BREAK = 'paragraph_break',
}

export interface TokenMetadata {
  is_abbreviation: boolean;
  is_number: boolean;
  is_long_word: boolean;
  is_paragraph_start: boolean;
  char_count: number;
}

export interface RSVPToken {
  index: number;
  raw_text: string;
  cleaned_text: string;
  punctuation_after: PunctuationType;
  metadata: TokenMetadata;
}

export interface RSVPConfig {
  wpm: number;
  font_size: number;
  font_family: string;
  orp_color: string;
  background_color: string;
  text_color: string;
  show_progress: boolean;
  haptic_feedback: boolean;
}

export interface RSVPState {
  current_index: number;
  total_tokens: number;
  is_playing: boolean;
  is_paused: boolean;
  speed: number;
  elapsed_time: number;
  progress: number;
}
