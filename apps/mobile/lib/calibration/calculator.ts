import type { CalibrationResult, CalibrationDifficulty } from '@fastread/shared';

const MIN_WPM = 150;
const MAX_WPM = 800;

export function calculateRawWPM(wordCount: number, readingTimeSeconds: number): number {
  if (readingTimeSeconds <= 0) {
    throw new Error('Okuma süresi sıfır veya negatif olamaz.');
  }
  if (wordCount <= 0) {
    throw new Error('Kelime sayısı sıfır veya negatif olamaz.');
  }
  return (wordCount / readingTimeSeconds) * 60;
}

export function calculateComprehensionFactor(comprehensionScore: number): number {
  const score = Math.max(0, Math.min(100, comprehensionScore));

  // Linear interpolation between known points:
  // 100% -> 1.00, 80% -> 0.95, 60% -> 0.85, 40% -> 0.70, 20% -> 0.55, 0% -> 0.40
  const points = [
    { score: 0, factor: 0.4 },
    { score: 20, factor: 0.55 },
    { score: 40, factor: 0.7 },
    { score: 60, factor: 0.85 },
    { score: 80, factor: 0.95 },
    { score: 100, factor: 1.0 },
  ];

  for (let i = 0; i < points.length - 1; i++) {
    const lower = points[i];
    const upper = points[i + 1];
    if (score >= lower.score && score <= upper.score) {
      const t = (score - lower.score) / (upper.score - lower.score);
      return lower.factor + t * (upper.factor - lower.factor);
    }
  }

  return 1.0;
}

export function calculateRecommendedWPM(rawWPM: number, comprehensionScore: number): number {
  const factor = calculateComprehensionFactor(comprehensionScore);
  const recommended = rawWPM * factor;
  const rounded = Math.round(recommended / 10) * 10;
  return Math.max(MIN_WPM, Math.min(MAX_WPM, rounded));
}

export interface SpeedCategory {
  label: string;
  description: string;
  color: string;
}

export function getSpeedCategory(wpm: number): SpeedCategory {
  if (wpm < 200) {
    return {
      label: 'Başlangıç',
      description: 'Okuma hızınız ortalamanın altında. Düzenli pratikle hızla gelişebilirsiniz.',
      color: '#4CAF50',
    };
  }
  if (wpm < 300) {
    return {
      label: 'Ortalama',
      description: 'Okuma hızınız ortalama seviyede. Hızlı okuma teknikleriyle ilerleme kaydedebilirsiniz.',
      color: '#2196F3',
    };
  }
  if (wpm < 450) {
    return {
      label: 'Hızlı',
      description: 'Ortalamanın üzerinde bir okuma hızına sahipsiniz. Anlama oranını koruyarak devam edin.',
      color: '#FF9800',
    };
  }
  if (wpm < 600) {
    return {
      label: 'Çok Hızlı',
      description: 'Çok iyi bir okuma hızına sahipsiniz. Karmaşık metinlerde anlama oranına dikkat edin.',
      color: '#F44336',
    };
  }
  return {
    label: 'Uzman',
    description: 'Olağanüstü bir okuma hızına sahipsiniz. Anlama kalitesini korumak en büyük hedefiniz olmalı.',
    color: '#9C27B0',
  };
}

export function getImprovementTips(wpm: number, comprehensionScore: number): string[] {
  const tips: string[] = [];

  if (wpm < 200) {
    tips.push('Günde en az 15 dakika RSVP egzersizi yapın.');
    tips.push('Başlangıçta rahat hızınızda okuyun, yavaşça artırın.');
  } else if (wpm < 300) {
    tips.push('Her gün mevcut hızınızın %10 üstünde kısa egzersizler deneyin.');
    tips.push('Farklı zorluk seviyelerinde metinler okuyun.');
  } else {
    tips.push('Hızınızı korurken daha karmaşık metinlere geçin.');
    tips.push('Uzun okuma seanslarıyla dayanıklılığınızı artırın.');
  }

  if (comprehensionScore < 60) {
    tips.push('Anlama oranınız düşük. Hızı biraz düşürüp kavrama odaklı çalışın.');
    tips.push('Okuduğunuz metinleri özetleme alışkanlığı edinin.');
  } else if (comprehensionScore < 80) {
    tips.push('Anlama oranınız iyi. Metinlerdeki anahtar kelimelere odaklanmayı deneyin.');
  } else {
    tips.push('Mükemmel anlama oranı! Hızınızı kademeli olarak artırabilirsiniz.');
  }

  return tips;
}

export function performCalibration(
  wordCount: number,
  readingTimeSeconds: number,
  comprehensionScore: number,
  passageId: string,
  difficulty: CalibrationDifficulty
): CalibrationResult {
  const rawWPM = calculateRawWPM(wordCount, readingTimeSeconds);
  const recommendedWPM = calculateRecommendedWPM(rawWPM, comprehensionScore);

  return {
    passage_id: passageId,
    difficulty,
    reading_time_seconds: Math.round(readingTimeSeconds),
    words_read: wordCount,
    raw_wpm: Math.round(rawWPM),
    comprehension_score: comprehensionScore,
    recommended_wpm: recommendedWPM,
  };
}
