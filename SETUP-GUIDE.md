# GST Return Tracker — Complete Setup Guide
### Build Your Own Free, Unlimited API Backend

---

## Why This Is Needed

The RapidAPI key failed in your browser because of **CORS (Cross-Origin Resource Sharing)** — a browser security rule that blocks web pages from directly calling external APIs. The solution is to run a small **server in the cloud** that:

1. Receives requests from your dashboard
2. Calls the GST API server-to-server (no CORS block)
3. Returns the data to your dashboard

**This backend is completely FREE on Vercel (1 million free requests/month).**

---

## Architecture Overview

```
Your Dashboard (browser)
        ↓  calls YOUR backend URL
Your Vercel Backend  ←→  RapidAPI GST Service  ←→  GST Portal
        ↓  returns JSON
Dashboard shows status
```

---

## STEP 1 — Get a FREE RapidAPI Key

1. Go to: **https://rapidapi.com**
2. Click **Sign Up** (top right) — email signup, no credit card needed
3. After login, go to: **https://rapidapi.com/adarshmadrecha/api/gst-return-status**
4. Click the blue **Subscribe to Test** button
5. Select the **Free Plan** (500 requests/day — enough for ~100 clients)
6. Click **Subscribe**
7. Go to the **Endpoints** tab → look at any endpoint's code example on the right
8. Copy the value next to `x-rapidapi-key:` — this is your key (a long string like `abc123def456...`)

**Save this key — you'll need it in Step 3.**

---

## STEP 2 — Create Your Vercel Account (Free)

1. Go to: **https://vercel.com**
2. Click **Sign Up** → choose **Continue with GitHub**
3. If you don't have GitHub: go to **https://github.com** → Sign Up (also free)
4. Once logged into Vercel, you're ready

---

## STEP 3 — Deploy Your Backend to Vercel

### Method A: Upload files directly (easiest, no coding needed)

1. Download the **gst-backend** folder provided with this guide
2. Go to **https://vercel.com/new**
3. Click **"Deploy without a Git repository"** → drag and drop the `gst-backend` folder
4. Vercel will detect it automatically and show a deploy screen

### OR Method B: GitHub (recommended for future updates)

1. Go to **https://github.com/new** → create a new repository named `gst-tracker-api`
2. Click **uploading an existing file** → drag the files from `gst-backend` folder
3. Commit the files
4. Go to **https://vercel.com/new** → **Import Git Repository** → select your repo
5. Click **Deploy**

---

## STEP 4 — Add Your RapidAPI Key to Vercel (CRITICAL)

After deployment, you must add your API key as a secret environment variable:

1. In Vercel dashboard, click your project → **Settings** (top nav)
2. Click **Environment Variables** (left sidebar)
3. Add these variables:

| Name | Value |
|------|-------|
| `RAPIDAPI_KEY` | *(paste your key from Step 1)* |
| `DASHBOARD_SECRET` | *(make up any password, e.g. `MyGSTTracker2025`)* |

4. Click **Save** for each
5. Go to **Deployments** tab → click **Redeploy** (so the variables take effect)

---

## STEP 5 — Find Your Backend URL

After deployment:
1. Go to your project in Vercel dashboard
2. Click **Visit** — your URL looks like: `https://gst-tracker-api-abc123.vercel.app`
3. Test it: open in browser: `https://YOUR-URL.vercel.app/api/gstin?gstin=27BZTPJ4216L1ZU`
4. You should see JSON with ANUP SHARAD JADHAV's filing data ✅

**Copy this base URL — you'll paste it into your dashboard.**

---

## STEP 6 — Use the Dashboard

Open the GST Return Tracker dashboard (React app in Claude.ai):

1. Click the **⚙️ Setup** button in the dashboard header
2. Paste your Vercel URL: `https://your-project.vercel.app`
3. Paste your `DASHBOARD_SECRET` password
4. Click **Save & Connect**
5. Add GSTIN `27BZTPJ4216L1ZU` → name `ANUP SHARAD JADHAV` → click **🔍 Check**
6. Real filing data appears instantly ✅

---

## Rate Limits & Scaling

| Plan | Cost | Daily Requests | Clients Supported |
|------|------|----------------|-------------------|
| RapidAPI Free | ₹0 | 500/day | Up to 500 clients (check once per day each) |
| RapidAPI Basic | ~₹800/month | 10,000/day | Unlimited |

**With 12-hour caching in your backend:** Each GSTIN is only fetched once every 12 hours, so checking 50 clients uses only 50 requests total (not 50 per refresh click).

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `RAPIDAPI_KEY not set` | Check Step 4 — add env variable in Vercel settings and redeploy |
| `HTTP 429` | You've hit the daily limit — wait until midnight or upgrade plan |
| `HTTP 401 Unauthorized` | Your DASHBOARD_SECRET doesn't match what you put in the dashboard |
| `Failed to fetch` | Check that your Vercel URL is correct in the dashboard settings |
| Empty returns array | GSTIN is valid but no returns filed yet, or data not synced (try again in 24hr) |

---

## Your API Endpoint Reference

Once deployed, your personal API works like this:

```
GET https://YOUR-VERCEL-URL.vercel.app/api/gstin?gstin=27BZTPJ4216L1ZU

Headers:
  x-api-key: YOUR_DASHBOARD_SECRET
```

**Response includes:**
- Trade name, legal name, GST status (Active/Cancelled)
- Complete GSTR-1, GSTR-3B, GSTR-9 filing history
- Filing dates for every month
- Registration date, business type, state

---

*Guide version 1.0 — prepared for your GST consultancy practice*
