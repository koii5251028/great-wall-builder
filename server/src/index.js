// Server entry point: connect to the database, then start listening.
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import buildRoutes from './routes/builds.js'

const { MONGODB_URI, JWT_SECRET, PORT = 4000, CLIENT_ORIGIN } = process.env
if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Missing MONGODB_URI or JWT_SECRET. Copy .env.example to .env and fill it in.')
  process.exit(1)
}

const app = express()
app.use(cors({ origin: CLIENT_ORIGIN || true })) // which websites may call this API
app.use(express.json({ limit: '1mb' })) // builds are sent as JSON

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/builds', buildRoutes)

// any error thrown in a route ends up here instead of crashing the server
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

await mongoose.connect(MONGODB_URI)
console.log('Connected to MongoDB')
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`))
