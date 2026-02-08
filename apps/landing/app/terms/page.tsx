import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kullanım Koşulları - FastRead',
  description: 'FastRead uygulaması kullanım koşulları ve şartları',
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1 text-sm text-gray-500 transition hover:text-orange-500"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Ana Sayfa
      </Link>

      <h1 className="text-3xl font-extrabold text-gray-900">Kullanım Koşulları</h1>
      <p className="mt-2 text-sm text-gray-500">Son güncelleme: 1 Şubat 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-7 text-gray-700">
        <section>
          <h2 className="text-lg font-bold text-gray-900">1. Kabul</h2>
          <p className="mt-2">
            FastRead uygulamasını (&quot;Uygulama&quot;) indirerek, kurarak veya kullanarak
            bu kullanım koşullarını kabul etmiş olursunuz. Bu koşulları kabul etmiyorsanız,
            lütfen Uygulamayı kullanmayın.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">2. Hizmet Tanımı</h2>
          <p className="mt-2">
            FastRead, RSVP (Rapid Serial Visual Presentation) teknolojisi kullanan bir
            hızlı okuma uygulamasıdır. Uygulama aşağıdaki hizmetleri sunar:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>RSVP tabanlı hızlı okuma motoru</li>
            <li>PDF, EPUB ve TXT dosya desteği</li>
            <li>Okuma hızı kalibrasyonu ve takibi</li>
            <li>Anlama ölçümü ve quiz sistemi</li>
            <li>Kişiselleştirme ve tema seçenekleri</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">3. Hesap Oluşturma</h2>
          <p className="mt-2">
            Uygulamayı kullanmak için bir hesap oluşturmanız gerekmektedir. Hesap
            oluştururken doğru ve güncel bilgiler sağlamakla yükümlüsünüz. Hesap
            güvenliğinizden siz sorumlusunuz.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">4. Abonelik ve Ödeme</h2>
          <p className="mt-2">
            Uygulama ücretsiz ve ücretli (Pro) planlar sunmaktadır:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li><strong>Ücretsiz plan:</strong> Günlük 1.000 kelime limiti, sınırlı katalog erişimi</li>
            <li><strong>Pro Aylık:</strong> ₺49,99/ay, tüm özellikler</li>
            <li><strong>Pro Yıllık:</strong> ₺349,99/yıl, tüm özellikler (%42 tasarruf)</li>
          </ul>
          <p className="mt-2">
            Abonelikler Apple App Store veya Google Play Store üzerinden işlenir.
            Abonelikler, iptal edilmediği sürece otomatik olarak yenilenir.
            İptal işlemi ilgili mağazanın abonelik yönetimi üzerinden yapılabilir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">5. Kullanım Kuralları</h2>
          <p className="mt-2">Uygulamayı kullanırken aşağıdaki kurallara uymanız gerekmektedir:</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Yalnızca yasal amaçlarla kullanım</li>
            <li>Telif hakkı korunan içeriklerin izinsiz yüklenmemesi</li>
            <li>Uygulamanın ters mühendisliğe tabi tutulmaması</li>
            <li>Diğer kullanıcıların hizmetini olumsuz etkileyecek davranışlardan kaçınılması</li>
            <li>Otomatik araçlarla veya botlarla Uygulamaya erişilmemesi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">6. Fikri Mülkiyet</h2>
          <p className="mt-2">
            Uygulama, tasarımı, logosu, içerikleri ve yazılımı telif hakkı ve diğer
            fikri mülkiyet hakları ile korunmaktadır. Kullanıcılara yalnızca kişisel,
            ticari olmayan kullanım için sınırlı bir lisans verilmektedir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">7. Kullanıcı İçerikleri</h2>
          <p className="mt-2">
            Uygulamaya yüklediğiniz dosyalar (PDF, EPUB, TXT) yalnızca sizin erişiminize
            açıktır. Bu dosyaların telif hakkı sorumluluğu size aittir. Yalnızca kullanım
            hakkına sahip olduğunuz dosyaları yüklemeniz gerekmektedir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">8. Sorumluluk Sınırlaması</h2>
          <p className="mt-2">
            Uygulama &quot;olduğu gibi&quot; sunulmaktadır. Okuma hızındaki artış bireysel
            farklılıklara bağlıdır ve garanti edilmemektedir. Uygulama kaynaklı veri kaybı
            veya kesintilerden dolayı sorumluluk kabul edilmemektedir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">9. Fesih</h2>
          <p className="mt-2">
            Bu koşulları ihlal etmeniz durumunda hesabınız askıya alınabilir veya
            sonlandırılabilir. Hesabınızı istediğiniz zaman uygulama içinden silebilirsiniz.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">10. Değişiklikler</h2>
          <p className="mt-2">
            Bu kullanım koşulları zaman zaman güncellenebilir. Önemli değişiklikler
            uygulama içi bildirim ile duyurulacaktır.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">11. Uygulanacak Hukuk</h2>
          <p className="mt-2">
            Bu koşullar Türkiye Cumhuriyeti hukukuna tabidir. Uyuşmazlıklarda
            İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">12. İletişim</h2>
          <p className="mt-2">
            Sorularınız için{' '}
            <a href="mailto:destek@fastread.app" className="text-orange-500 hover:underline">
              destek@fastread.app
            </a>{' '}
            adresine başvurabilirsiniz.
          </p>
        </section>
      </div>
    </main>
  );
}
