
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { featuredExercises, lessonBySlug, lessons, phases, toolRoutes } from './curriculum'
import { glossary } from './glossary'
import { brokers, marketReference, resourceEntries, sources, verifiedFeeSchedule } from './references'
import { dailyQuestions, questionsFor } from '../quiz'

describe('learning content registry', () => {
  it('assigns 90 unique daily activities to six phases of 15', () => {
    expect(phases).toHaveLength(6)
    expect(lessons.map(lesson => lesson.day)).toEqual(Array.from({ length: 90 }, (_, i) => i + 1))
    expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(90)
    expect(new Set(lessons.map(lesson => lesson.slug)).size).toBe(90)
    phases.forEach((_, i) => expect(lessons.filter(lesson => lesson.phase === i)).toHaveLength(15))
    for (const lesson of lessons) {
      expect(lesson.id).toMatch(/^day-\d+$/)
      expect(lesson.title.trim().length).toBeGreaterThan(3)
      for (const content of [lesson.explanation, lesson.example, lesson.exercise, lesson.misconception]) {
        expect(content?.trim().length).toBeGreaterThan(10)
      }
      expect(lesson.sourceIds.length).toBeGreaterThan(0)
      lesson.sourceIds.forEach(id => expect(sources[id]).toBeDefined())
      lesson.related.forEach(slug => expect(lessonBySlug[slug]).toBeDefined())
      expect(lesson.jurisdiction).toBeTruthy()
      expect(lesson.duration).toBeGreaterThan(0)
    }
  })

  it('has 180 daily questions, valid answers and complete phase assessments', () => {
    expect(lessons.flatMap(dailyQuestions)).toHaveLength(180)
    const performanceQuestions = questionsFor(lessonBySlug['performance-assessment'])
    expect(performanceQuestions).toHaveLength(10)
    expect(new Set(performanceQuestions.map(question => question.id)).size).toBe(10)
    for (const lesson of lessons) {
      expect(dailyQuestions(lesson)).toHaveLength(2)
      const questions = questionsFor(lesson)
      expect(questions).toHaveLength(lesson.day === 90 ? 20 : lesson.day % 15 === 0 ? 10 : 2)
      expect(new Set(questions.map(question => question.id)).size).toBe(questions.length)
      for (const question of questions) {
        expect(lessonBySlug[question.lessonId]).toBeDefined()
        expect(sources[question.sourceId]).toBeDefined()
        expect(question.explanation.trim()).toBeTruthy()
        if (question.type === 'number') {
          expect(Number.isFinite(question.correct)).toBe(true)
          expect(question.tolerance).toBeGreaterThanOrEqual(0)
        } else {
          expect(new Set(question.options).size).toBe(question.options.length)
          expect(question.correct.length).toBeGreaterThan(0)
          question.correct.forEach(index => expect(question.options[Number(index)]).toBeTruthy())
        }
      }
    }
  })

  it('links glossary entries, activities, source metadata and existing tool routes', () => {
    const routes = readFileSync('src/App.tsx', 'utf8') + readFileSync('src/features/learning/page.tsx', 'utf8')
    expect(glossary.length).toBeGreaterThanOrEqual(80)
    expect(new Set(glossary.map(term => term.id)).size).toBe(glossary.length)
    glossary.forEach(term => expect(term.lesson?.slug).toBeTruthy())
    lessons.flatMap(lesson => lesson.toolIds).forEach(tool => {
      const [route] = toolRoutes[tool]
      expect(routes.includes('path="' + route + '"') || routes.includes('path="' + route.split('/').slice(0, 2).join('/') + '/*"')).toBe(true)
    })
    for (const exercise of featuredExercises) expect(lessonBySlug['day-' + exercise.day].example.length).toBeGreaterThan(20)
    for (const [, source] of resourceEntries) {
      expect(new URL(source.url).protocol).toBe('https:')
      expect(source.publisher).toBeTruthy()
      if (source.checkedOn) expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('does not turn unknown market values or fee schedules into verified defaults', () => {
    for (const rule of marketReference.rules) {
      expect(sources[rule.source]).toBeDefined()
      if (rule.status === 'verified') {
        expect(rule.value).toBeTruthy()
        expect(rule.effectiveDate).toBeTruthy()
        expect(rule.verificationDate).toBeTruthy()
      } else {
        expect(rule.value).toBeNull()
        expect(rule.verificationDate).toBeNull()
      }
    }
    const broker = brokers.find(broker => broker.id === 'dragonfi')!
    expect(broker.minimumDeposit).toBeNull()
    expect(verifiedFeeSchedule(broker)).toBeNull()
    expect(verifiedFeeSchedule(brokers[0])?.exchangeFeePercent).toBe(0.0056)
  })
})
