<div align="center">

# 🎧 Party DJ

**Answer a few questions about the room. Get a party set, mixed live on two YouTube decks.**

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

[Features](#-features) · [Quick start](#-quick-start) · [How it works](#-how-it-works) · [Add songs](#-add-songs) · [API](#-api) · [Deploy](#-before-going-public)

</div>

---

## ✨ Features

| | |
|---|---|
| 🪄 **Set wizard** | Pick languages, styles, favourite artists, mood and crowd size. |
| 🌼 **Wedding mode** | Sets for Haldi, Mehndi, Sangeet, Baraat and Reception. |
| 🎚️ **Two live decks** | One deck plays while the next song waits, then they crossfade. |
| 🔥 **Best part first** | Plays each song's highlight, or tap **Play full** for all of it. |
| 🌊 **Draggable waveform** | Drag to change where a song starts. The app remembers it. |
| ♾️ **Keeps going** | More matching songs are added as the queue runs low. |
| 📝 **Your set, your order** | Reorder, remove or add songs before you start. Swap the next song while it plays. |
| 💾 **Accounts** | Sign in to save sets and add your own songs from YouTube. |

The starter library has **256 songs** across Hindi, Punjabi, Gujarati, Marathi, Tamil, Telugu, Malayalam, Haryanvi, Bhojpuri, Rajasthani, Bengali, Kannada, Korean, Spanish, English and Other — covering Party, Dance, Pop, Romantic, Wedding, Garba, Folk, Lavani, Kuthu, Mass, Melody, Retro, EDM, Hip-Hop, Desi Hip-Hop, Rock, Indie, R&B, Lo-Fi, Devotional, K-Pop, Latin, Afrobeats, Instrumental, Sufi, Sad, Gym, Love and Other.

## 🚀 Quick start

**You need** [Node.js](https://nodejs.org) 22.12 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running on this computer.

### 1. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Generate a secret and paste it into `backend/.env` as `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then add the starter songs and start the API:

```bash
npm run seed
npm run dev
```

### 2. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

### 3. Open the app

Go to **http://localhost:5173** 🎉

> [!TIP]
> After the first time, you only need `npm run dev` in each folder.

## 🔧 Configuration

These settings live in `backend/.env`. Never commit that file.

| Variable | Example value | What it does |
|---|---|---|
| `PORT` | `5000` | Port the API runs on |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/party_dj` | Database connection (required) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Site allowed to call the API |
| `JWT_SECRET` | *a long random value* | Signs login tokens (required) |

If you change `PORT`, also update the proxy in `frontend/vite.config.js`.

## 🧠 How it works

```mermaid
flowchart LR
    A[🪄 Wizard answers] --> B[Set builder]
    L[(Song library)] --> B
    B --> C[📝 Review and reorder]
    C --> D[🎚️ Deck A / Deck B]
    D -- queue runs low --> B
    D -- dragged start points --> L
```

1. **Filter:** language, style and the mood's energy range decide which songs can play.
2. **Score:** favourite artists, crowd size and wedding function decide which are picked first.
3. **Order:** songs follow the mood's energy curve, and songs by the same artist are spread out where possible.
4. **Mix:** near the end of each song's section, the two decks crossfade over 4 seconds.

## 🎵 Add songs

**Just for you:** sign in, choose **Add a song** and paste a YouTube link.

**For everyone:** add a row to `backend/src/data/songs.js`, then run this in `backend`:

```bash
npm run verify:songs
npm run seed
```

> [!NOTE]
> Energy and start points in the starter list are estimates. Dragging the waveform
> fixes a start point for you at once, and for everyone after three drags.

## 📁 Project structure

```text
├── backend/              Node.js, Express, MongoDB (Mongoose)
│   ├── src/
│   │   ├── data/         Starter songs, seed and verify scripts
│   │   ├── middleware/   Login token checks
│   │   ├── models/       User, Song, SavedSet, SongRequest
│   │   ├── routes/       auth, songs, sets
│   │   └── services/     Set builder and YouTube lookup
│   └── test/
└── frontend/             React, Vite, Tailwind CSS
    └── src/
        ├── components/   Wizard, Review, Player, Waveform
        ├── lib/          DeckEngine (the mixer), API client, auth
        └── pages/        Home, Song lists, My sets, Add a song, Login
```

## 📜 Scripts

| Folder | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start the API and restart on changes |
| `backend` | `npm start` | Start the API |
| `backend` | `npm run seed` | Add or update the starter songs |
| `backend` | `npm run verify:songs` | Check that every starter video still works |
| `backend` | `npm test` | Run the tests |
| `frontend` | `npm run dev` | Start the app |
| `frontend` | `npm run build` | Build for production into `dist/` |
| `frontend` | `npm run preview` | Serve the production build locally |

## 🔌 API

<details>
<summary><b>Show all endpoints</b></summary>

<br>

🔒 needs an `Authorization: Bearer <token>` header.

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/health` | Check that the API is up |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` 🔒 | Get the signed-in user |
| `GET` | `/api/songs` | Search songs (`q`, `language`, `genre`) |
| `GET` | `/api/songs/catalog` | Languages, genres and artists with counts |
| `POST` | `/api/songs` 🔒 | Add a song from a YouTube link |
| `POST` | `/api/songs/:id/cue` | Suggest a better start point |
| `POST` | `/api/songs/requests` | Request a missing song |
| `POST` | `/api/sets/generate` | Build a set from wizard answers |
| `GET` | `/api/sets` 🔒 | List your saved sets |
| `POST` | `/api/sets` 🔒 | Save a set |
| `DELETE` | `/api/sets/:id` 🔒 | Delete a saved set |

</details>

## 🌍 Before going public

- [ ] Set `CLIENT_ORIGIN` to your real domain.
- [ ] Use a new `JWT_SECRET`.
- [ ] Run `npm run build` in `frontend`, serve `frontend/dist`, and send `/api` to the backend.
- [ ] Check the app against YouTube's current API terms.

> [!IMPORTANT]
> YouTube's API terms apply. Keep both video players visible. The crossfade plays
> two players at once for up to 4 seconds, so check that against the current terms.
