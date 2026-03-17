# Lane & Stroke — AI Swim Coach

A personalised swim workout generator powered by Claude AI.

## Features
- Beginner / Intermediate / Advanced workouts
- 1–5 sessions per week
- Goal events: 50m–1500m Freestyle, 100m Backstroke, 100m Butterfly, 100m Breaststroke, 200m IM
- Race date + taper planning (final 2 weeks auto-taper)
- Session types: aerobic base, speed & sprint, technique & drills, race pace

## Project structure
```
swim-coach-app/
├── index.html          ← Frontend (single page)
├── api/
│   └── workout.js      ← Vercel serverless function (keeps API key secret)
├── vercel.json         ← Vercel routing config
├── .env.example        ← Template for environment variables
└── .gitignore
```

## Deploy to Vercel (step by step)

### 1. Get an Anthropic API key
Go to https://console.anthropic.com → API Keys → Create key.

### 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
# Create a new repo at github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/swim-coach-app.git
git push -u origin main
```

### 3. Connect to Vercel
1. Go to https://vercel.com and sign up (free)
2. Click **Add New Project** → Import your GitHub repo
3. Click **Deploy** (default settings are fine)

### 4. Add your API key
1. In your Vercel project → **Settings** → **Environment Variables**
2. Add: `ANTHROPIC_API_KEY` = your key from step 1
3. Click **Save**, then go to **Deployments** → **Redeploy**

Your app is now live at `https://your-project.vercel.app` 🎉

## Local development
```bash
npm i -g vercel        # install Vercel CLI
cp .env.example .env.local
# fill in ANTHROPIC_API_KEY in .env.local
vercel dev             # runs on http://localhost:3000
```

## Customisation ideas
- Add user accounts & session history
- Pace calculator (input 100m PB → get personalised intervals)
- Stroke-specific training blocks
- PWA manifest for home screen install
