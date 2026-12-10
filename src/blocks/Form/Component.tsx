'use client'
import type { FormFieldBlock, Form as FormType } from '@payloadcms/plugin-form-builder/types'

import { useRouter } from 'next/navigation'
import React, { useCallback, useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import RichText from '@/components/RichText'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import { fields } from './fields'
import { getClientSideURL } from '@/utilities/getURL'

const UI = {
  es: { sending: 'Enviando…', failed: 'No se pudo enviar. Intenta de nuevo.', fix: 'Revisa los campos marcados.' },
  en: { sending: 'Sending…', failed: 'Could not send. Please try again.', fix: 'Please check the highlighted fields.' },
  pt: { sending: 'Enviando…', failed: 'Não foi possível enviar. Tente novamente.', fix: 'Verifique os campos marcados.' },
} as const

const pageLocale = (): keyof typeof UI => {
  const l = typeof document !== 'undefined' ? document.documentElement.lang : 'es'
  return l === 'en' || l === 'pt' ? l : 'es'
}

/** Where the visitor came from: page, language, referrer and utm_* from the URL. */
export const collectTracking = (loc: Pick<Location, 'pathname' | 'search'>, referrer: string, locale: string) => {
  const params = new URLSearchParams(loc.search)
  const utm: Record<string, string> = {}
  for (const k of ['source', 'medium', 'campaign', 'term', 'content']) {
    const v = params.get(`utm_${k}`)
    if (v) utm[k] = v
  }
  return { page: loc.pathname, locale, referrer: referrer || undefined, utm }
}

export type FormBlockType = {
  blockName?: string
  blockType?: 'formBlock'
  enableIntro: boolean
  form: FormType
  introContent?: DefaultTypedEditorState
}

export const FormBlock: React.FC<
  {
    id?: string
  } & FormBlockType
> = (props) => {
  const {
    enableIntro,
    form: formFromProps,
    form: { id: formID, confirmationMessage, confirmationType, redirect, submitButtonLabel } = {},
    introContent,
  } = props

  const formMethods = useForm({
    defaultValues: formFromProps.fields,
  })
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = formMethods

  const [isLoading, setIsLoading] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState<boolean>()
  const [error, setError] = useState<{ message: string } | undefined>()
  const router = useRouter()

  const onSubmit = useCallback(
    (data: FormFieldBlock[]) => {
      let loadingTimerID: ReturnType<typeof setTimeout>
      const submitForm = async () => {
        setError(undefined)

        const dataToSend = Object.entries(data).map(([name, value]) => ({
          field: name,
          value,
        }))

        // delay loading indicator by 1s
        loadingTimerID = setTimeout(() => {
          setIsLoading(true)
        }, 1000)

        try {
          const req = await fetch(`${getClientSideURL()}/api/form-submissions`, {
            body: JSON.stringify({
              form: formID,
              submissionData: dataToSend,
              ...collectTracking(window.location, document.referrer, pageLocale()),
            }),
            headers: {
              'Content-Type': 'application/json',
            },
            method: 'POST',
          })

          const res = await req.json()

          clearTimeout(loadingTimerID)

          if (req.status >= 400) {
            setIsLoading(false)

            const fieldErrors: { message?: string }[] = res.errors?.[0]?.data?.errors ?? []
            setError({
              message: fieldErrors.length
                ? fieldErrors.map((e) => e.message).join(' ')
                : UI[pageLocale()].failed,
            })

            return
          }

          setIsLoading(false)
          setHasSubmitted(true)

          if (confirmationType === 'redirect' && redirect) {
            const { url } = redirect

            const redirectUrl = url

            if (redirectUrl) router.push(redirectUrl)
          }
        } catch (err) {
          console.warn(err)
          setIsLoading(false)
          setError({ message: UI[pageLocale()].failed })
        }
      }

      void submitForm()
    },
    [router, formID, redirect, confirmationType],
  )

  return (
    <div className="w-full">
      {enableIntro && introContent && !hasSubmitted && (
        <RichText className="mb-8 lg:mb-12" data={introContent} enableGutter={false} />
      )}
      <div className="rounded-lg border border-gray-200 bg-white p-5 text-inq-ink shadow-sm lg:p-7">
        <FormProvider {...formMethods}>
          {!isLoading && hasSubmitted && confirmationType === 'message' && (
            <RichText data={confirmationMessage} />
          )}
          {isLoading && !hasSubmitted && <p>{UI[pageLocale()].sending}</p>}
          {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error.message}</p>}
          {!hasSubmitted && (
            <form id={formID} onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-6 flex flex-wrap gap-x-6">
                {formFromProps &&
                  formFromProps.fields &&
                  formFromProps.fields?.map((field, index) => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const Field: React.FC<any> = fields?.[field.blockType as keyof typeof fields]
                    if (Field) {
                      return (
                        <div className="contents" key={index}>
                          <Field
                            form={formFromProps}
                            {...field}
                            {...formMethods}
                            control={control}
                            errors={errors}
                            register={register}
                          />
                        </div>
                      )
                    }
                    return null
                  })}
              </div>

              <button className="inq-btn inq-btn--primary" disabled={isLoading} form={formID} type="submit">
                {submitButtonLabel}
              </button>
            </form>
          )}
        </FormProvider>
      </div>
    </div>
  )
}
