// Landing page: the wall's history, how to read a section of it, how the
// physical kit was made, and the way into the builder.
import { PART_BY_ID } from '../data/parts.js'

// A short history, oldest first. Kept to facts that are widely agreed on.
const HISTORY = [
  {
    when: '7th–3rd century BC',
    title: 'Walls between rival states',
    text: 'In the Spring and Autumn and Warring States periods, states such as Chu, Qi, Zhao and Yan raised rammed-earth walls against each other and against horsemen from the steppe.',
  },
  {
    when: '221–206 BC',
    title: 'Qin joins the northern walls',
    text: 'After unifying China, the First Emperor sent the general Meng Tian north. Existing walls of Qin, Zhao and Yan were linked and extended into one long frontier of tamped earth and stone.',
  },
  {
    when: '206 BC – AD 220',
    title: 'Han pushes west',
    text: 'The Han extended the line through the Hexi Corridor towards Dunhuang and the Yumen Pass, guarding the routes later called the Silk Road. In the desert, walls were built from layers of reeds and gravel.',
  },
  {
    when: '5th–13th century',
    title: 'Rebuilt by each dynasty that needed it',
    text: 'The Northern Wei, Northern Qi, Sui and Jin all repaired or added walls along their own borders, so the Great Wall is many walls of different ages rather than one line.',
  },
  {
    when: '1368–1644',
    title: 'The Ming wall of brick and stone',
    text: 'Most of the wall visitors see today is Ming. From the mid-16th century, sections near Beijing were refaced in fired brick, with parapets, shooting holes and drainage spouts. These are the parts in this kit.',
  },
  {
    when: 'From 1569',
    title: 'Qi Jiguang’s enemy towers',
    text: 'Commanding the Jizhou garrison, Qi Jiguang built hollow, two-storey enemy towers (空心敌台) along the ridges, more than a thousand in a few years. Soldiers lived and stored weapons inside and fought from the roof. The model on this site is one of these towers.',
  },
  {
    when: '1987 to today',
    title: 'World heritage, measured',
    text: 'UNESCO listed the Great Wall as a World Heritage Site in 1987. A national survey published in 2012 counted the walls of all periods at about 21,196 km.',
  },
]

// The parts of a Ming wall section, each tied to a part in the kit.
const ANATOMY = [
  { part: 'wall-long', term: 'Wall body', zh: '墙体', text: 'Brick facing over a core of earth and rubble. Bricks are laid in running bond so joints never line up.' },
  { part: 'plate-2x2', term: 'Walkway', zh: '马道', text: 'The paved top of the wall, wide enough for soldiers and supplies to move between towers.' },
  { part: 'cap-2', term: 'Merlons and coping', zh: '垛口', text: 'The toothed parapet on the enemy side. Gaps let defenders look and shoot; capped merlons give cover.' },
  { part: 'hole-slot', term: 'Shooting holes', zh: '射孔', text: 'Small openings below the merlon gaps, for firing down at attackers close to the foot of the wall.' },
  { part: 'spout', term: 'Water spouts', zh: '吐水嘴', text: 'Stone spouts that carry rain off the walkway so water does not soak into the wall and break it apart.' },
]

export default function StoryPage({ onStart, onTour, onPickPart }) {
  return (
    <main className="story">
      <section className="hero">
        <h1 className="hero-title" lang="zh">
          砌长城
        </h1>
        <div className="hero-copy">
          <p className="hero-en">Building the Great Wall, one brick at a time</p>
          <p className="lead">
            A Great Wall building-block kit, first designed and 3D-printed as a physical model, now rebuilt
            in the browser on the same 20 mm grid. Pick up a brick, learn what it did on the real wall,
            and assemble your own tower.
          </p>
          <div className="hero-actions">
            <button className="primary large" onClick={onTour}>
              Build the tower step by step
            </button>
            <button className="large" onClick={onStart}>
              Start from an empty base
            </button>
          </div>
          <p className="hero-links">
            <a className="text-link" href="#history">A short history</a>
            <a className="text-link" href="#anatomy">Reading a wall</a>
            <a className="text-link" href="#process">How the kit was made</a>
          </p>
        </div>
        <figure className="hero-photo">
          <img src="/images/tower-corner.jpg" alt="The printed enemy-tower model on display, with a multicoloured brick base" />
          <figcaption className="exhibit-label">
            <strong>Enemy tower, from the Building the Great Wall kit</strong>
            <span lang="zh">《砌长城》长城积木系列</span>
            <span>3D-printed blocks with hand-made clay figures. National Undergraduate Innovation Training Program, Tianjin University</span>
          </figcaption>
        </figure>
      </section>

      <section className="history" id="history">
        <div className="section-head">
          <h2>Two thousand years of walls</h2>
          <p>
            There is no single Great Wall. It is a series of walls built, abandoned and rebuilt by different states
            over two millennia, in whatever material the land offered.
          </p>
        </div>
        <ol className="timeline">
          {HISTORY.map((h) => (
            <li key={h.when}>
              <span className="when">{h.when}</span>
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="anatomy" id="anatomy">
        <div className="section-head">
          <h2>Reading a wall</h2>
          <p>Each part of a Ming wall section has a job. Every one of them is a piece in the kit; choose one to build with it.</p>
        </div>
        <div className="anatomy-grid">
          <figure className="anatomy-photo">
            <img src="/images/tower-side.jpg" alt="Side of the printed tower, showing brick courses, parapet and shooting holes" />
          </figure>
          <ul className="anatomy-list">
            {ANATOMY.map((a) => (
              <li key={a.part}>
                <button className="anatomy-item" onClick={() => onPickPart(a.part)}>
                  <img src={`/parts/${a.part}.png`} alt="" />
                  <span>
                    <strong>{a.term}</strong> <span className="zh" lang="zh">{a.zh}</span>
                    <span className="desc">{a.text}</span>
                    <span className="use">Build with the {PART_BY_ID[a.part].name.toLowerCase()}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="process" id="process">
        <h2>How the kit was made</h2>
        <ol>
          <li>
            <h3>From survey data to a module</h3>
            <p>
              The team started from measured Great Wall bricks, commonly about 400 × 200 × 100 mm, and set a 20 mm
              base module so that every part fits one grid. The slope of the wall face was simplified to a
              1 in 10 batter after comparing slope data across dynasties.
            </p>
          </li>
          <li>
            <h3>Printing and fitting</h3>
            <p>
              Parts were modelled in SketchUp and printed on Ultimaker printers. Three rounds of prototypes settled
              the fit: every part is 1 mm smaller than its grid size, so neighbours slide together without gaps.
            </p>
          </li>
          <li>
            <h3>In the museum</h3>
            <p>
              The assembled enemy tower travelled to exhibitions in several cities. Labels beside the model explained
              individual parts, such as the water spouts that face inwards so attackers cannot climb them.
            </p>
            <div className="photo-row">
              <img src="/images/tower-top.jpg" alt="Clay defenders on the roof of the tower, behind the parapet" />
              <img src="/images/spout-label.jpg" alt="Visitor figures at the base of the wall, next to the water-spout label" />
            </div>
          </li>
          <li>
            <h3>The digital twin</h3>
            <p>
              This site uses the same parts on the same grid. Every build is stored as the order its bricks were laid,
              so any tower, yours or someone else’s, can be replayed as step-by-step instructions.
            </p>
            <button className="primary" onClick={onTour}>
              Build the tower step by step
            </button>
          </li>
        </ol>
      </section>

      <footer className="story-foot">
        <p>Photographs show the physical model on exhibition. Built with React, three.js, Express and MongoDB.</p>
      </footer>
    </main>
  )
}
