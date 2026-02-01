# PRD – FastRead: Hızlı Okuma Mobil Uygulaması

> **Versiyon:** 1.0
> **Tarih:** 31 Ocak 2026
> **Platform:** iOS & Android (Expo / React Native)
> **Backend:** Supabase (PostgreSQL + Auth + Storage + Edge Functions)

---

## 1. Ürün Özeti

FastRead, metinleri **RSVP (Rapid Serial Visual Presentation)** yöntemiyle ekranda kelime kelime ardışık gösteren, kullanıcıların **PDF/dosya yükleyip aynı modda okuyabildiği**, kişiselleştirilmiş hız adaptasyonu ve anlama ölçümü sunan bir mobil okuma uygulamasıdır.

**Temel değer önerisi:**
- Odak ve okuma alışkanlığı kazandırma (günlük kısa seanslar)
- Verimli öğrenme (sınav/iş okumasında tarama + geri bildirim)
- Kullanıcı metnini hızlı tüketme (PDF/Word/web içeriği)

**Hedef WPM aralığı:** 150–1200 wpm (kullanıcı ve metin türüne göre adaptif; varsayılan başlangıç 250–450 wpm)

> **Not:** Bilimsel literatür, 1000+ wpm seviyelerinde anlama kaybının belirginleştiğini göstermektedir. Ürün mesajı "1200 wpm'de tam anlama" yerine "kişiselleştirilmiş okuma verimliliği" üzerine kurulacaktır.

---

## 2. Problem Tanımı

| Problem | Veri / Kaynak |
|---|---|
| Türkiye'de 15+ nüfusun %69'u son 12 ayda hiç kitap okumamış | TÜİK Yaşam Kalitesi Modülü |
| 77,3M internet kullanıcısı "çok içerik, az zaman" problemiyle karşı karşıya | DataReportal 2025 |
| Mevcut hızlı okuma uygulamalarında PDF yükleme sorunları, Türkçe dil desteği eksikliği, yüksek fiyat şikayetleri | App Store / Google Play yorumları |
| Eğitim materyalleri bandrol dağılımının %46,5'i — öğrenme odaklı içerik talebi yüksek | Bandrol verileri 2024 |

---

## 3. Hedef Kullanıcılar

### 3.1 Birincil Segmentler

| Segment | Yaş | Motivasyon | Kullanım Senaryosu |
|---|---|---|---|
| **Öğrenci** | 15–24 | Sınav hazırlığı, ders materyali tarama | Ders notları/PDF'leri hızlı okuma, kelime haznesi çalışma |
| **Genç Profesyonel** | 25–34 | Kişisel gelişim, iş okumaları | İş raporları, makale, kitap özetleri |
| **Çalışan Yetişkin** | 35–44 | Zaman kıtlığı, odak sorunu | PDF raporlar, haber/makale tüketimi |

### 3.2 İkincil Segmentler

- Eğitim kurumları (B2B — okuma laboratuvarı)
- Disleksi / okuma güçlüğü yaşayan kullanıcılar (erişilebilirlik)

---

## 4. Temel Özellikler

### 4.1 MVP (v1.0) Kapsamı

#### 4.1.1 RSVP Okuma Motoru
- Kelime kelime ardışık gösterim
- Hız kontrolü: 150–1200 wpm arası slider
- **ORP (Optimal Recognition Point)** vurgulama — kelimenin tanınma noktasının renkli vurgulanması
- Noktalama gecikmeleri: virgül (+%25), nokta (+%50), paragraf sonu (+%100) — kullanıcı ayarlı
- Uzun kelime / sayısal ifade ek süresi
- Oynat / Duraklat / Geri sar (1 cümle, 5 kelime) / İleri atla
- Bölüm navigasyonu
- Zamanlama: `interval_ms = 60000 / WPM`
- Monotonic clock + frame scheduler ile jitter minimizasyonu

#### 4.1.2 Hız Kalibrasyonu
- İlk kullanımda kısa okuma testi (~200 kelimelik pasaj)
- 3 anlama sorusu ile doğruluk ölçümü
- Kişisel başlangıç WPM önerisi
- Periyodik yeniden kalibrasyon (haftalık/isteğe bağlı)

#### 4.1.3 PDF & Dosya Yükleme
- Desteklenen formatlar: PDF, TXT, EPUB (DRM'siz)
- **Yerel (on-device) işleme** — dosya sunucuya gönderilmez
- PDF metin katmanı parse (text layer)
- Düzen temizleme: satır sonu tireleri, çift sütun algılama, dipnot/başlık/sayfa numarası temizliği
- Türkçe tokenizasyon: kesme işareti ("Türkiye'de"), kısaltmalar ("Dr.", "Prof."), sayılar
- Bölüm tespiti ve seçimi
- Başarısız parse durumunda kullanıcıya bilgilendirme

#### 4.1.4 Uygulama İçi Katalog (Başlangıç)
- Kamu malı eserlerden küratörlü seçki (telif süresi dolmuş Türkçe eserler)
- Özgün üretim eğitim pasajları (okuma egzersizleri + kelime haznesi)
- Kısa öyküler / denemeler
- Her içerik için metadata: yazar, tür, zorluk seviyesi, tahmini okuma süresi, kelime sayısı

#### 4.1.5 Anlama Ölçümü
- Her okuma seansı sonunda isteğe bağlı mini quiz (3–5 soru)
- Katalog içerikleri için hazır sorular
- Kullanıcı yüklemelerinde AI destekli otomatik soru üretimi (v1.1'e ertelenebilir)
- Anlama puanı + WPM birlikte izleme

#### 4.1.6 İlerleme ve İstatistikler
- Günlük / haftalık / aylık okuma istatistikleri (WPM, kelime sayısı, süre)
- Anlama puanı trendi
- Okuma serisi (streak) takibi
- Tamamlanan içerikler listesi

#### 4.1.7 Kullanıcı Hesabı ve Kimlik Doğrulama
- E-posta + şifre ile kayıt/giriş (Supabase Auth)
- Google OAuth
- Apple Sign In
- Misafir modu (sınırlı özellik)
- Profil yönetimi

#### 4.1.8 Ayarlar ve Kişiselleştirme
- Tema: Açık / Koyu / AMOLED Siyah
- Font ailesi ve boyutu seçimi
- ORP vurgu rengi
- Noktalama gecikme katsayıları
- Günlük okuma hedefi (dakika / kelime)
- Bildirim tercihleri

### 4.2 Post-MVP (v1.1+)

| Özellik | Öncelik | Versiyon |
|---|---|---|
| OCR desteği (taranmış PDF) | Yüksek | v1.1 |
| Web URL'den metin çekme | Yüksek | v1.1 |
| AI destekli anlama sorusu üretimi | Yüksek | v1.1 |
| Gamification (rozet, lig, arkadaşla yarış) | Orta | v1.2 |
| Panodan yapıştır (clipboard) | Orta | v1.1 |
| Word/DOCX desteği | Orta | v1.2 |
| Çoklu cihaz senkronizasyonu | Orta | v1.2 |
| Offline mod (tam) | Orta | v1.2 |
| Yayıncı ortaklıkları ve lisanslı içerik | Yüksek | v1.3 |
| B2B eğitim kurumu paneli | Düşük | v2.0 |
| Sesli okuma (TTS) entegrasyonu | Düşük | v2.0 |
| Disleksi modu (özel font, satır aralığı) | Orta | v1.2 |
| Çoklu dil desteği (İngilizce arayüz) | Orta | v1.2 |

---

## 5. Teknik Mimari

### 5.1 Genel Yapı

```
┌─────────────────────────────────────────────────┐
│                  Mobile App                      │
│              (Expo / React Native)               │
│                                                  │
│  ┌───────────┐ ┌──────────┐ ┌────────────────┐  │
│  │  RSVP     │ │  PDF     │ │  UI Layer      │  │
│  │  Engine   │ │  Parser  │ │  (React Native)│  │
│  └─────┬─────┘ └────┬─────┘ └───────┬────────┘  │
│        │             │               │           │
│  ┌─────┴─────────────┴───────────────┴────────┐  │
│  │          Local State (Zustand/MMKV)        │  │
│  └─────────────────┬──────────────────────────┘  │
│                    │                             │
└────────────────────┼─────────────────────────────┘
                     │ HTTPS
┌────────────────────┼─────────────────────────────┐
│                    │     Supabase                 │
│  ┌─────────────────┴──────────────────────────┐  │
│  │              Supabase Auth                  │  │
│  ├─────────────────────────────────────────────┤  │
│  │           PostgreSQL Database               │  │
│  ├─────────────────────────────────────────────┤  │
│  │           Supabase Storage                  │  │
│  │     (Katalog içerikleri, kapak resimleri)   │  │
│  ├─────────────────────────────────────────────┤  │
│  │           Edge Functions                    │  │
│  │  (Quiz üretimi, analitik, webhook'lar)     │  │
│  ├─────────────────────────────────────────────┤  │
│  │           Realtime (opsiyonel)              │  │
│  │        (Leaderboard, canlı yarış)          │  │
│  └─────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

### 5.2 Teknoloji Stack

| Katman | Teknoloji | Gerekçe |
|---|---|---|
| **Framework** | Expo SDK 52+ (Managed Workflow) | Hızlı geliştirme, OTA update, cross-platform |
| **Navigasyon** | Expo Router (file-based routing) | Expo ekosistemiyle native entegrasyon |
| **State Management** | Zustand | Hafif, TypeScript uyumlu, minimal boilerplate |
| **Yerel Depolama** | MMKV (react-native-mmkv) | Yüksek performanslı key-value store; okuma ayarları, son konum |
| **Backend** | Supabase | Auth + DB + Storage + Edge Functions tek platformda |
| **Auth** | Supabase Auth | Email/password, Google OAuth, Apple Sign In |
| **Database** | Supabase PostgreSQL | RLS ile güvenlik, JSON desteği, full-text search |
| **Storage** | Supabase Storage | Katalog içerikleri, kapak görselleri |
| **Edge Functions** | Supabase Edge Functions (Deno) | Sunucu tarafı iş mantığı (quiz üretimi vb.) |
| **PDF Parsing** | react-native-pdf-lib / pdf.js (WASM) | On-device PDF metin çıkarma |
| **EPUB Parsing** | epubjs veya custom parser | On-device EPUB desteği |
| **Animasyon** | React Native Reanimated 3 | RSVP motorunda 60fps smooth transitions |
| **Zamanlama** | requestAnimationFrame + monotonic clock | Jitter-free kelime geçişleri |
| **Bildirim** | Expo Notifications | Günlük hatırlatma, streak uyarıları |
| **Analitik** | Supabase + custom events tablosu | Okuma metrikleri, funnel analizi |
| **UI Bileşenleri** | Tamagui veya NativeWind (Tailwind) | Performanslı, temaya uyumlu styling |
| **Dil** | TypeScript | Tip güvenliği, geliştirici deneyimi |

### 5.3 Proje Klasör Yapısı

```
fast-read-book/
├── app/                          # Expo Router - sayfa/ekranlar
│   ├── (auth)/                   # Auth grubu
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/                   # Ana tab navigasyon
│   │   ├── index.tsx             # Ana sayfa (günlük hedef, devam et)
│   │   ├── library.tsx           # Kütüphane (katalog + yüklenenler)
│   │   ├── stats.tsx             # İstatistikler
│   │   └── profile.tsx           # Profil & Ayarlar
│   ├── reader/
│   │   └── [id].tsx              # RSVP okuma ekranı
│   ├── calibration.tsx           # Hız kalibrasyon ekranı
│   ├── quiz/
│   │   └── [id].tsx              # Anlama quiz ekranı
│   ├── upload.tsx                # PDF/dosya yükleme ekranı
│   └── _layout.tsx               # Root layout
├── components/
│   ├── rsvp/
│   │   ├── RSVPPlayer.tsx        # Ana RSVP oynatıcı bileşeni
│   │   ├── RSVPControls.tsx      # Oynatma kontrolleri
│   │   ├── WordDisplay.tsx       # Kelime gösterim (ORP vurgulu)
│   │   ├── SpeedSlider.tsx       # Hız ayar slider
│   │   └── ProgressBar.tsx       # Okuma ilerleme çubuğu
│   ├── library/
│   │   ├── BookCard.tsx
│   │   ├── CategoryFilter.tsx
│   │   └── SearchBar.tsx
│   ├── stats/
│   │   ├── ReadingChart.tsx
│   │   ├── StreakDisplay.tsx
│   │   └── ComprehensionTrend.tsx
│   ├── quiz/
│   │   ├── QuizCard.tsx
│   │   └── QuizResult.tsx
│   └── ui/                       # Genel UI bileşenleri
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Modal.tsx
│       └── ThemedText.tsx
├── lib/
│   ├── supabase.ts               # Supabase client konfigürasyonu
│   ├── rsvp/
│   │   ├── engine.ts             # RSVP zamanlama motoru
│   │   ├── tokenizer.ts          # Metin tokenizasyon (Türkçe desteği)
│   │   ├── pacer.ts              # Noktalama gecikme hesaplama
│   │   └── orp.ts                # Optimal Recognition Point hesaplama
│   ├── parser/
│   │   ├── pdf-parser.ts         # PDF metin çıkarma
│   │   ├── epub-parser.ts        # EPUB parse
│   │   ├── txt-parser.ts         # TXT parse
│   │   └── cleaner.ts            # Düzen temizleme, normalleştirme
│   ├── calibration/
│   │   ├── test-passages.ts      # Kalibrasyon pasajları
│   │   └── calculator.ts         # WPM hesaplama
│   └── utils/
│       ├── turkish-tokenizer.ts  # Türkçe özel tokenizasyon kuralları
│       ├── time.ts               # Zamanlama yardımcıları
│       └── analytics.ts          # Olay izleme yardımcıları
├── stores/
│   ├── auth-store.ts             # Kullanıcı auth state
│   ├── reader-store.ts           # Okuma durumu (mevcut kitap, pozisyon, hız)
│   ├── library-store.ts          # Kütüphane state
│   ├── settings-store.ts         # Kullanıcı ayarları
│   └── stats-store.ts            # İstatistik state
├── hooks/
│   ├── useRSVP.ts                # RSVP motor hook'u
│   ├── useAuth.ts                # Auth hook
│   ├── useBooks.ts               # Kitap CRUD hook
│   ├── useReadingSession.ts      # Okuma oturumu yönetimi
│   └── useCalibration.ts         # Kalibrasyon hook
├── constants/
│   ├── theme.ts                  # Renk, tipografi tanımları
│   ├── rsvp-defaults.ts          # Varsayılan RSVP ayarları
│   └── categories.ts             # İçerik kategorileri
├── types/
│   ├── book.ts                   # Kitap/içerik tipleri
│   ├── reading-session.ts        # Okuma oturumu tipleri
│   ├── quiz.ts                   # Quiz tipleri
│   ├── user.ts                   # Kullanıcı tipleri
│   └── rsvp.ts                   # RSVP motor tipleri
├── supabase/
│   ├── migrations/               # SQL migration dosyaları
│   └── functions/                # Edge Functions
│       ├── generate-quiz/
│       └── process-analytics/
├── assets/
│   ├── fonts/
│   ├── images/
│   └── sample-texts/             # Örnek okuma metinleri
├── app.json
├── tsconfig.json
├── package.json
└── eas.json                      # EAS Build konfigürasyonu
```

---

## 6. Veritabanı Şeması (Supabase PostgreSQL)

### 6.1 ER Diyagramı

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   profiles   │     │      books       │     │    categories    │
│──────────────│     │──────────────────│     │──────────────────│
│ id (PK, FK)  │     │ id (PK)          │     │ id (PK)          │
│ display_name │     │ title            │     │ name             │
│ avatar_url   │     │ author           │     │ slug             │
│ daily_goal   │     │ description      │     │ icon             │
│ base_wpm     │     │ category_id (FK) │     │ sort_order       │
│ created_at   │     │ cover_url        │     └──────────────────┘
│ updated_at   │     │ content_url      │
└──────┬───────┘     │ word_count       │
       │             │ difficulty       │
       │             │ language         │
       │             │ is_public_domain │
       │             │ source_type      │
       │             │ created_at       │
       │             └────────┬─────────┘
       │                      │
       │    ┌─────────────────┴───────────────────┐
       │    │                                     │
┌──────┴────┴──────┐              ┌───────────────┴──────┐
│  user_books      │              │   book_chapters      │
│──────────────────│              │──────────────────────│
│ id (PK)          │              │ id (PK)              │
│ user_id (FK)     │              │ book_id (FK)         │
│ book_id (FK)     │              │ title                │
│ source           │              │ chapter_number       │
│ file_path        │              │ word_count           │
│ current_position │              │ content_url          │
│ total_words      │              │ created_at           │
│ is_completed     │              └──────────────────────┘
│ last_read_at     │
│ created_at       │
└──────┬───────────┘
       │
┌──────┴───────────┐     ┌──────────────────────┐
│ reading_sessions │     │    quiz_results      │
│──────────────────│     │──────────────────────│
│ id (PK)          │     │ id (PK)              │
│ user_id (FK)     │     │ session_id (FK)      │
│ user_book_id(FK) │     │ user_id (FK)         │
│ start_position   │     │ book_id (FK)         │
│ end_position     │     │ total_questions      │
│ wpm_avg          │     │ correct_answers      │
│ wpm_max          │     │ score_percent        │
│ duration_seconds │     │ questions_json       │
│ words_read       │     │ created_at           │
│ regressions      │     └──────────────────────┘
│ pauses           │
│ started_at       │     ┌──────────────────────┐
│ ended_at         │     │   user_settings      │
│ created_at       │     │──────────────────────│
└──────────────────┘     │ id (PK)              │
                         │ user_id (FK, unique)  │
┌──────────────────┐     │ theme                │
│  user_streaks    │     │ font_family          │
│──────────────────│     │ font_size            │
│ id (PK)          │     │ orp_color            │
│ user_id (FK)     │     │ punct_delay_comma    │
│ current_streak   │     │ punct_delay_period   │
│ longest_streak   │     │ punct_delay_paragraph│
│ last_read_date   │     │ long_word_threshold  │
│ updated_at       │     │ long_word_extra_ms   │
└──────────────────┘     │ notifications_enabled│
                         │ daily_reminder_time  │
┌──────────────────┐     │ created_at           │
│  calibrations    │     │ updated_at           │
│──────────────────│     └──────────────────────┘
│ id (PK)          │
│ user_id (FK)     │
│ passage_id       │
│ wpm_result       │
│ comprehension    │
│ recommended_wpm  │
│ created_at       │
└──────────────────┘
```

### 6.2 SQL Tabloları

```sql
-- Kullanıcı profilleri (Supabase Auth ile bağlantılı)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  daily_goal_minutes INTEGER DEFAULT 10,
  daily_goal_words INTEGER DEFAULT 3000,
  base_wpm INTEGER DEFAULT 250,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kategoriler
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  sort_order INTEGER DEFAULT 0
);

-- Kitaplar / İçerikler (uygulama kataloğu)
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT,
  description TEXT,
  category_id UUID REFERENCES categories(id),
  cover_url TEXT,
  content_url TEXT,          -- Supabase Storage path
  word_count INTEGER,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  language TEXT DEFAULT 'tr',
  is_public_domain BOOLEAN DEFAULT FALSE,
  source_type TEXT CHECK (source_type IN ('catalog', 'user_upload', 'web_clip')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kitap bölümleri
CREATE TABLE book_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  title TEXT,
  chapter_number INTEGER NOT NULL,
  word_count INTEGER,
  content_url TEXT,           -- Supabase Storage path
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(book_id, chapter_number)
);

-- Kullanıcı-Kitap ilişkisi (kütüphane)
CREATE TABLE user_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  source TEXT CHECK (source IN ('catalog', 'upload', 'web_clip')) DEFAULT 'catalog',
  file_path TEXT,             -- Kullanıcı yüklemesi ise yerel dosya referansı
  current_position INTEGER DEFAULT 0,
  total_words INTEGER,
  is_completed BOOLEAN DEFAULT FALSE,
  last_read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, book_id)
);

-- Okuma oturumları
CREATE TABLE reading_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_book_id UUID REFERENCES user_books(id) ON DELETE CASCADE,
  start_position INTEGER NOT NULL,
  end_position INTEGER,
  wpm_avg INTEGER,
  wpm_max INTEGER,
  duration_seconds INTEGER,
  words_read INTEGER,
  regressions INTEGER DEFAULT 0,     -- Geri sarma sayısı
  pauses INTEGER DEFAULT 0,          -- Duraklatma sayısı
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz sonuçları
CREATE TABLE quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES reading_sessions(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  book_id UUID REFERENCES books(id) ON DELETE SET NULL,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  score_percent NUMERIC(5,2),
  questions_json JSONB,       -- Soru-cevap detayları
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kullanıcı ayarları
CREATE TABLE user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'amoled')),
  font_family TEXT DEFAULT 'system',
  font_size INTEGER DEFAULT 32,
  orp_color TEXT DEFAULT '#FF6B35',
  punct_delay_comma NUMERIC(3,2) DEFAULT 1.25,
  punct_delay_period NUMERIC(3,2) DEFAULT 1.50,
  punct_delay_paragraph NUMERIC(3,2) DEFAULT 2.00,
  long_word_threshold INTEGER DEFAULT 10,
  long_word_extra_ms INTEGER DEFAULT 50,
  notifications_enabled BOOLEAN DEFAULT TRUE,
  daily_reminder_time TIME DEFAULT '20:00',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Streak takibi
CREATE TABLE user_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_read_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kalibrasyon sonuçları
CREATE TABLE calibrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  passage_id TEXT NOT NULL,
  wpm_result INTEGER NOT NULL,
  comprehension_percent NUMERIC(5,2),
  recommended_wpm INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- İndeksler
CREATE INDEX idx_user_books_user_id ON user_books(user_id);
CREATE INDEX idx_user_books_last_read ON user_books(last_read_at DESC);
CREATE INDEX idx_reading_sessions_user_id ON reading_sessions(user_id);
CREATE INDEX idx_reading_sessions_started_at ON reading_sessions(started_at DESC);
CREATE INDEX idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_books_language ON books(language);
CREATE INDEX idx_calibrations_user_id ON calibrations(user_id);
```

### 6.3 Row Level Security (RLS)

```sql
-- Profiles: kullanıcı sadece kendi profilini okuyabilir/güncelleyebilir
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Books: herkes katalog kitaplarını görebilir
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public books visible to all" ON books FOR SELECT USING (source_type = 'catalog');

-- User books: kullanıcı kendi kütüphanesini yönetir
ALTER TABLE user_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own library" ON user_books FOR ALL USING (auth.uid() = user_id);

-- Reading sessions: kullanıcı kendi oturumlarını yönetir
ALTER TABLE reading_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sessions" ON reading_sessions FOR ALL USING (auth.uid() = user_id);

-- Quiz results: kullanıcı kendi sonuçlarını yönetir
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own quiz results" ON quiz_results FOR ALL USING (auth.uid() = user_id);

-- User settings: kullanıcı kendi ayarlarını yönetir
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own settings" ON user_settings FOR ALL USING (auth.uid() = user_id);

-- User streaks: kullanıcı kendi streak'ini görür
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own streaks" ON user_streaks FOR ALL USING (auth.uid() = user_id);

-- Calibrations: kullanıcı kendi kalibrasyonlarını yönetir
ALTER TABLE calibrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own calibrations" ON calibrations FOR ALL USING (auth.uid() = user_id);
```

---

## 7. RSVP Motor Detayları

### 7.1 Tokenizasyon Kuralları (Türkçe)

```
Giriş: "Dr. Mehmet, Türkiye'de 1.500 kişiye ulaştı."

Çıkış token dizisi:
  [
    { word: "Dr.",        punctAfter: null,  isSpecial: true  },
    { word: "Mehmet,",    punctAfter: ",",   isSpecial: false },
    { word: "Türkiye'de", punctAfter: null,  isSpecial: false },
    { word: "1.500",      punctAfter: null,  isSpecial: true  },
    { word: "kişiye",     punctAfter: null,  isSpecial: false },
    { word: "ulaştı.",    punctAfter: ".",   isSpecial: false },
  ]
```

**Özel kurallar:**
- Türkçe kısaltmalar: "Dr.", "Prof.", "vb.", "bkz." → tek token, nokta cümle sonu değil
- Kesme işareti: "Türkiye'de", "Ali'nin" → tek token
- Sayılar: "1.500", "3,14" → tek token
- Çok uzun kelimeler (>12 karakter): ek gösterim süresi

### 7.2 Zamanlama Hesaplama

```typescript
interface PacingConfig {
  baseWPM: number;             // Kullanıcının ayarladığı WPM
  punctDelayComma: number;     // Çarpan (ör. 1.25)
  punctDelayPeriod: number;    // Çarpan (ör. 1.50)
  punctDelayParagraph: number; // Çarpan (ör. 2.00)
  longWordThreshold: number;   // Karakter sayısı eşiği
  longWordExtraMs: number;     // Ek milisaniye
}

// Temel interval
const baseInterval = 60000 / config.baseWPM;

// Token bazlı süre hesaplama
function getTokenDuration(token: Token, config: PacingConfig): number {
  let duration = baseInterval;

  // Noktalama gecikmeleri
  if (token.punctAfter === ',') duration *= config.punctDelayComma;
  if (token.punctAfter === '.') duration *= config.punctDelayPeriod;
  if (token.isParagraphEnd)     duration *= config.punctDelayParagraph;

  // Uzun kelime ek süresi
  if (token.word.length > config.longWordThreshold) {
    duration += config.longWordExtraMs;
  }

  return duration;
}
```

### 7.3 ORP (Optimal Recognition Point) Hesaplama

Kelimenin algısal merkez noktası vurgulanır:

```
Kelime uzunluğu → ORP pozisyonu
1                → 1
2-5              → 2
6-9              → 3
10-13            → 4
14+              → 5
```

**Görsel:**
```
    okuyor
      ↑
    ORP (3. karakter 'u' vurgulanır)
```

---

## 8. Ekran Akışları ve UX

### 8.1 Onboarding Akışı

```
Splash Screen
    ↓
Welcome (Ürün değer önerisi - 3 slide)
    ↓
Kayıt/Giriş (Email, Google, Apple, Misafir)
    ↓
Hız Kalibrasyonu (Kısa pasaj okuma + quiz)
    ↓
Günlük Hedef Seçimi (3 dk / 5 dk / 10 dk / özel)
    ↓
Ana Sayfa
```

### 8.2 Ana Ekranlar

#### Ana Sayfa (Home)
- Günlük ilerleme çubuğu (hedefe kalan)
- Streak gösterimi
- "Devam Et" — son okunan kitap/konum
- Günlük önerilen içerik
- Hızlı erişim: PDF yükle, katalog

#### Kütüphane (Library)
- Sekme: Katalog | Yüklenenlerim
- Kategori filtreleri (Eğitim, Kişisel Gelişim, Edebiyat, vb.)
- Arama
- Kitap kartları: kapak, başlık, yazar, zorluk, kelime sayısı, ilerleme %
- FAB: dosya yükle butonu

#### RSVP Okuyucu (Reader)
- Tam ekran, minimal UI
- Ortada büyük kelime gösterimi (ORP vurgulu)
- Alt bar: oynat/duraklat, hız slider, ilerleme
- Kaydırma: sola/sağa geri/ileri sarma
- Çift dokunma: duraklatma
- Üst bar: geri, bölüm seçici, ayarlar
- Oturum sonu: istatistik özeti + quiz teklifi

#### İstatistikler (Stats)
- Haftalık okuma grafiği (kelime/gün)
- WPM trendi (zaman içinde ilerleme)
- Anlama puanı trendi
- Toplam okunan kelime / kitap / süre
- Streak geçmişi

#### Profil & Ayarlar
- Profil düzenleme
- RSVP ayarları (hız, gecikme katsayıları, ORP rengi)
- Görünüm (tema, font)
- Bildirimler
- Hesap yönetimi
- Hakkında / Destek

### 8.3 RSVP Okuyucu Detay (Wireframe Taslağı)

```
┌─────────────────────────────────┐
│  ←  Bölüm 3: Karanlık     ⚙️   │  ← Üst bar (dokunmayla göster/gizle)
│                                 │
│                                 │
│                                 │
│                                 │
│         düşünce                 │  ← Kelime (büyük, ortada)
│            ↑                    │     "ü" ORP vurgulu
│           ORP                   │
│                                 │
│                                 │
│                                 │
│  ◀◀  ▶️  ▶▶        350 wpm     │  ← Kontrol bar
│  ━━━━━━━━━●━━━━━━━━  42%       │  ← İlerleme çubuğu
└─────────────────────────────────┘

Gestures:
- Tap center     → Oynat/Duraklat
- Swipe left     → 1 cümle ileri
- Swipe right    → 1 cümle geri
- Long press     → Hız slider overlay
- Double tap     → Bookmark
```

---

## 9. İçerik Stratejisi (Başlangıç Kataloğu)

### 9.1 İlk Katalog Kompozisyonu

| Kategori | İçerik Tipi | Kaynak | Adet (MVP) |
|---|---|---|---|
| **Okuma Egzersizi** | Kısa pasaj + anlama soruları (kolay/orta/zor) | Özgün üretim | 30 |
| **Kelime Haznesi** | Kelime + bağlam cümlesi + quiz | Özgün üretim | 20 set |
| **Kamu Malı Edebiyat** | Kısa öykü, deneme (telif süresi dolmuş) | Kamu malı eserler | 20 |
| **Kişisel Gelişim** | Kısa bölüm / özet (özgün veya lisanslı) | Özgün üretim | 10 |
| **Popüler Bilim** | Kısa makale formatında | Özgün üretim | 10 |

### 9.2 Kamu Malı Eser Seçim Kriterleri

- Yazar ölüm yılı + 70 yıl kontrolü (FSEK)
- **Çeviri zinciri doğrulaması**: modern çeviriler ayrı telif doğurabilir
- Kaynak metnin orijinal Türkçe veya telif süresi dolmuş çeviri olması
- Dijital metin kalitesi (OCR hatalı metin kullanılmaması)

---

## 10. Monetizasyon

### 10.1 Fiyatlandırma Modeli

| Katman | Özellikler | Fiyat |
|---|---|---|
| **Ücretsiz** | Günlük 1.000 kelime limiti, temel RSVP, 5 katalog içerik, temel istatistik | ₺0 |
| **Pro (Aylık)** | Sınırsız okuma, PDF/EPUB yükleme, tüm katalog, gelişmiş istatistik, hız adaptasyonu, tema seçenekleri, quiz | ₺49,99/ay |
| **Pro (Yıllık)** | Pro aylık ile aynı | ₺349,99/yıl (%42 indirim) |
| **Pro (Ömür Boyu)** | Pro ile aynı, tek seferlik ödeme | ₺999,99 |

> **Fiyatlandırma notu:** Rakip analizi, Türkiye'de fiyat hassasiyetinin yüksek olduğunu göstermektedir. Outread aylık ₺114,99 ve ömür boyu ₺5.999,99 ile "pahalı" algısı yaratmaktadır. Yukarıdaki fiyatlar bilinçli olarak düşük tutulmuştur.

### 10.2 B2B Eğitim Lisansı (v2.0)

- Okul/üniversite bazlı yıllık lisans
- Öğretmen paneli: sınıf raporları, ödev atama
- Öğrenci ilerleme takibi
- Özel fiyatlandırma (öğrenci sayısına göre)

---

## 11. Hukuki Gereklilikler Özeti

| Alan | Gereklilik | Uygulama Stratejisi |
|---|---|---|
| **Telif (FSEK)** | Katalog içerikleri için çoğaltma (m.22) + umuma iletim (m.25) hakları | Kamu malı + özgün üretim + lisans anlaşmaları |
| **Kullanıcı PDF'leri** | Şahsi kullanım istisnası (m.38) sınırlı | Varsayılan yerel (on-device) işleme; bulut yok |
| **KVKK** | Aydınlatma, açık rıza, veri minimizasyonu | Gizlilik politikası, aydınlatma metni, veri işleme envanteri |
| **Manevi haklar** | Eser sahibi adı belirtme, eserde izinsiz değişiklik yapmama | Katalog içeriklerinde yazar/kaynak atfı |
| **App Store kuralları** | Apple/Google içerik & ödeme politikaları | In-app purchase entegrasyonu |

> **Önemli:** Uygulama öncesi telif ve KVKK konularında hukuk danışmanlığı alınmalıdır.

---

## 12. KPI'lar ve Başarı Metrikleri

### 12.1 Ürün Metrikleri

| Metrik | Hedef (3. ay) | Hedef (6. ay) |
|---|---|---|
| **Aktivasyon** (ilk gün kalibrasyon tamamlama) | %60 | %70 |
| **D1 Retention** | %40 | %50 |
| **D7 Retention** | %20 | %30 |
| **D30 Retention** | %8 | %15 |
| **Günlük okuma süresi** (aktif kullanıcı) | 5 dk | 8 dk |
| **Haftalık aktif kullanıcı** | 1.000 | 5.000 |
| **Pro dönüşüm oranı** | %3 | %5 |

### 12.2 Okuma Etkililik Metrikleri

| Metrik | Açıklama |
|---|---|
| WPM değişimi | 2 haftada aynı zorlukta WPM artışı |
| Quiz doğruluğu | Anlama puanı trendi |
| Bölüm tamamlama oranı | Başlanan vs tamamlanan bölümler |
| Geri sarma oranı | Regression proxy — okuma kalitesi göstergesi |
| Bırakma noktaları | İçeriklerde hangi noktada bırakılıyor |

### 12.3 Teknik Metrikler

| Metrik | Hedef |
|---|---|
| PDF parse başarı oranı | >%95 |
| Uygulama çökme oranı (crash-free sessions) | >%99,5 |
| RSVP frame drop oranı | <%1 |
| Uygulama açılış süresi (cold start) | <2 saniye |

---

## 13. Riskler ve Azaltma Stratejileri

| Risk | Olasılık | Etki | Azaltma |
|---|---|---|---|
| PDF parse kalitesi düşük çıkması | Yüksek | Yüksek | Çoklu parser deneme, fallback mekanizması, kullanıcı geri bildirimi ile iyileştirme |
| Bilimsel topluluktan "1200 wpm yanıltıcı" eleştirisi | Orta | Orta | Pazarlama mesajını "kişisel verimlilik" üzerine kurma, anlama ölçümünü ürünün parçası yapma |
| Düşük retention (RSVP yorucu bulunması) | Orta | Yüksek | Kısa seans teşviki (3 dk), mola önerileri, gamification, adaptif hız |
| Telif ihlali iddiası | Düşük | Yüksek | Kamu malı + özgün içerik stratejisi, hukuk danışmanlığı, kullanıcı yüklemelerinde yerel işleme |
| Rakip uygulamaların Türkçe desteği eklemesi | Orta | Orta | Hızlı iterasyon, yerel içerik avantajı, topluluk oluşturma |

---

## 14. MVP Geliştirme Fazları

### Faz 1 — Çekirdek (Core)
- Expo proje kurulumu ve navigasyon yapısı
- Supabase entegrasyonu (Auth + DB)
- RSVP motoru (tokenizer + pacer + renderer)
- Temel okuyucu ekranı (oynat/duraklat/hız kontrolü)
- Kullanıcı kayıt/giriş

### Faz 2 — İçerik ve Kalibrasyon
- Hız kalibrasyon akışı
- Başlangıç kataloğu (örnek metinler)
- Kütüphane ekranı
- Kitap detay ve bölüm seçimi

### Faz 3 — PDF ve Dosya Desteği
- PDF metin çıkarma (on-device)
- TXT/EPUB parse
- Dosya yükleme UI
- Düzen temizleme ve Türkçe tokenizasyon

### Faz 4 — Ölçüm ve Kişiselleştirme
- Okuma oturumu kaydetme
- Quiz sistemi (hazır sorular)
- İstatistik ekranları
- Streak takibi
- Ayarlar ekranı (tema, font, RSVP parametreleri)

### Faz 5 — Monetizasyon ve Yayın
- In-app purchase entegrasyonu (RevenueCat)
- Freemium limit mekanizması
- Onboarding akışı
- App Store / Google Play hazırlığı
- Beta test ve geri bildirim döngüsü

---

## 15. Açık Sorular ve Kararlar

| # | Soru | Durum |
|---|---|---|
| 1 | OCR desteği MVP'ye dahil mi, yoksa v1.1'e mi? | Karar: v1.1'e ertelendi |
| 2 | AI quiz üretimi için hangi model/API kullanılacak? | Açık — OpenAI / Anthropic / yerel model değerlendirmesi gerekli |
| 3 | Web URL'den metin çekme MVP'de olacak mı? | Karar: v1.1'e ertelendi |
| 4 | Çoklu dil (İngilizce metin) desteği ne zaman? | Açık — tokenizer İngilizce desteğini de kapsamalı ama UI yerelleştirmesi v1.2 |
| 5 | RevenueCat mı yoksa doğrudan Expo IAP mı? | Önerilen: RevenueCat (analitik + çapraz platform kolaylığı) |
| 6 | Supabase free tier MVP için yeterli mi? | Değerlendirilecek — 500MB DB + 1GB storage başlangıç için yeterli olabilir |
