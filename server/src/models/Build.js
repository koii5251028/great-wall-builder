// A saved build. `placements` is exactly the ordered list the
// front end uses — so the saved build is also its instruction manual.
import mongoose from 'mongoose'

const placementSchema = new mongoose.Schema(
  {
    part: { type: String, required: true },
    x: { type: Number, required: true },
    z: { type: Number, required: true },
    y: { type: Number, required: true },
    rot: { type: Number, required: true, min: 0, max: 3 },
    color: { type: String, required: true },
  },
  { _id: false },
)

const buildSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    placements: {
      type: [placementSchema],
      validate: [(v) => v.length > 0 && v.length <= 3000, 'A build needs 1–3000 pieces'],
    },
    pieceCount: { type: Number, required: true },
  },
  { timestamps: true },
)

export default mongoose.model('Build', buildSchema)
