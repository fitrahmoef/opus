'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useProgress } from '@/components/Progress'
import { SignUpNote } from '@/components/SignUpNote'
import { useText } from '@/components/SiteContent'
import { pairLines, splitLines } from '@/lib/text'
import type { QuizQuestion } from '@/lib/types'

interface QuizProps {
  slug: string
  summary: string
  contentLocal: string
  contentId: string
  questions: QuizQuestion[]
}

export function Quiz({ slug, summary, contentLocal, contentId, questions }: QuizProps) {
  const t = useText()
  const { isSignedIn, results, finishQuiz } = useProgress()
  const best = results.find((item) => item.slug === slug)
  const [hasStarted, setHasStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])

  function restart() {
    setAnswers([])
    setStep(0)
    setHasStarted(false)
  }

  function advance() {
    if (step + 1 === questions.length) finishQuiz({ slug, answers })
    setStep(step + 1)
  }

  const bestNote = best && <p>{t('kuis.tersimpan', { benar: best.correct, jumlah: best.total })}</p>

  if (!hasStarted) {
    const pairs = pairLines(contentLocal, contentId)
    return (
      <section className="quiz">
        <p>{summary}</p>
        {bestNote}
        <h2>{t('kuis.bacaDulu')}</h2>
        <ul className="quiz-reading">
          {pairs
            ? pairs.map(({ local, indonesian }, index) => (
                <li key={index}>
                  <strong>{local}</strong> {indonesian}
                </li>
              ))
            : splitLines(contentId).map((line, index) => <li key={index}>{line}</li>)}
        </ul>
        <button type="button" className="button" onClick={() => setHasStarted(true)}>
          {t('kuis.mulai', { jumlah: questions.length })}
        </button>
      </section>
    )
  }

  if (step === questions.length) {
    const score = questions.filter((item, index) => item.answerIndex === answers[index]).length
    return (
      <section className="quiz">
        <h2 tabIndex={-1} ref={(node) => node?.focus()}>
          {t('kuis.skor', { benar: score, jumlah: questions.length })}
        </h2>
        <p>
          {score === questions.length
            ? t('kuis.semuaBenar')
            : t('kuis.adaSalah')}
        </p>
        {isSignedIn ? bestNote : <SignUpNote>{t('kuis.simpanTamu')}</SignUpNote>}
        <ol className="quiz-review">
          {questions.map((item, index) => (
            <li key={item.question}>
              <p>{item.question}</p>
              {answers[index] !== item.answerIndex && <p>{t('kuis.jawabanmu', { jawaban: item.options[answers[index]] })}</p>}
              <p>
                <strong>{t('kuis.jawabanBenar', { jawaban: item.options[item.answerIndex] })}</strong>
              </p>
            </li>
          ))}
        </ol>
        <div className="actions">
          <button type="button" className="button" onClick={restart}>
            {t('kuis.ulangi')}
          </button>
          <Link className="button button-outline" href={`/arsip/${slug}`}>
            {t('kuis.bacaArsip')}
          </Link>
          <Link className="button button-outline" href="/">
            {t('kuis.lihatKoleksi')}
          </Link>
        </div>
      </section>
    )
  }

  const { question, options, answerIndex, explanation } = questions[step]
  const chosen = answers[step]
  const hasAnswered = chosen !== undefined

  return (
    <section className="quiz">
      <p>
        {t('kuis.soal', { nomor: step + 1, jumlah: questions.length })}
      </p>
      <progress value={step + (hasAnswered ? 1 : 0)} max={questions.length} aria-label="Kemajuan kuis" />
      <h2 key={step} tabIndex={-1} ref={(node) => node?.focus()}>
        {question}
      </h2>
      <div className="quiz-options">
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            aria-disabled={hasAnswered}
            data-result={
              !hasAnswered ? undefined : index === answerIndex ? 'correct' : index === chosen ? 'wrong' : undefined
            }
            onClick={() => {
              if (!hasAnswered) setAnswers([...answers, index])
            }}
          >
            {option}
            {hasAnswered && index === answerIndex && <span>Benar</span>}
            {hasAnswered && index === chosen && index !== answerIndex && <span>Pilihanmu</span>}
          </button>
        ))}
      </div>
      <div role="status">{hasAnswered && <p className="quiz-explanation">{explanation}</p>}</div>
      {hasAnswered && (
        <button type="button" className="button" onClick={advance}>
          {step + 1 === questions.length ? t('kuis.lihatHasil') : t('kuis.berikutnya')}
        </button>
      )}
    </section>
  )
}
