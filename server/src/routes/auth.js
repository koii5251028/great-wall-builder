// POST /api/auth/register  and  POST /api/auth/login
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = Router()

function issueToken(user) {
  // the token proves "this request comes from user X" for 7 days
  return jwt.sign({ sub: user._id.toString(), username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

router.post('/register', async (req, res) => {
  const { username, password } = req.body ?? {}
  if (!username || !password) return res.status(400).json({ error: 'Username and password are required.' })
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' })
  if (await User.exists({ username })) return res.status(409).json({ error: 'That username is taken.' })

  const passwordHash = await bcrypt.hash(password, 10) // 10 = how slow (and safe) the hashing is
  const user = await User.create({ username, passwordHash })
  res.status(201).json({ token: issueToken(user), username: user.username })
})

router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {}
  const user = await User.findOne({ username })
  // same message either way, so nobody can probe which usernames exist
  if (!user || !(await bcrypt.compare(password ?? '', user.passwordHash)))
    return res.status(401).json({ error: 'Wrong username or password.' })
  res.json({ token: issueToken(user), username: user.username })
})

export default router
