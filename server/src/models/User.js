// A user account. We never store the password itself —
// only a bcrypt hash of it, so a database leak doesn't reveal passwords.
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
)

export default mongoose.model('User', userSchema)
