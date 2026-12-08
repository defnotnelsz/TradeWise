import { useWatch, type FieldValues, type UseFormReturn } from 'react-hook-form'
import { z } from 'zod'

export function useLiveResult<TValues extends FieldValues, TResult>(
  form: UseFormReturn<TValues, undefined, TValues>,
  schema: z.ZodType<TValues>,
  calculate: (values: TValues) => TResult,
): { result: TResult | null; valid: boolean; calculationError: string | null } {
  const values = useWatch({ control: form.control }) as TValues
  const parsed = schema.safeParse(values)
  if (!parsed.success) return { result: null, valid: false, calculationError: null }
  try {
    return { result: calculate(parsed.data), valid: true, calculationError: null }
  } catch (error) {
    return { result: null, valid: false, calculationError: error instanceof Error ? error.message : 'These values could not be calculated.' }
  }
}
