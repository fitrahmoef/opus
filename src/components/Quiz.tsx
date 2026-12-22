'use client'

import Link from 'next/link'
import { useState } from 'react'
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
  const [hasStarted, setHasStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])

  function restart() {
    setAnswers([])
    setStep(0)
    setHasStarted(false)
  }

  if (!hasStarted) {
    const pairs = pairLines(contentLocal, contentId)
    return (
      <section className="quiz">
        <p>{summary}</p>
        <h2>Baca dulu</h2>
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
          Mulai {questions.length} soal
        </button>
      </section>
    )
  }

  if (step === questions.length) {
    const score = questions.filter((item, index) => item.answerIndex === answers[index]).length
    return (
      <section className="quiz">
        <h2 tabIndex={-1} ref={(node) => node?.focus()}>
          Benar {score} dari {questions.length} soal
        </h2>
        <p>
          {score === questions.length
            ? 'Semua tepat. Lanjutkan ke arsip lain.'
            : 'Cek lagi jawaban di bawah, lalu coba sekali lagi.'}
        </p>
        <ol className="quiz-review">
          {questions.map((item, index) => (
            <li key={item.question}>
              <p>{item.question}</p>
              {answers[index] !== item.answerIndex && <p>Jawabanmu: {item.options[answers[index]]}</p>}
              <p>
                <strong>Jawaban benar: {item.options[item.answerIndex]}</strong>
              </p>
            </li>
          ))}
        </ol>
        <div className="actions">
          <button type="button" className="button" onClick={restart}>
            Ulangi kuis
          </button>
          <Link className="button button-outline" href={`/arsip/${slug}`}>
            Baca arsip
          </Link>
          <Link className="button button-outline" href="/">
            Lihat koleksi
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
        Soal {step + 1} dari {questions.length}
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
        <button type="button" className="button" onClick={() => setStep(step + 1)}>
          {step + 1 === questions.length ? 'Lihat hasil' : 'Soal berikutnya'}
        </button>
      )}
    </section>
  )
}
