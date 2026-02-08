import { RSVPToken } from '@fastread/shared';
import { tokenize } from '../utils/turkish-tokenizer';

export function tokenizeText(text: string): RSVPToken[] {
  return tokenize(text);
}
