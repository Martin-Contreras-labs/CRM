// Load .env files
import 'dotenv/config'

// Integration tests run against their own database so they never touch development data.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
}
