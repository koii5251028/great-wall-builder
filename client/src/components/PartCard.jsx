// The exhibition label (展签) for the selected part — the digital version
// of the cards placed beside the physical model in the museum.
import { CELL_MM, LEVEL_MM, CATEGORY_PHOTO } from '../data/parts.js'

export default function PartCard({ part }) {
  const { w, d, h } = part.size
  return (
    <aside className="card">
      <figure className="card-photo">
        <img src={`/images/${CATEGORY_PHOTO[part.category]}.jpg`} alt={`Exhibition model, ${part.category.toLowerCase()} detail`} />
      </figure>
      <div className="label">
        <div className="label-thumb">
          <img src={`/parts/${part.id}.png`} alt="" />
        </div>
        <h2>{part.name}</h2>
        <p className="label-zh" lang="zh">{part.nameZh}</p>
        <dl>
          <dt>On the wall</dt>
          <dd>{part.where}</dd>
          <dt>Grid size</dt>
          <dd>
            {w} × {d} cells, {h} {h === 1 ? 'level' : 'levels'}
          </dd>
          <dt>Printed size</dt>
          <dd>
            {w * CELL_MM - 1} × {d * CELL_MM - 1} × {h * LEVEL_MM} mm
          </dd>
        </dl>
        <p className="label-body">{part.info}</p>
      </div>
    </aside>
  )
}
