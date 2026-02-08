import { FeatureCard } from './FeatureCard';

const FEATURES = [
  {
    icon: (
      <svg className="h-6 w-6 text-orange-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'RSVP Motoru',
    description: 'Kelime kelime, odaklanarak okuyun. Optimal Tanıma Noktası (ORP) ile her kelimeyi doğru noktada odaklayın.',
    iconBg: 'bg-orange-100',
  },
  {
    icon: (
      <svg className="h-6 w-6 text-blue-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
    ),
    title: 'PDF Yükleme',
    description: 'PDF, EPUB ve TXT dosyalarınızı yükleyin. Kendi kitaplarınızı hızlı okuma modunda deneyimleyin.',
    iconBg: 'bg-blue-100',
  },
  {
    icon: (
      <svg className="h-6 w-6 text-green-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Hız Kalibrasyonu',
    description: 'Kişisel okuma hızınızı keşfedin. Kolay, orta ve zor metinlerle temel hızınızı belirleyin.',
    iconBg: 'bg-green-100',
  },
  {
    icon: (
      <svg className="h-6 w-6 text-purple-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    title: 'Anlama Ölçümü',
    description: 'Quiz sistemi ile okuduğunuzu ne kadar anladığınızı test edin. Anlama puanınızı takip edin.',
    iconBg: 'bg-purple-100',
  },
  {
    icon: (
      <svg className="h-6 w-6 text-indigo-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Detaylı İstatistikler',
    description: 'İlerlemenizi grafiklerle takip edin. Haftalık okuma, WPM trendi ve anlama puanlarınız.',
    iconBg: 'bg-indigo-100',
  },
  {
    icon: (
      <svg className="h-6 w-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
    title: 'Tema Desteği',
    description: 'Açık, koyu ve AMOLED siyah tema seçenekleri. Göz konforuna uygun okuma deneyimi.',
    iconBg: 'bg-pink-100',
  },
];

export function Features() {
  return (
    <section id="features" className="bg-gray-50 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Her Şey Bir Arada
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            Okuma deneyiminizi geliştirmek için ihtiyacınız olan tüm araçlar
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              iconBg={feature.iconBg}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
