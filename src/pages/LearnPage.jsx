import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, RotateCcw, Volume2, VolumeX, XCircle } from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import { isSpeechSupported, speakText, stopSpeech } from '../core/tts';
import lessonsData from '../data/lessons.json';

export default function LearnPage() {
  const { lang, tr } = useApp();
  const lessons = lessonsData.lessons || [];
  const [activeLesson, setActiveLesson] = useState(null);
  const [stepIndex, setStepIndex] = useState(0); // 0..scenes.length-1 = scenes, then quiz
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const openLesson = (lesson) => {
    stopSpeech();
    setSpeaking(false);
    setActiveLesson(lesson);
    setStepIndex(0);
    setQuizIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  const toggleSpeak = (text) => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      const ok = speakText(text, lang, () => setSpeaking(false));
      if (ok) setSpeaking(true);
    }
  };

  if (!activeLesson) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('learn')}</h2>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14.5 }}>
            {tr('learn_intro')}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {lessons.map((lesson, idx) => (
            <div
              key={lesson.id}
              className="orange-card"
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div
                    className="shape-hex"
                    style={{
                      width: 42,
                      height: 42,
                      background: 'var(--grad-orange)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <span
                    className="shape-pill"
                    style={{
                      background: 'var(--orange-100)',
                      color: 'var(--orange-800)',
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Clock size={13} />
                    {lesson.minutes} {tr('min_label')}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800 }}>
                  {resolveLText(lesson.title, lang)}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                  {lesson.scenes.length} {tr('scenes_label')} • {lesson.quiz.length} {tr('quizzes_label')}
                </p>
              </div>
              <button className="btn-orange" onClick={() => openLesson(lesson)}>
                <BookOpen size={16} />
                {tr('start_lesson')}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const inQuiz = stepIndex >= activeLesson.scenes.length;
  const totalSteps = activeLesson.scenes.length + activeLesson.quiz.length;
  const currentProgress = quizDone
    ? 100
    : Math.round(((inQuiz ? activeLesson.scenes.length + quizIndex : stepIndex) / totalSteps) * 100);

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <button
          className="btn-outline-orange"
          onClick={() => {
            stopSpeech();
            setActiveLesson(null);
          }}
        >
          ← {tr('all_lessons')}
        </button>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--orange-800)' }}>
          {resolveLText(activeLesson.title, lang)}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ background: 'var(--orange-100)', height: 10, borderRadius: 999, overflow: 'hidden' }}>
        <div
          style={{
            width: `${currentProgress}%`,
            height: '100%',
            background: 'var(--grad-orange)',
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      {!inQuiz && (
        <div className="orange-card shape-squircle" style={{ padding: 26 }}>
          {(() => {
            const scene = activeLesson.scenes[stepIndex];
            const sceneText = resolveLText(scene.text, lang);
            return (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span
                    className="shape-pill"
                    style={{
                      background: 'var(--orange-100)',
                      color: 'var(--orange-800)',
                      padding: '6px 14px',
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    {scene.character}
                  </span>
                  {isSpeechSupported() && (
                    <button className="btn-ghost-orange" onClick={() => toggleSpeak(sceneText)}>
                      {speaking ? <VolumeX size={17} /> : <Volume2 size={17} />}
                      <span>{speaking ? tr('stop_btn') : tr('listen_btn')}</span>
                    </button>
                  )}
                </div>

                <p style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--espresso)', margin: '8px 0 24px' }}>
                  {sceneText}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    className="btn-outline-orange"
                    disabled={stepIndex === 0}
                    onClick={() => {
                      stopSpeech();
                      setSpeaking(false);
                      setStepIndex((i) => Math.max(0, i - 1));
                    }}
                    style={{ opacity: stepIndex === 0 ? 0.45 : 1 }}
                  >
                    {tr('back')}
                  </button>
                  <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
                    {tr('scene_word')} {stepIndex + 1} {tr('of_word')} {activeLesson.scenes.length}
                  </span>
                  <button
                    className="btn-orange"
                    onClick={() => {
                      stopSpeech();
                      setSpeaking(false);
                      setStepIndex((i) => i + 1);
                    }}
                  >
                    {stepIndex + 1 < activeLesson.scenes.length ? tr('next') : tr('start_quiz')}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {inQuiz && !quizDone && (
        <div className="orange-card shape-squircle" style={{ padding: 26 }}>
          {(() => {
            const q = activeLesson.quiz[quizIndex];
            const options = q.options || [];
            const answered = selectedOpt !== null;
            return (
              <>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-700)', marginBottom: 6 }}>
                  {tr('question_word')} {quizIndex + 1} {tr('of_word')} {activeLesson.quiz.length}
                </div>
                <h3 style={{ margin: '0 0 18px', fontSize: 19, fontWeight: 800 }}>{resolveLText(q.q, lang)}</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {options.map((opt, idx) => {
                    const isSelected = selectedOpt === idx;
                    const isRight = idx === q.answer;
                    let border = 'var(--border)';
                    let bg = '#fff';
                    if (answered) {
                      if (isRight) {
                        border = '#16a34a';
                        bg = '#f0fdf4';
                      } else if (isSelected) {
                        border = '#dc2626';
                        bg = '#fef2f2';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        disabled={answered}
                        onClick={() => {
                          setSelectedOpt(idx);
                          if (idx === q.answer) setScore((s) => s + 1);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '14px 16px',
                          borderRadius: 16,
                          border: `2px solid ${border}`,
                          background: bg,
                          cursor: answered ? 'default' : 'pointer',
                          fontSize: 15,
                          fontWeight: 600,
                          color: 'var(--espresso)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <span>{resolveLText(opt.text, lang)}</span>
                        {answered && isRight && <CheckCircle2 size={20} color="#16a34a" />}
                        {answered && isSelected && !isRight && <XCircle size={20} color="#dc2626" />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    style={{
                      marginTop: 16,
                      padding: 14,
                      borderRadius: 16,
                      background: 'var(--orange-50)',
                      border: '1px solid var(--orange-200)',
                    }}
                  >
                    <div style={{ fontWeight: 800, marginBottom: 4, color: selectedOpt === q.answer ? '#15803d' : '#b91c1c' }}>
                      {selectedOpt === q.answer ? tr('correct') : tr('incorrect')}
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 1.5 }}>
                      {resolveLText(options[selectedOpt]?.why, lang)}
                    </div>
                    <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        className="btn-orange"
                        onClick={() => {
                          if (quizIndex + 1 < activeLesson.quiz.length) {
                            setQuizIndex((i) => i + 1);
                            setSelectedOpt(null);
                          } else {
                            setQuizDone(true);
                          }
                        }}
                      >
                        {tr('next')}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {quizDone && (
        <div className="orange-card shape-squircle" style={{ padding: 30, textAlign: 'center' }}>
          <div
            className="shape-hex"
            style={{
              width: 72,
              height: 72,
              margin: '0 auto 14px',
              background: 'var(--grad-orange)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={36} />
          </div>
          <h3 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>{tr('lesson_complete')}</h3>
          <p style={{ fontSize: 16, color: 'var(--muted)', margin: '0 0 20px' }}>
            {tr('you_scored')} <strong>{score}</strong> {tr('out_of')} <strong>{activeLesson.quiz.length}</strong>.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button className="btn-outline-orange" onClick={() => openLesson(activeLesson)}>
              <RotateCcw size={16} />
              {tr('replay_btn')}
            </button>
            <button className="btn-orange" onClick={() => setActiveLesson(null)}>
              {tr('back_lessons')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
