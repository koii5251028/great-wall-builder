# 砌长城 · Great Wall Builder

A browser-based digital twin of **“Building the Great Wall”**, a 3D-printed Great Wall
building-block kit designed under a National Undergraduate Innovation Training Program
at Tianjin University. Users assemble Great Wall parts on a 20 mm grid, learn what each
part does, and replay any build as step-by-step instructions.

**Live site:** https://great-wall-builder.vercel.app
(front end on Vercel, API on Render, data on MongoDB Atlas. The API is on a free
plan and sleeps when idle, so the first login or gallery load can take up to a minute.)

**Stack:** React, Vite, three.js (React Three Fiber), Node.js, Express, MongoDB (Mongoose), JWT, bcrypt.

## Run it

Needs Node.js 20 or later and a MongoDB database (MongoDB Atlas free tier works).

**1. Back end** (in one terminal)

```bash
cd server
npm install
copy .env.example .env     # macOS/Linux: cp .env.example .env
# edit .env: paste your MongoDB connection string and a long random JWT_SECRET
npm run dev
```

**2. Front end** (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173). The front end
forwards `/api` requests to the back end on port 4000.

## Controls

| Action | How |
|---|---|
| Place a part | pick it on the left, click the baseplate or the top of a brick |
| Rotate | **R** |
| Erase | **E**, then click a piece (**B** to go back to building) |
| Undo | **Ctrl+Z** |
| Orbit / zoom the camera | drag / scroll |
| Step-by-step instructions | **▶ Instructions** at the bottom |

## How it works

| File | What it does |
|---|---|
| `client/src/data/parts.js` | The parts catalog: every block type with its grid size, shape and info card. Sizes come from the original print files (20 mm module, 1 mm tolerance, 10 mm levels). |
| `client/src/lib/placement.js` | The building rules as plain functions: footprints, rotation, and the height-map rule that drops a new piece onto the highest surface beneath it. |
| `client/src/components/Brick.jsx` | Draws one piece in 3D from simple three.js shapes (boxes, extruded outlines with holes, half-cylinders). |
| `client/src/components/Scene.jsx` | The 3D view: turns mouse hits into grid cells and shows a preview of the next piece. |
| `client/src/App.jsx` | App state: the build (an ordered list of placements), undo history, tools and replay. |
| `client/src/data/demoTower.js` | A demo enemy tower generated in building order. |

| `server/src/index.js` | Express server: connects to MongoDB and mounts the API. |
| `server/src/models/` | Database schemas: `User` (username + bcrypt password hash) and `Build` (title, author, ordered placements). |
| `server/src/routes/auth.js` | Register and log in; returns a JWT that proves who the user is. |
| `server/src/routes/builds.js` | Gallery API: list, open, publish, delete own builds. |
| `server/src/middleware/auth.js` | Checks the JWT on routes that need a logged-in user. |
| `client/src/lib/api.js` | Every call from the browser to the API. |

**Key idea:** a build is stored as an *ordered list* of placements. The same data is both
the saved model and its instruction manual — the replay simply shows the first *n* pieces.

## Roadmap

- [x] 3D builder: place, stack, rotate, erase, colours, undo
- [x] Part info cards
- [x] Instruction replay
- [x] Backend (Express + MongoDB): accounts, saved builds, public gallery
- [x] Deployment (Vercel + Render + MongoDB Atlas)
- [ ] Stability check, so overhanging bricks fall
- [ ] Docker setup for local development
- [ ] Import the original SketchUp models (glTF) for true part shapes
