import type {
  CalibrationPassage,
  CalibrationDifficulty,
} from '@fastread/shared';

const EASY_PASSAGE: CalibrationPassage = {
  id: 'cal-easy-001',
  title: 'Türk Kahve Kültürü',
  difficulty: 'easy',
  word_count: 198,
  estimated_reading_time_seconds: 60,
  content: `Türk kahvesi, yüzyıllardır Anadolu topraklarında yaşayan insanların günlük hayatının ayrılmaz bir parçası olmuştur. İnce öğütülmüş kahve çekirdekleri, soğuk su ve isteğe bağlı olarak şeker ile cezve adı verilen küçük bir bakır kapta hazırlanır. Kahve ateşin üzerinde yavaşça ısıtılır ve köpüğü yükselmeye başladığında ocaktan alınır.

Türk kahvesinin en önemli özelliklerinden biri, pişirildikten sonra süzülmeden fincanla servis edilmesidir. Bu nedenle fincanın dibinde kalın bir telve tabakası oluşur. Geleneksel olarak kahve yanında bir bardak su ikram edilir. Su, kahveden önce içilerek damak temizlenir.

Türk kahvesi sadece bir içecek değil, aynı zamanda bir sosyal ritüeldir. Misafir ağırlamada önemli bir yere sahiptir. Kız isteme törenlerinde gelinin damada kahve sunması köklü bir gelenektir. UNESCO, Türk kahve kültürünü 2013 yılında İnsanlığın Somut Olmayan Kültürel Mirası listesine eklemiştir. Bugün Türk kahvesi dünyanın pek çok ülkesinde tanınmakta ve sevilmektedir.`,
  questions: [
    {
      id: 'cal-easy-q1',
      question_text: 'Türk kahvesi hangi kapta hazırlanır?',
      options: [
        { id: 'a', text: 'Çaydanlık', is_correct: false },
        { id: 'b', text: 'Cezve', is_correct: true },
        { id: 'c', text: 'Tencere', is_correct: false },
        { id: 'd', text: 'Demlik', is_correct: false },
      ],
      correct_option_id: 'b',
      explanation: 'Metinde kahvenin "cezve adı verilen küçük bir bakır kapta" hazırlandığı belirtilmektedir.',
    },
    {
      id: 'cal-easy-q2',
      question_text: 'Metnin ana fikri nedir?',
      options: [
        { id: 'a', text: 'Kahve çeşitleri ve hazırlanışları', is_correct: false },
        { id: 'b', text: 'Türk kahvesinin kültürel önemi ve özellikleri', is_correct: true },
        { id: 'c', text: 'UNESCO\'nun kültürel miras listesi', is_correct: false },
        { id: 'd', text: 'Türk mutfağındaki içecekler', is_correct: false },
      ],
      correct_option_id: 'b',
      explanation: 'Metin, Türk kahvesinin hem hazırlanışını hem de kültürel önemini anlatmaktadır.',
    },
    {
      id: 'cal-easy-q3',
      question_text: 'Kahve yanında su ikram edilmesinin nedeni nedir?',
      options: [
        { id: 'a', text: 'Kahvenin sıcaklığını dengelemek için', is_correct: false },
        { id: 'b', text: 'Geleneksel bir zorunluluk olduğu için', is_correct: false },
        { id: 'c', text: 'Damak temizlemek için', is_correct: true },
        { id: 'd', text: 'Susuzluğu gidermek için', is_correct: false },
      ],
      correct_option_id: 'c',
      explanation: 'Metinde "Su, kahveden önce içilerek damak temizlenir" ifadesi yer almaktadır.',
    },
  ],
};

const MEDIUM_PASSAGE: CalibrationPassage = {
  id: 'cal-medium-001',
  title: 'Fotosentez ve Yaşam Döngüsü',
  difficulty: 'medium',
  word_count: 205,
  estimated_reading_time_seconds: 75,
  content: `Fotosentez, yeşil bitkilerin ve bazı mikroorganizmaların güneş enerjisini kimyasal enerjiye dönüştürdüğü karmaşık bir biyokimyasal süreçtir. Bu süreç, yapraklardaki kloroplast organellerinde bulunan klorofil pigmenti aracılığıyla gerçekleşir. Klorofil, özellikle kırmızı ve mavi dalga boylarındaki ışığı absorbe ederken yeşil ışığı yansıtır; bu nedenle bitkiler yeşil görünür.

Fotosentezin ışığa bağımlı tepkimeleri tilakoit zarlarında, ışıktan bağımsız tepkimeleri ise stromada gerçekleşir. Işığa bağımlı aşamada su molekülleri parçalanarak oksijen açığa çıkar ve ATP ile NADPH üretilir. Calvin döngüsü olarak bilinen ikinci aşamada ise karbondioksit, bu enerji taşıyıcıları kullanılarak glikoza dönüştürülür.

Fotosentez, dünya üzerindeki yaşamın temelini oluşturur. Atmosferdeki oksijenin büyük çoğunluğu bu süreç sayesinde üretilir. Ayrıca besin zincirinin ilk halkasını bitkiler oluşturduğundan, tüm heterotrofik canlılar doğrudan ya da dolaylı olarak fotosenteze bağımlıdır. Küresel ısınma bağlamında bitkilerin karbondioksit tutma kapasitesi de ayrıca önem kazanmaktadır.`,
  questions: [
    {
      id: 'cal-medium-q1',
      question_text: 'Fotosentezin ışığa bağımlı tepkimeleri hücrenin hangi bölümünde gerçekleşir?',
      options: [
        { id: 'a', text: 'Stroma', is_correct: false },
        { id: 'b', text: 'Mitokondri', is_correct: false },
        { id: 'c', text: 'Tilakoit zarları', is_correct: true },
        { id: 'd', text: 'Hücre zarı', is_correct: false },
      ],
      correct_option_id: 'c',
      explanation: 'Metinde "ışığa bağımlı tepkimeleri tilakoit zarlarında" gerçekleştiği açıkça belirtilmektedir.',
    },
    {
      id: 'cal-medium-q2',
      question_text: 'Bitkiler neden yeşil görünür?',
      options: [
        { id: 'a', text: 'Yeşil ışığı absorbe ettikleri için', is_correct: false },
        { id: 'b', text: 'Klorofil yeşil ışığı yansıttığı için', is_correct: true },
        { id: 'c', text: 'Yapraklarında yeşil pigment ürettikleri için', is_correct: false },
        { id: 'd', text: 'Güneş ışığını tamamen emdiği için', is_correct: false },
      ],
      correct_option_id: 'b',
      explanation: 'Metinde klorofilin "kırmızı ve mavi dalga boylarındaki ışığı absorbe ederken yeşil ışığı yansıttığı" belirtilmektedir.',
    },
    {
      id: 'cal-medium-q3',
      question_text: 'Fotosentez ile küresel ısınma arasındaki ilişki nedir?',
      options: [
        { id: 'a', text: 'Fotosentez küresel ısınmayı artırır', is_correct: false },
        { id: 'b', text: 'Bitkiler karbondioksit üreterek ısınmaya katkıda bulunur', is_correct: false },
        { id: 'c', text: 'Bitkilerin karbondioksit tutma kapasitesi ısınmayla mücadelede önemlidir', is_correct: true },
        { id: 'd', text: 'Küresel ısınma fotosentezi tamamen durdurur', is_correct: false },
      ],
      correct_option_id: 'c',
      explanation: 'Metinde "bitkilerin karbondioksit tutma kapasitesi de ayrıca önem kazanmaktadır" ifadesiyle bu ilişki vurgulanmaktadır.',
    },
  ],
};

const HARD_PASSAGE: CalibrationPassage = {
  id: 'cal-hard-001',
  title: 'Epistemoloji ve Bilginin Doğası',
  difficulty: 'hard',
  word_count: 210,
  estimated_reading_time_seconds: 90,
  content: `Epistemoloji, bilginin doğasını, kapsamını ve sınırlarını inceleyen felsefe dalıdır. Platon'dan bu yana filozoflar, doğru inancın bilgi sayılabilmesi için gerekçelendirilmesi gerektiğini savunmuşlardır. Klasik tanıma göre bilgi, "gerekçelendirilmiş doğru inanç" olarak formüle edilir; ancak Edmund Gettier'in 1963 yılındaki ünlü karşı örnekleri bu tanımın yetersizliğini ortaya koymuştur.

Gettier problemi, bir kişinin doğru olan ve gerekçesi bulunan bir inanca sahip olmasına rağmen, bu inancın tesadüfi koşullar nedeniyle doğru çıktığı durumları gösterir. Örneğin, bir kişi yanılsamalı gerekçelere dayanarak bir sonuca ulaşabilir ve bu sonuç salt şans eseri doğru olabilir. Bu durum, gerekçelendirilmiş doğru inancın bilgi için yeterli olmadığını kanıtlar.

Post-Gettier epistemolojide güvenilircilik, bağlamsalcılık ve erdem epistemolojisi gibi alternatif yaklaşımlar geliştirilmiştir. Güvenilircilik, inancın güvenilir bilişsel süreçlerden kaynaklanması gerektiğini öne sürerken, erdem epistemolojisi bilen öznenin entelektüel erdemlerini merkeze alır. Bu tartışmalar, bilginin tanımlanmasının göründüğünden çok daha karmaşık bir felsefi problem olduğunu göstermektedir.`,
  questions: [
    {
      id: 'cal-hard-q1',
      question_text: 'Gettier problemi, klasik bilgi tanımının hangi eksikliğini ortaya koyar?',
      options: [
        { id: 'a', text: 'Doğruluk koşulunun gereksiz olduğunu', is_correct: false },
        { id: 'b', text: 'Gerekçelendirilmiş doğru inancın bilgi için yeterli olmadığını', is_correct: true },
        { id: 'c', text: 'İnancın her zaman öznel olduğunu', is_correct: false },
        { id: 'd', text: 'Bilginin tanımlanamayacağını', is_correct: false },
      ],
      correct_option_id: 'b',
      explanation: 'Metinde Gettier probleminin "gerekçelendirilmiş doğru inancın bilgi için yeterli olmadığını kanıtladığı" belirtilmektedir.',
    },
    {
      id: 'cal-hard-q2',
      question_text: 'Güvenilircilik ve erdem epistemolojisi yaklaşımları arasındaki temel fark nedir?',
      options: [
        { id: 'a', text: 'Güvenilircilik bilişsel süreçlere, erdem epistemolojisi bilen öznenin niteliklerine odaklanır', is_correct: true },
        { id: 'b', text: 'İkisi de aynı sorunu farklı terimlerle ifade eder', is_correct: false },
        { id: 'c', text: 'Güvenilircilik Platon\'a, erdem epistemolojisi Gettier\'e dayanır', is_correct: false },
        { id: 'd', text: 'Erdem epistemolojisi bilgiyi reddederken güvenilircilik kabul eder', is_correct: false },
      ],
      correct_option_id: 'a',
      explanation: 'Metinde güvenilirciliğin "güvenilir bilişsel süreçleri", erdem epistemolojisinin ise "bilen öznenin entelektüel erdemlerini" merkeze aldığı belirtilmektedir.',
    },
    {
      id: 'cal-hard-q3',
      question_text: 'Metne göre, bilgi felsefesindeki tartışmalardan çıkarılabilecek en genel sonuç nedir?',
      options: [
        { id: 'a', text: 'Bilgi kesin olarak tanımlanabilir', is_correct: false },
        { id: 'b', text: 'Platon\'un tanımı hâlâ geçerlidir', is_correct: false },
        { id: 'c', text: 'Bilginin tanımlanması karmaşık bir felsefi problemdir', is_correct: true },
        { id: 'd', text: 'Modern felsefe bilgi kavramından vazgeçmiştir', is_correct: false },
      ],
      correct_option_id: 'c',
      explanation: 'Metnin son cümlesi "bilginin tanımlanmasının göründüğünden çok daha karmaşık bir felsefi problem olduğunu" açıkça ifade etmektedir.',
    },
  ],
};

export const CALIBRATION_PASSAGES: CalibrationPassage[] = [
  EASY_PASSAGE,
  MEDIUM_PASSAGE,
  HARD_PASSAGE,
];

export function getPassageByDifficulty(
  difficulty: CalibrationDifficulty
): CalibrationPassage {
  const passage = CALIBRATION_PASSAGES.find((p) => p.difficulty === difficulty);
  if (!passage) {
    throw new Error(`No passage found for difficulty: ${difficulty}`);
  }
  return passage;
}

export function calculateComprehensionScore(
  questions: { question_id: string; selected_option_id: string }[],
  passage: CalibrationPassage
): number {
  if (passage.questions.length === 0) return 0;

  let correct = 0;
  for (const answer of questions) {
    const question = passage.questions.find((q) => q.id === answer.question_id);
    if (question && question.correct_option_id === answer.selected_option_id) {
      correct++;
    }
  }

  return (correct / passage.questions.length) * 100;
}
