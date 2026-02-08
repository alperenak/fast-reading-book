'use client';

import { useEffect, useState } from 'react';

export function StickyCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/90 backdrop-blur-md transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <p className="hidden text-sm font-medium text-gray-700 sm:block">
          Okuma hızınızı artırmaya hazır mısınız?
        </p>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <a
            href="https://apps.apple.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg bg-orange-500 px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-orange-600 sm:flex-none"
          >
            App Store
          </a>
          <a
            href="https://play.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg border-2 border-gray-200 px-5 py-2.5 text-center text-sm font-bold text-gray-700 transition hover:border-orange-200 hover:text-orange-600 sm:flex-none"
          >
            Google Play
          </a>
        </div>
      </div>
    </div>
  );
}
