// The gallery API.
//   GET    /api/builds        public list (newest first, no placements — keeps it light)
//   GET    /api/builds/:id    one build with all its placements
//   POST   /api/builds        save a build            (login required)
//   DELETE /api/builds/:id    delete your own build   (login required)
import { Router } from 'express'
import mongoose from 'mongoose'
import Build from '../models/Build.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  const builds = await Build.find({}, { placements: 0 })
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('author', 'username')
  res.json(builds.map((b) => ({ id: b._id, title: b.title, description: b.description, author: b.author?.username, pieceCount: b.pieceCount, createdAt: b.createdAt })))
})

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Build not found.' })
  const b = await Build.findById(req.params.id).populate('author', 'username')
  if (!b) return res.status(404).json({ error: 'Build not found.' })
  res.json({ id: b._id, title: b.title, description: b.description, author: b.author?.username, pieceCount: b.pieceCount, createdAt: b.createdAt, placements: b.placements })
})

router.post('/', requireAuth, async (req, res) => {
  const { title, description, placements } = req.body ?? {}
  if (!title?.trim()) return res.status(400).json({ error: 'Give your build a title.' })
  if (!Array.isArray(placements) || placements.length === 0) return res.status(400).json({ error: 'The build is empty.' })
  const clean = placements.map(({ part, x, z, y, rot, color }) => ({ part, x, z, y, rot, color }))
  const build = await Build.create({ title, description, placements: clean, pieceCount: clean.length, author: req.user.id })
  res.status(201).json({ id: build._id })
})

router.delete('/:id', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Build not found.' })
  const b = await Build.findById(req.params.id)
  if (!b) return res.status(404).json({ error: 'Build not found.' })
  if (b.author.toString() !== req.user.id) return res.status(403).json({ error: 'You can only delete your own builds.' })
  await b.deleteOne()
  res.status(204).end()
})

export default router
