import { useEffect, useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type DefaultValues, type FieldValues, type Resolver, type UseFormReturn } from 'react-hook-form'
import { z } from 'zod'
import { useLocation } from 'react-router-dom'
import { brokerFeeExercise, exerciseCalculators } from '@/features/learning/exercises'

const STORAGE_VERSION = 1

function readStoredValues<TValues extends FieldValues>(key: string, schema: z.ZodType<TValues>, defaults: TValues): TValues {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return defaults
    const stored: unknown = JSON.parse(raw)
    if (typeof stored !== 'object' || stored === null || !('version' in stored) || !('values' in stored)) return defaults
    const record = stored as { version: unknown; values: unknown }
    if (record.version !== STORAGE_VERSION) return defaults
    const parsed = schema.safeParse(record.values)
    return parsed.success ? parsed.data : defaults
  } catch {
    return defaults
  }
}

export function usePersistedCalculatorForm<TValues extends FieldValues>(
  id: string,
  schema: z.ZodType<TValues>,
  defaults: TValues,
): { form: UseFormReturn<TValues, undefined, TValues>; resetDefaults: () => void; exerciseMode: boolean } {
  const storageKey = `tradewise:calculator:v${STORAGE_VERSION}:${id}`
  const { search } = useLocation()
  const requested = new URLSearchParams(search).get('exercise')
  const preset = id === 'trading-fees' && requested === brokerFeeExercise.slug ? brokerFeeExercise
    : Object.hasOwn(exerciseCalculators, id) ? exerciseCalculators[id as keyof typeof exerciseCalculators] : undefined
  const parsed = preset?.slug === requested ? schema.safeParse(preset?.values) : null
  const exerciseValues = parsed?.success ? parsed.data : null
  const exerciseMode = exerciseValues !== null
  const initialValues = useRef<TValues | null>(null)
  if (initialValues.current === null) initialValues.current = exerciseValues ?? readStoredValues(storageKey, schema, defaults)

  const form = useForm<TValues, undefined, TValues>({
    defaultValues: initialValues.current as DefaultValues<TValues>,
    resolver: zodResolver(schema as unknown as z.ZodType<FieldValues, FieldValues>) as Resolver<TValues, undefined, TValues>,
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  useEffect(() => {
    if (exerciseMode) return
    const subscription = form.watch((values) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ version: STORAGE_VERSION, values }))
      } catch {
        // Storage can be unavailable in private browsing or when browser storage is disabled.
      }
    })
    return () => subscription.unsubscribe()
  }, [exerciseMode, form, storageKey])

  return { form, resetDefaults: () => form.reset(exerciseValues ?? defaults), exerciseMode }
}
