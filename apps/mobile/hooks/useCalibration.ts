import { useState, useCallback, useRef } from 'react';
import type {
  CalibrationDifficulty,
  CalibrationPassage,
  CalibrationResult,
} from '@fastread/shared';
import { getPassageByDifficulty, calculateComprehensionScore } from '../lib/calibration/test-passages';
import { performCalibration, getSpeedCategory, getImprovementTips, SpeedCategory } from '../lib/calibration/calculator';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';

export type CalibrationStep = 'intro' | 'reading' | 'quiz' | 'result';

interface QuizAnswer {
  question_id: string;
  selected_option_id: string;
}

interface UseCalibrationReturn {
  step: CalibrationStep;
  passage: CalibrationPassage | null;
  selectedDifficulty: CalibrationDifficulty | null;
  elapsedSeconds: number;
  currentQuestionIndex: number;
  answers: QuizAnswer[];
  result: CalibrationResult | null;
  speedCategory: SpeedCategory | null;
  tips: string[];
  comprehensionPercent: number;
  saving: boolean;
  selectDifficulty: (difficulty: CalibrationDifficulty) => void;
  startReading: () => void;
  finishReading: () => void;
  answerQuestion: (questionId: string, optionId: string) => void;
  nextQuestion: () => void;
  submitQuiz: () => void;
  saveAndApply: () => Promise<{ error?: string }>;
  reset: () => void;
}

export function useCalibration(): UseCalibrationReturn {
  const user = useAuthStore((s) => s.user);
  const [step, setStep] = useState<CalibrationStep>('intro');
  const [selectedDifficulty, setSelectedDifficulty] = useState<CalibrationDifficulty | null>(null);
  const [passage, setPassage] = useState<CalibrationPassage | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [result, setResult] = useState<CalibrationResult | null>(null);
  const [speedCategory, setSpeedCategory] = useState<SpeedCategory | null>(null);
  const [tips, setTips] = useState<string[]>([]);
  const [comprehensionPercent, setComprehensionPercent] = useState(0);
  const [saving, setSaving] = useState(false);

  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectDifficulty = useCallback((difficulty: CalibrationDifficulty) => {
    setSelectedDifficulty(difficulty);
    setPassage(getPassageByDifficulty(difficulty));
  }, []);

  const startReading = useCallback(() => {
    startTimeRef.current = Date.now();
    setElapsedSeconds(0);
    timerRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    setStep('reading');
  }, []);

  const finishReading = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    setElapsedSeconds(Math.round(elapsed));
    setStep('quiz');
    setCurrentQuestionIndex(0);
    setAnswers([]);
  }, []);

  const answerQuestion = useCallback((questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const existing = prev.findIndex((a) => a.question_id === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { question_id: questionId, selected_option_id: optionId };
        return updated;
      }
      return [...prev, { question_id: questionId, selected_option_id: optionId }];
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setCurrentQuestionIndex((prev) => prev + 1);
  }, []);

  const submitQuiz = useCallback(() => {
    if (!passage || !selectedDifficulty) return;

    const score = calculateComprehensionScore(answers, passage);
    setComprehensionPercent(score);

    const calibResult = performCalibration(
      passage.word_count,
      elapsedSeconds,
      score,
      passage.id,
      selectedDifficulty
    );
    setResult(calibResult);
    setSpeedCategory(getSpeedCategory(calibResult.recommended_wpm));
    setTips(getImprovementTips(calibResult.recommended_wpm, score));
    setStep('result');
  }, [passage, selectedDifficulty, answers, elapsedSeconds]);

  const saveAndApply = useCallback(async (): Promise<{ error?: string }> => {
    if (!result || !user) return { error: 'Sonuç veya oturum bulunamadı.' };

    setSaving(true);

    // Save calibration result
    const { error: insertError } = await supabase.from('calibrations').insert({
      user_id: user.id,
      passage_difficulty: result.difficulty,
      reading_time_seconds: result.reading_time_seconds,
      words_read: result.words_read,
      raw_wpm: result.raw_wpm,
      comprehension_score: result.comprehension_score,
      recommended_wpm: result.recommended_wpm,
    });

    if (insertError) {
      setSaving(false);
      return { error: 'Kalibrasyon sonucu kaydedilemedi.' };
    }

    // Update profile base_wpm
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ base_wpm: result.recommended_wpm, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    setSaving(false);

    if (updateError) {
      return { error: 'Okuma hızı profilinize kaydedilemedi.' };
    }

    return {};
  }, [result, user]);

  const reset = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStep('intro');
    setSelectedDifficulty(null);
    setPassage(null);
    setElapsedSeconds(0);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setResult(null);
    setSpeedCategory(null);
    setTips([]);
    setComprehensionPercent(0);
    setSaving(false);
  }, []);

  return {
    step,
    passage,
    selectedDifficulty,
    elapsedSeconds,
    currentQuestionIndex,
    answers,
    result,
    speedCategory,
    tips,
    comprehensionPercent,
    saving,
    selectDifficulty,
    startReading,
    finishReading,
    answerQuestion,
    nextQuestion,
    submitQuiz,
    saveAndApply,
    reset,
  };
}
