// The booklet view of a build: one step at a time, with the parts you need.
import { PART_BY_ID, COLOR_BY_ID } from '../data/parts.js'
import { stepParts } from '../lib/steps.js'

export default function InstructionPanel({ placements, steps, stepIndex, setStepIndex, onExit }) {
  const step = steps[stepIndex]
  const parts = stepParts(placements, step)
  const last = steps.length - 1
  return (
    <aside className="booklet" aria-label="Building instructions">
      <div className="booklet-head">
        <span className="step-no">{stepIndex + 1}</span>
        <span className="step-of">of {steps.length}</span>
        <button className="ghost close" onClick={onExit} aria-label="Close instructions">
          Close
        </button>
      </div>
      <p className="booklet-sub">Add these {step.end - step.start} pieces:</p>
      <ul className="callout">
        {parts.map(({ part, color, count }) => (
          <li key={part + color} title={`${PART_BY_ID[part].name}, ${COLOR_BY_ID[color].name}`}>
            <img src={`/parts/${part}.png`} alt="" />
            <span className="swatch-dot" style={{ background: COLOR_BY_ID[color].hex }} />
            <span className="qty">{count}×</span>
            <span className="pname">{PART_BY_ID[part].name}</span>
          </li>
        ))}
      </ul>
      <div className="booklet-nav">
        <button onClick={() => setStepIndex(Math.max(0, stepIndex - 1))} disabled={stepIndex === 0}>
          Previous
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={stepIndex}
          onChange={(e) => setStepIndex(Number(e.target.value))}
          aria-label="Step"
        />
        <button className="primary" onClick={() => setStepIndex(Math.min(last, stepIndex + 1))} disabled={stepIndex === last}>
          Next
        </button>
      </div>
      <p className="booklet-foot">
        Pieces {step.start + 1}–{step.end} of {placements.length}. Earlier steps are shown faded.
      </p>
    </aside>
  )
}
