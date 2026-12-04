import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders'
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'

import { isNewsDate } from './data/news-publication'

const uiTranslationsSchema = i18nSchema()

export type StarlightTranslationKey = keyof typeof uiTranslationsSchema.shape
export type StarlightTranslations = ReturnType<typeof uiTranslationsSchema.parse>

export const collections = {
    docs: defineCollection({
        loader: docsLoader(),
        schema: docsSchema({
            extend: z.object({
                news: z
                    .object({
                        locale: z.enum(['zh', 'en']),
                        publishedAt: z.string().refine(isNewsDate).optional(),
                    })
                    .optional(),
            }),
        }),
    }),
    i18n: defineCollection({ loader: i18nLoader(), schema: uiTranslationsSchema }),
}
