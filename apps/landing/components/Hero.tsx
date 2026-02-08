import Image from 'next/image';

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50 py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            <div className="mb-4 inline-block rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-orange-600">
              RSVP Teknolojisi ile
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Hızlı Oku,{' '}
              <span className="text-orange-500">Daha Fazla Anla</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 lg:text-xl">
              Okuma hızınızı 2-3 katına çıkarın. PDF, EPUB ve TXT
              dosyalarınızı yükleyin, kişiselleştirilmiş hızda okuyun.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-8 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-orange-600 hover:shadow-xl"
              >
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                App Store
              </a>
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-8 py-4 text-lg font-bold text-gray-700 shadow transition hover:border-gray-300 hover:shadow-md"
              >
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.807 1.626a1 1 0 010 1.732l-2.807 1.626L15.206 12l2.492-2.492zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z"/>
                </svg>
                Google Play
              </a>
            </div>
          </div>

          {/* Right: Phone Mockup */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="mx-auto h-[580px] w-[280px] rounded-[3rem] border-4 border-gray-800 bg-gray-900 p-3 shadow-2xl">
                <div className="h-full w-full overflow-hidden rounded-[2.5rem] bg-white">
                  <div className="flex h-full flex-col items-center justify-center px-6">
                    <Image
                      src="/logo.png"
                      alt="FastRead Logo"
                      width={64}
                      height={64}
                      className="mb-4 rounded-2xl"
                    />
                    <p className="text-center text-xl font-bold text-gray-900">FastRead</p>
                    <p className="mt-2 text-center text-sm text-gray-500">Hızlı okuma deneyimi</p>
                    <div className="mt-6 w-full space-y-3">
                      <div className="h-3 w-full rounded bg-orange-100" />
                      <div className="h-3 w-4/5 rounded bg-orange-50" />
                      <div className="h-3 w-3/5 rounded bg-orange-50" />
                    </div>
                  </div>
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute -left-8 -top-8 h-20 w-20 rounded-full bg-orange-200 opacity-40 blur-xl" />
              <div className="absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-orange-300 opacity-30 blur-lg" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
