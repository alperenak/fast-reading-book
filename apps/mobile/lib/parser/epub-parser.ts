import * as FileSystem from 'expo-file-system';
import JSZip from 'jszip';
import {
  ParsedDocument,
  ParsedPage,
  ParseProgressCallback,
  ParseError,
  PARSE_ERRORS,
  MAX_FILE_SIZE_BYTES,
} from './types';

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

function htmlToText(html: string): string {
  return html
    // Remove scripts and styles
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // Convert block elements to newlines
    .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    // Remove all remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // Decode common HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#\d+;/g, '')
    // Clean whitespace
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

interface OPFMetadata {
  title: string | null;
  author: string | null;
  language: string | null;
}

interface SpineItem {
  id: string;
  href: string;
}

function parseOPF(opfXml: string, opfDir: string): { metadata: OPFMetadata; spine: SpineItem[] } {
  // Extract metadata
  const titleMatch = opfXml.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i);
  const authorMatch = opfXml.match(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i);
  const langMatch = opfXml.match(/<dc:language[^>]*>([\s\S]*?)<\/dc:language>/i);

  const metadata: OPFMetadata = {
    title: titleMatch?.[1]?.trim() || null,
    author: authorMatch?.[1]?.trim() || null,
    language: langMatch?.[1]?.trim() || null,
  };

  // Build manifest map: id -> href
  const manifest = new Map<string, string>();
  const itemRegex = /<item\s[^>]*id="([^"]*)"[^>]*href="([^"]*)"[^>]*>/gi;
  let itemMatch;
  while ((itemMatch = itemRegex.exec(opfXml)) !== null) {
    const href = itemMatch[2];
    // Resolve relative path from OPF directory
    const fullPath = opfDir ? `${opfDir}/${href}` : href;
    manifest.set(itemMatch[1], fullPath);
  }

  // Parse spine for reading order
  const spine: SpineItem[] = [];
  const spineRegex = /<itemref\s[^>]*idref="([^"]*)"[^>]*\/?>/gi;
  let spineMatch;
  while ((spineMatch = spineRegex.exec(opfXml)) !== null) {
    const id = spineMatch[1];
    const href = manifest.get(id);
    if (href) {
      spine.push({ id, href });
    }
  }

  return { metadata, spine };
}

/**
 * Parse an EPUB file and extract chapters.
 * Uses jszip for archive extraction (pure JS, works in Expo Go).
 *
 * @param fileUri - Local file URI
 * @param onProgress - Optional progress callback
 * @returns ParsedDocument with chapters as pages
 */
export async function parseEPUB(
  fileUri: string,
  onProgress?: ParseProgressCallback,
): Promise<ParsedDocument> {
  // 1. Check file exists and size
  const normalizedUri = fileUri.startsWith('file://') ? fileUri : `file://${fileUri}`;

  let fileInfo: FileSystem.FileInfo;
  try {
    fileInfo = await FileSystem.getInfoAsync(normalizedUri);
  } catch {
    throw new ParseError(PARSE_ERRORS.READ_ERROR, 'Dosya okunamadı. Lütfen tekrar deneyin.');
  }

  if (!fileInfo.exists) {
    throw new ParseError(PARSE_ERRORS.READ_ERROR, 'Dosya bulunamadı.');
  }

  if (fileInfo.size && fileInfo.size > MAX_FILE_SIZE_BYTES) {
    throw new ParseError(
      PARSE_ERRORS.FILE_TOO_LARGE,
      `Dosya boyutu çok büyük (${Math.round(fileInfo.size / 1024 / 1024)}MB). Maksimum 50MB desteklenmektedir.`,
    );
  }

  // 2. Read file as base64
  let base64Content: string;
  try {
    base64Content = await FileSystem.readAsStringAsync(normalizedUri, {
      encoding: 'base64',
    });
  } catch {
    throw new ParseError(PARSE_ERRORS.READ_ERROR, 'EPUB dosyası okunamadı.');
  }

  // 3. Open ZIP archive
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(base64Content, { base64: true });
  } catch {
    throw new ParseError(PARSE_ERRORS.CORRUPT_FILE, 'EPUB dosyası açılamadı. Dosya bozuk olabilir.');
  }

  // 4. Check for DRM (encryption.xml)
  const encryptionFile = zip.file('META-INF/encryption.xml');
  if (encryptionFile) {
    const encContent = await encryptionFile.async('string');
    if (encContent.includes('EncryptedData') && !encContent.includes('idpf.org/font-obfuscation')) {
      throw new ParseError(
        PARSE_ERRORS.PASSWORD_PROTECTED,
        'Bu EPUB dosyası DRM korumalıdır. DRM\'siz bir dosya yükleyin.',
      );
    }
  }

  // 5. Find container.xml to locate OPF
  const containerFile = zip.file('META-INF/container.xml');
  if (!containerFile) {
    throw new ParseError(PARSE_ERRORS.CORRUPT_FILE, 'Geçersiz EPUB formatı: container.xml bulunamadı.');
  }

  const containerXml = await containerFile.async('string');
  const rootfileMatch = containerXml.match(/full-path="([^"]*)"/);
  if (!rootfileMatch) {
    throw new ParseError(PARSE_ERRORS.CORRUPT_FILE, 'Geçersiz EPUB formatı: OPF dosyası bulunamadı.');
  }

  const opfPath = rootfileMatch[1];
  const opfDir = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/')) : '';

  // 6. Parse OPF
  const opfFile = zip.file(opfPath);
  if (!opfFile) {
    throw new ParseError(PARSE_ERRORS.CORRUPT_FILE, 'EPUB OPF dosyası okunamadı.');
  }

  const opfXml = await opfFile.async('string');
  const { metadata, spine } = parseOPF(opfXml, opfDir);

  if (spine.length === 0) {
    throw new ParseError(PARSE_ERRORS.NO_TEXT_LAYER, 'EPUB dosyasında okunabilir bölüm bulunamadı.');
  }

  // 7. Extract chapters in spine order
  const pages: ParsedPage[] = [];
  let totalWordCount = 0;

  for (let i = 0; i < spine.length; i++) {
    const item = spine[i];
    const file = zip.file(item.href);

    if (!file) continue;

    try {
      const html = await file.async('string');
      const text = htmlToText(html);

      if (text.length === 0) continue;

      const wc = countWords(text);
      totalWordCount += wc;

      pages.push({
        pageNumber: pages.length + 1,
        text,
        wordCount: wc,
      });
    } catch {
      // Skip unreadable chapters
    }

    onProgress?.(i + 1, spine.length);
  }

  if (pages.length === 0) {
    throw new ParseError(
      PARSE_ERRORS.NO_TEXT_LAYER,
      'EPUB dosyasında okunabilir metin bulunamadı.',
    );
  }

  // 8. Build result
  const title = metadata.title || 'Adsız Kitap';

  return {
    title,
    author: metadata.author,
    pages,
    totalWordCount,
    metadata: {
      title,
      author: metadata.author,
      createdAt: null,
    },
    fileType: 'epub',
  };
}
