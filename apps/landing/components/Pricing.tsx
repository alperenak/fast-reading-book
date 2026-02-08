const PLANS = [
  {
    name: 'Ücretsiz',
    price: '0',
    period: '',
    features: [
      'Günlük 1.000 kelime',
      'Sınırlı katalog',
      'RSVP okuyucu',
      'Temel istatistikler',
    ],
    excluded: ['PDF/EPUB yükleme', 'Gelişmiş istatistikler', 'Tema seçenekleri', 'Quiz sistemi'],
    cta: 'Ücretsiz Başla',
    highlighted: false,
  },
  {
    name: 'Pro Yıllık',
    price: '349,99',
    period: '/yıl',
    badge: 'En Avantajlı',
    savings: '%42 tasarruf',
    features: [
      'Sınırsız okuma',
      'Tüm katalog erişimi',
      'PDF/EPUB yükleme',
      'Gelişmiş istatistikler',
      'Tüm temalar',
      'Quiz sistemi',
      'Hız adaptasyonu',
    ],
    excluded: [],
    cta: 'Yıllık Pro Başlat',
    highlighted: true,
  },
  {
    name: 'Pro Aylık',
    price: '49,99',
    period: '/ay',
    features: [
      'Sınırsız okuma',
      'Tüm özellikler',
      'İstediğin zaman iptal',
    ],
    excluded: [],
    cta: 'Aylık Pro Başlat',
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Basit Fiyatlandırma
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            İhtiyacınıza uygun planı seçin
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border-2 p-8 ${
                plan.highlighted
                  ? 'border-orange-500 bg-white shadow-xl'
                  : 'border-gray-200 bg-white'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-orange-500 px-4 py-1 text-sm font-bold text-white">
                  {plan.badge}
                </div>
              )}

              <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>

              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-extrabold text-gray-900">
                  {plan.price === '0' ? 'Ücretsiz' : `₺${plan.price}`}
                </span>
                {plan.period && (
                  <span className="ml-1 text-lg text-gray-500">{plan.period}</span>
                )}
              </div>

              {plan.savings && (
                <p className="mt-1 text-sm font-semibold text-green-600">
                  {plan.savings}
                </p>
              )}

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <svg className="h-5 w-5 flex-shrink-0 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
                {plan.excluded.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 opacity-40">
                    <svg className="h-5 w-5 flex-shrink-0 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-gray-400">{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#download"
                className={`mt-8 block rounded-xl py-3 text-center font-bold transition ${
                  plan.highlighted
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'border-2 border-gray-200 text-gray-700 hover:border-orange-200 hover:text-orange-600'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
