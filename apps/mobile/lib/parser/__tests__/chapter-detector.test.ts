import { detectChapters, splitAtPosition } from '../chapter-detector';

describe('Chapter Detector', () => {
  describe('detectChapters', () => {
    it('should return empty array for empty input', () => {
      expect(detectChapters('')).toEqual([]);
      expect(detectChapters('   ')).toEqual([]);
    });

    it('should return single chapter when no headings found', () => {
      const text = 'Bu bir test metnidir. Birden fazla cümle içerir ama bölüm başlığı yoktur.';
      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(1);
      expect(chapters[0].title).toBe('Bölüm 1');
      expect(chapters[0].text).toBe(text);
    });

    it('should detect "Bölüm 1: Giriş" pattern', () => {
      const text = [
        'Bölüm 1: Giriş',
        'Bu birinci bölümün içeriğidir. Oldukça uzun bir metin olabilir.',
        '',
        'Bölüm 2: Gelişme',
        'Bu ikinci bölümün içeriğidir. Daha fazla bilgi içerir.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(2);
      expect(chapters[0].title).toBe('Bölüm 1: Giriş');
      expect(chapters[1].title).toBe('Bölüm 2: Gelişme');
    });

    it('should detect "BÖLÜM" uppercase pattern', () => {
      const text = [
        'BÖLÜM 1',
        'İçerik burada başlar ve devam eder.',
        '',
        'BÖLÜM 2',
        'İkinci bölümün içeriği de burada bulunur.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(2);
      expect(chapters[0].title).toBe('BÖLÜM 1');
    });

    it('should detect roman numeral headings', () => {
      const text = [
        'I. Birinci Bölüm',
        'İçerik metni burada yer alır ve okuyucuya bilgi verir.',
        '',
        'II. İkinci Bölüm',
        'İkinci kısımda daha fazla detay bulunmaktadır.',
        '',
        'III. Üçüncü Bölüm',
        'Son bölümde sonuçlar ele alınır ve değerlendirilir.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(3);
      expect(chapters[0].title).toBe('I. Birinci Bölüm');
      expect(chapters[1].title).toBe('II. İkinci Bölüm');
      expect(chapters[2].title).toBe('III. Üçüncü Bölüm');
    });

    it('should detect "Chapter X" English headings', () => {
      const text = [
        'Chapter 1: Introduction',
        'This is the first chapter content with some detail.',
        '',
        'Chapter 2: Main Body',
        'This is the second chapter with more information.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(2);
      expect(chapters[0].title).toBe('Chapter 1: Introduction');
    });

    it('should detect numbered headings (1., 2.)', () => {
      const text = [
        '1. Giriş Bölümü',
        'İlk bölüm içeriği birçok konuyu kapsamaktadır.',
        '',
        '2. Ana Konu',
        'İkinci bölüm daha detaylı bilgiler sunar ve açıklar.',
        '',
        '3. Sonuç',
        'Son bölümde değerlendirme yapılır ve öneriler verilir.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(3);
      expect(chapters[0].title).toBe('1. Giriş Bölümü');
    });

    it('should detect all-caps lines as headings', () => {
      const text = [
        'GİRİŞ',
        'Giriş bölümünün içeriği burada yer almakta ve okuyucuya temel bilgiler sunmaktadır.',
        '',
        'ANA KONU',
        'Ana konunun detaylı açıklaması bu bölümde sunulmaktadır.',
        '',
        'SONUÇ',
        'Sonuç bölümünde genel değerlendirmeler yapılmaktadır.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters.length).toBeGreaterThanOrEqual(3);
    });

    it('should detect "Giriş", "Önsöz", "Sonuç" as special headings', () => {
      const text = [
        'Önsöz',
        'Yazarın önsöz metni burada bulunur ve kitabı tanıtır.',
        '',
        'Bölüm 1: Konu',
        'Birinci bölüm içeriği oldukça detaylı ve kapsamlıdır.',
        '',
        'Sonuç',
        'Sonuç bölümünde kitabın genel değerlendirmesi yapılır.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters.length).toBeGreaterThanOrEqual(3);
    });

    it('should create intro chapter for text before first heading', () => {
      const text = [
        'Bu kitap hakkında genel bilgi veren bir giriş paragrafıdır. Kitabın amacı ve kapsamı burada açıklanmaktadır.',
        '',
        'Bölüm 1: Başlangıç',
        'İlk bölümün içeriği burada başlar ve okuyucuyu konuya hazırlar.',
      ].join('\n');

      const chapters = detectChapters(text);
      // Should have intro + chapter 1
      expect(chapters.length).toBeGreaterThanOrEqual(2);
      expect(chapters[0].title).toBe('Giriş');
    });

    it('should calculate word counts correctly for each chapter', () => {
      const text = [
        'Bölüm 1',
        'bir iki üç dört beş',
        '',
        'Bölüm 2',
        'altı yedi sekiz',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters).toHaveLength(2);
      // "Bölüm 1" + "bir iki üç dört beş" = 7 words
      expect(chapters[0].wordCount).toBe(7);
      // "Bölüm 2" + "altı yedi sekiz" = 5 words
      expect(chapters[1].wordCount).toBe(5);
    });

    it('should detect chapters from large gaps (3+ blank lines)', () => {
      const text = [
        'Birinci bölüm metni burada başlıyor. Oldukça detaylı bir içerik sunmaktadır.',
        '',
        '',
        '',
        'İkinci bölüm metni burada başlıyor. Farklı bir konu işlenmektedir.',
      ].join('\n');

      const chapters = detectChapters(text);
      expect(chapters.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('splitAtPosition', () => {
    it('should split text at given position', () => {
      const text = 'Birinci kısım. İkinci kısım.';
      const pos = text.indexOf('İkinci');
      const [first, second] = splitAtPosition(text, pos);

      expect(first.text).toBe('Birinci kısım.');
      expect(second.text).toBe('İkinci kısım.');
    });

    it('should use provided titles', () => {
      const text = 'Bir metin parçası. Başka bir metin.';
      const [first, second] = splitAtPosition(text, 19, 'Başlık A', 'Başlık B');

      expect(first.title).toBe('Başlık A');
      expect(second.title).toBe('Başlık B');
    });

    it('should calculate word counts for both parts', () => {
      const text = 'bir iki üç. dört beş altı yedi.';
      const pos = text.indexOf('dört');
      const [first, second] = splitAtPosition(text, pos);

      expect(first.wordCount).toBe(3);
      expect(second.wordCount).toBe(4);
    });

    it('should handle position at start', () => {
      const text = 'Tüm metin buradadır.';
      const [first, second] = splitAtPosition(text, 0);

      expect(first.text).toBe('');
      expect(second.text).toBe('Tüm metin buradadır.');
    });

    it('should handle position at end', () => {
      const text = 'Tüm metin buradadır.';
      const [first, second] = splitAtPosition(text, text.length);

      expect(first.text).toBe('Tüm metin buradadır.');
      expect(second.text).toBe('');
    });

    it('should clamp position to text bounds', () => {
      const text = 'Kısa metin.';
      const [first, second] = splitAtPosition(text, 999);

      expect(first.text).toBe('Kısa metin.');
      expect(second.text).toBe('');
    });
  });
});
