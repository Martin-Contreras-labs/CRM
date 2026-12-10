import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

/**
 * Files go to the INQSOL S3 bucket when S3_BUCKET is set; otherwise they stay on local disk
 * (fine for development, not for production on Vercel).
 */
export const storagePlugins = (): Plugin[] => {
  const bucket = process.env.S3_BUCKET
  if (!bucket) return []
  return [
    s3Storage({
      collections: { media: true },
      bucket,
      config: {
        region: process.env.S3_REGION || 'us-east-1',
        credentials:
          process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
            ? {
                accessKeyId: process.env.S3_ACCESS_KEY_ID,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
              }
            : undefined,
      },
    }),
  ]
}
