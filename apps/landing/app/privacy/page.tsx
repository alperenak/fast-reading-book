import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası - FastRead',
  description: 'FastRead uygulaması gizlilik politikası ve KVKK aydınlatma metni',
};

export default function PrivacyPage() {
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

      <h1 className="text-3xl font-extrabold text-gray-900">Gizlilik Politikası</h1>
      <p className="mt-2 text-sm text-gray-500">Son güncelleme: 1 Şubat 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-7 text-gray-700">
        <section>
          <h2 className="text-lg font-bold text-gray-900">1. Veri Sorumlusu</h2>
          <p className="mt-2">
            FastRead uygulaması (&quot;Uygulama&quot;) tarafından toplanan kişisel verileriniz,
            6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) kapsamında
            veri sorumlusu sıfatıyla işlenmektedir.
          </p>
          <p className="mt-2">
            İletişim: <a href="mailto:destek@fastread.app" className="text-orange-500 hover:underline">destek@fastread.app</a>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">2. İşlenen Kişisel Veriler</h2>
          <p className="mt-2">Uygulama kapsamında aşağıdaki kişisel veriler işlenmektedir:</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li><strong>Kimlik bilgileri:</strong> Ad, soyad, e-posta adresi</li>
            <li><strong>Hesap bilgileri:</strong> Kullanıcı ID, profil fotoğrafı (isteğe bağlı)</li>
            <li><strong>Kullanım verileri:</strong> Okuma hızı, okuma süreleri, ilerleme verileri, quiz sonuçları</li>
            <li><strong>Cihaz bilgileri:</strong> Cihaz türü, işletim sistemi versiyonu</li>
            <li><strong>Abonelik bilgileri:</strong> Satın alma durumu, abonelik tipi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">3. Verilerin İşlenme Amaçları</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Kullanıcı hesabının oluşturulması ve yönetimi</li>
            <li>Kişiselleştirilmiş okuma deneyimi sunulması</li>
            <li>Okuma istatistiklerinin hesaplanması ve gösterilmesi</li>
            <li>Abonelik işlemlerinin gerçekleştirilmesi</li>
            <li>Uygulama güvenliğinin sağlanması</li>
            <li>Yasal yükümlülüklerin yerine getirilmesi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">4. Hukuki Dayanak</h2>
          <p className="mt-2">
            Kişisel verileriniz, KVKK&apos;nın 5. maddesi kapsamında aşağıdaki hukuki
            dayanaklara istinaden işlenmektedir:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Açık rızanız</li>
            <li>Sözleşmenin kurulması ve ifası</li>
            <li>Veri sorumlusunun meşru menfaati</li>
            <li>Hukuki yükümlülüklerin yerine getirilmesi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">5. Verilerin Saklanma Süresi</h2>
          <p className="mt-2">
            Kişisel verileriniz, işleme amaçlarının gerektirdiği süre boyunca saklanmaktadır.
            Hesabınızı sildiğinizde, kişisel verileriniz 30 gün içinde kalıcı olarak silinir.
            Yasal yükümlülükler kapsamında tutulması gereken veriler, ilgili mevzuatta öngörülen
            süre boyunca muhafaza edilir.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">6. Verilerin Aktarılması</h2>
          <p className="mt-2">
            Kişisel verileriniz aşağıdaki taraflarla paylaşılabilir:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li><strong>Supabase:</strong> Veritabanı ve kimlik doğrulama hizmetleri</li>
            <li><strong>RevenueCat:</strong> Abonelik yönetimi</li>
            <li><strong>Apple / Google:</strong> Uygulama mağazası ve ödeme işlemleri</li>
          </ul>
          <p className="mt-2">
            Verileriniz yurt dışındaki sunucularda işlenebilmektedir. Bu durumda
            KVKK&apos;nın 9. maddesi kapsamında gerekli güvenlik önlemleri alınmaktadır.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">7. Haklarınız</h2>
          <p className="mt-2">KVKK&apos;nın 11. maddesi kapsamında aşağıdaki haklara sahipsiniz:</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
            <li>İşlenmişse buna ilişkin bilgi talep etme</li>
            <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</li>
            <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
            <li>Eksik veya yanlış işlenmiş olması halinde düzeltilmesini isteme</li>
            <li>KVKK&apos;nın 7. maddesi kapsamında silinmesini veya yok edilmesini isteme</li>
            <li>İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi
              suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
            <li>Kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız halinde
              zararın giderilmesini talep etme</li>
          </ul>
          <p className="mt-2">
            Haklarınızı kullanmak için{' '}
            <a href="mailto:destek@fastread.app" className="text-orange-500 hover:underline">
              destek@fastread.app
            </a>{' '}
            adresine başvurabilirsiniz.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">8. Çerez Politikası</h2>
          <p className="mt-2">
            Web sitemizde teknik olarak gerekli çerezler kullanılmaktadır. Bu çerezler
            sitenin düzgün çalışması için zorunludur ve kişisel veri toplamamaktadır.
            Analitik çerezler yalnızca onayınızla kullanılır.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900">9. Değişiklikler</h2>
          <p className="mt-2">
            Bu gizlilik politikası zaman zaman güncellenebilir. Önemli değişiklikler
            uygulama içi bildirim ile duyurulacaktır. Bu sayfayı düzenli olarak kontrol
            etmenizi öneririz.
          </p>
        </section>
      </div>
    </main>
  );
}
