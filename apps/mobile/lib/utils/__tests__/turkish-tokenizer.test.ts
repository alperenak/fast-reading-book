import { PunctuationType } from '@fastread/shared';
import { tokenize } from '../turkish-tokenizer';

describe('Turkish Tokenizer', () => {
  describe('Basic tokenization', () => {
    it('should return empty array for empty input', () => {
      expect(tokenize('')).toEqual([]);
      expect(tokenize('   ')).toEqual([]);
      expect(tokenize(null as any)).toEqual([]);
    });

    it('should tokenize a simple sentence', () => {
      const tokens = tokenize('Merhaba dünya');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].cleaned_text).toBe('Merhaba');
      expect(tokens[1].cleaned_text).toBe('dünya');
    });

    it('should assign sequential indices', () => {
      const tokens = tokenize('Bir iki üç');
      expect(tokens[0].index).toBe(0);
      expect(tokens[1].index).toBe(1);
      expect(tokens[2].index).toBe(2);
    });
  });

  describe('Turkish abbreviations', () => {
    it('should recognize Dr. as abbreviation', () => {
      const tokens = tokenize('Dr. Mehmet');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].cleaned_text).toBe('Dr');
      expect(tokens[0].metadata.is_abbreviation).toBe(true);
    });

    it('should not treat abbreviation dot as sentence-ending', () => {
      const tokens = tokenize('Dr. Mehmet geldi.');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.NONE);
      expect(tokens[2].punctuation_after).toBe(PunctuationType.PERIOD);
    });

    it('should recognize Prof. as abbreviation', () => {
      const tokens = tokenize('Prof. Ayşe öğretmendi.');
      expect(tokens[0].metadata.is_abbreviation).toBe(true);
      expect(tokens[0].punctuation_after).toBe(PunctuationType.NONE);
    });

    it('should recognize common abbreviations (vb., bkz., vs., ör.)', () => {
      const tests = ['vb.', 'bkz.', 'vs.', 'ör.'];
      for (const abbr of tests) {
        const tokens = tokenize(`Kitaplar, defterler ${abbr} Hepsi burada.`);
        const abbrToken = tokens.find(t => t.raw_text === abbr);
        expect(abbrToken?.metadata.is_abbreviation).toBe(true);
        expect(abbrToken?.punctuation_after).toBe(PunctuationType.NONE);
      }
    });

    it('should not start new sentence after abbreviation', () => {
      const tokens = tokenize('Dr. Mehmet bugün geldi.');
      // Dr. is abbreviation, so Mehmet is NOT a sentence start (same paragraph)
      expect(tokens[0].metadata.is_abbreviation).toBe(true);
      expect(tokens[0].punctuation_after).toBe(PunctuationType.NONE);
    });
  });

  describe('Apostrophe handling (Turkish suffixes)', () => {
    it('should keep Türkiye\'de as single token', () => {
      const tokens = tokenize('Türkiye\'de yaşıyorum.');
      expect(tokens[0].cleaned_text).toBe('Türkiye\'de');
      expect(tokens).toHaveLength(2);
    });

    it('should keep Ali\'nin as single token', () => {
      const tokens = tokenize('Ali\'nin kitabı güzel.');
      expect(tokens[0].cleaned_text).toBe('Ali\'nin');
      expect(tokens).toHaveLength(3);
    });

    it('should keep 2023\'te as single token', () => {
      const tokens = tokenize('2023\'te başladı.');
      expect(tokens[0].cleaned_text).toBe('2023\'te');
    });

    it('should handle curly apostrophe (Türkiye\u2019de)', () => {
      const tokens = tokenize('Türkiye\u2019de yaşıyorum.');
      expect(tokens[0].cleaned_text).toBe('Türkiye\u2019de');
      expect(tokens).toHaveLength(2);
    });
  });

  describe('Number format handling', () => {
    it('should keep 1.500 as single number token (Turkish thousands separator)', () => {
      const tokens = tokenize('1.500 kişi geldi.');
      expect(tokens[0].cleaned_text).toBe('1.500');
      expect(tokens[0].metadata.is_number).toBe(true);
    });

    it('should keep 3,14 as single number token (Turkish decimal)', () => {
      const tokens = tokenize('Pi sayısı 3,14 olarak bilinir.');
      const piToken = tokens.find(t => t.cleaned_text === '3,14');
      expect(piToken).toBeDefined();
      expect(piToken!.metadata.is_number).toBe(true);
    });

    it('should handle currency symbols', () => {
      const tokens = tokenize('Fiyat ₺100 oldu.');
      const priceToken = tokens.find(t => t.cleaned_text === '₺100');
      expect(priceToken).toBeDefined();
      expect(priceToken!.metadata.is_number).toBe(true);
    });

    it('should handle percent', () => {
      const tokens = tokenize('Oran %45 olarak belirlendi.');
      const percentToken = tokens.find(t => t.cleaned_text === '%45');
      expect(percentToken).toBeDefined();
      expect(percentToken!.metadata.is_number).toBe(true);
    });

    it('should not treat number trailing dot as sentence-ending', () => {
      const tokens = tokenize('Toplam 1.500. Devam edelim.');
      // "1.500." - the cleaned version is "1.500", is_number = true
      const numToken = tokens.find(t => t.metadata.is_number);
      expect(numToken).toBeDefined();
    });
  });

  describe('Long word detection', () => {
    it('should flag words longer than 12 characters', () => {
      const tokens = tokenize('görüntüleyebileceklerimizden bahsediyordu.');
      expect(tokens[0].metadata.is_long_word).toBe(true);
    });

    it('should not flag short words', () => {
      const tokens = tokenize('kısa kelime');
      expect(tokens[0].metadata.is_long_word).toBe(false);
      expect(tokens[1].metadata.is_long_word).toBe(false);
    });

    it('should count Turkish multi-byte characters correctly', () => {
      // "öğretmenler" = 11 chars, not long
      const tokens = tokenize('öğretmenler');
      expect(tokens[0].metadata.char_count).toBe(11);
      expect(tokens[0].metadata.is_long_word).toBe(false);
    });

    it('should flag exactly 13+ character words', () => {
      // "başarısızlıklar" = 15 chars, long
      const tokens = tokenize('başarısızlıklar');
      expect(tokens[0].metadata.char_count).toBe(15);
      expect(tokens[0].metadata.is_long_word).toBe(true);
    });
  });

  describe('Em-dash and en-dash handling', () => {
    it('should split em-dash separated words into separate tokens', () => {
      const tokens = tokenize('kelime—başka');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].cleaned_text).toBe('kelime');
      expect(tokens[1].cleaned_text).toBe('başka');
    });

    it('should split en-dash separated words into separate tokens', () => {
      const tokens = tokenize('İstanbul–Ankara');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].cleaned_text).toBe('İstanbul');
      expect(tokens[1].cleaned_text).toBe('Ankara');
    });

    it('should handle em-dash with spaces', () => {
      const tokens = tokenize('kelime — başka');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].cleaned_text).toBe('kelime');
      expect(tokens[1].cleaned_text).toBe('başka');
    });
  });

  describe('Punctuation classification', () => {
    it('should detect period at end of sentence', () => {
      const tokens = tokenize('Güzel bir gün.');
      expect(tokens[tokens.length - 1].punctuation_after).toBe(PunctuationType.PERIOD);
    });

    it('should detect question mark', () => {
      const tokens = tokenize('Nasılsın?');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.QUESTION);
    });

    it('should detect exclamation mark', () => {
      const tokens = tokenize('Harika!');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.EXCLAMATION);
    });

    it('should detect comma', () => {
      const tokens = tokenize('Evet, doğru.');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.COMMA);
    });

    it('should detect semicolon', () => {
      const tokens = tokenize('Birinci; ikinci.');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.SEMICOLON);
    });

    it('should detect colon', () => {
      const tokens = tokenize('Konu: Türkçe');
      expect(tokens[0].punctuation_after).toBe(PunctuationType.COLON);
    });
  });

  describe('Paragraph handling', () => {
    it('should detect paragraph breaks', () => {
      const tokens = tokenize('İlk paragraf.\n\nİkinci paragraf.');
      const lastOfFirst = tokens.find(t => t.cleaned_text === 'paragraf' && t.index < 2);
      expect(lastOfFirst?.punctuation_after).toBe(PunctuationType.PARAGRAPH_BREAK);
    });

    it('should mark paragraph start tokens', () => {
      const tokens = tokenize('İlk paragraf.\n\nİkinci paragraf.');
      const secondParagraphStart = tokens.find(t => t.cleaned_text === 'İkinci');
      expect(secondParagraphStart?.metadata.is_paragraph_start).toBe(true);
    });

    it('should not mark first paragraph token as paragraph start', () => {
      const tokens = tokenize('İlk kelime.');
      expect(tokens[0].metadata.is_paragraph_start).toBe(false);
    });
  });

  describe('Special characters and quotes', () => {
    it('should clean leading and trailing quotes', () => {
      const tokens = tokenize('"Merhaba" dedi.');
      expect(tokens[0].cleaned_text).toBe('Merhaba');
    });

    it('should clean parentheses', () => {
      const tokens = tokenize('(bkz. sayfa)');
      // "bkz." is abbreviation, "sayfa)" cleaned to "sayfa"
      expect(tokens[1].cleaned_text).toBe('sayfa');
    });

    it('should handle guillemets (« »)', () => {
      const tokens = tokenize('«Kitap» okuyoruz.');
      expect(tokens[0].cleaned_text).toBe('Kitap');
    });
  });

  describe('Integration: combined rules', () => {
    it('should handle complex Turkish text correctly', () => {
      const text = 'Dr. Ahmet Türkiye\'de 1.500 kişiyle görüntüleyebileceklerimizden bahsetti.';
      const tokens = tokenize(text);

      // Dr. is abbreviation
      expect(tokens[0].metadata.is_abbreviation).toBe(true);
      expect(tokens[0].punctuation_after).toBe(PunctuationType.NONE);

      // Türkiye'de is single token
      const turkiyeToken = tokens.find(t => t.cleaned_text.startsWith('Türkiye'));
      expect(turkiyeToken).toBeDefined();

      // 1.500 is number
      const numToken = tokens.find(t => t.cleaned_text === '1.500');
      expect(numToken?.metadata.is_number).toBe(true);

      // görüntüleyebileceklerimizden is long word
      const longToken = tokens.find(t => t.cleaned_text === 'görüntüleyebileceklerimizden');
      expect(longToken?.metadata.is_long_word).toBe(true);

      // Last token has period
      expect(tokens[tokens.length - 1].punctuation_after).toBe(PunctuationType.PERIOD);
    });
  });
});
