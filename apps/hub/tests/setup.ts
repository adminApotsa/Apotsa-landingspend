import { config } from 'dotenv'

// Load local env so modules that read process.env at import time construct cleanly.
config({ path: '.env.local' })

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/test'
}
