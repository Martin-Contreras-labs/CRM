/** Server-side checks for a form submission, based on how the form is configured in the admin. */

type FormFieldConfig = {
  blockType?: string
  name?: string | null
  label?: string | null
  required?: boolean | null
}

type SubmissionValue = { field: string; value?: unknown }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isEmpty = (v: unknown) =>
  v === undefined || v === null || (typeof v === 'string' && v.trim() === '') || v === false

/**
 * Returns one message per problem (empty array = valid).
 * - required fields must have a value
 * - email fields must look like an email
 * - number fields must be numeric
 */
export const validateSubmission = (
  formFields: FormFieldConfig[] | null | undefined,
  submissionData: SubmissionValue[] | null | undefined,
): { field: string; message: string }[] => {
  const values = new Map((submissionData ?? []).map((d) => [d.field, d.value]))
  const errors: { field: string; message: string }[] = []

  for (const f of formFields ?? []) {
    if (!f.name || f.blockType === 'message') continue
    const label = f.label || f.name
    const value = values.get(f.name)

    if (isEmpty(value)) {
      if (f.required) errors.push({ field: f.name, message: `«${label}» es obligatorio.` })
      continue
    }
    if (f.blockType === 'email' && !EMAIL_RE.test(String(value).trim())) {
      errors.push({ field: f.name, message: `«${label}» no es un correo válido.` })
    }
    if (f.blockType === 'number' && Number.isNaN(Number(value))) {
      errors.push({ field: f.name, message: `«${label}» debe ser un número.` })
    }
  }
  return errors
}
