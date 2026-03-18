# Shark Media Generator

Daily content operations dashboard for managing Facebook pages at scale.

## Deploy to Vercel

### Step 1: Push to GitHub

```bash
cd shark-media-generator
git init
git add .
git commit -m "Shark Media Generator v2"
```

Go to github.com/new, create repo called `shark-media-generator`, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/shark-media-generator.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to vercel.com → sign in with GitHub
2. Click "Add New Project"
3. Import `shark-media-generator`
4. Leave defaults → click Deploy

### Step 3: Enable AI Features (optional)

1. Get API key from console.anthropic.com
2. In Vercel: Settings → Environment Variables
3. Add: ANTHROPIC_API_KEY = your key
4. Redeploy

## Features

- Accounts with product dropdown library + auto Growth/Product mode
- Angle Bank + Custom angles with toggle
- In-app script generation with Content DNA formula
- Script cards with Winners Bank
- Tracker with captions, Meta Suite links, posting checklist
- Performance ratings + daily history log
- Dark/light mode
