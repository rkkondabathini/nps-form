# NPS Feedback System — Deployment Guide

---

## STEP 1 — Set up Google Sheets

1. Create a new Google Spreadsheet.
2. Copy the Spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/**SPREADSHEET_ID**/edit`

3. Create **Sheet 1** named exactly: `student_master`
   Add headers in row 1:
   | student_code | email | phone | name | batch |

4. Create **Sheet 2** named exactly: `nps_responses`
   Add headers in row 1:
   | student_code | email | phone | name | batch | nps_score | feedback_text | faculty_rating | ta_rating | coordinator_rating | lms_rating | ticketing_rating | challenge_areas | improvement_suggestion | timestamp |

5. Add your students to `student_master` (one per row, row 2 onwards).

---

## STEP 2 — Deploy Google Apps Script

1. In the Spreadsheet, click **Extensions → Apps Script**.
2. Delete any existing code in `Code.gs`.
3. Paste the entire contents of `backend/Code.gs`.
4. Replace `YOUR_SPREADSHEET_ID_HERE` with your actual Spreadsheet ID.
5. Save (Ctrl+S).
6. Click **Deploy → New deployment**.
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy** → authorize the permissions when prompted.
8. Copy the **Web app URL** — it looks like:
   `https://script.google.com/macros/s/AKfycbxXXXXXXXX/exec`

> **Important:** Every time you change `Code.gs`, you must create a **New deployment** (not "Manage deployments → Edit") for the changes to take effect.

---

## STEP 3 — Configure the Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env` and replace the URL:
```
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec
```

---

## STEP 4 — Run Locally

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

---

## STEP 5 — Build for Production

```bash
cd frontend
npm run build
```

The `dist/` folder contains the static site. Deploy to any of:
- **Netlify**: Drag-and-drop `dist/` at netlify.com/drop
- **Vercel**: `npm i -g vercel && vercel`
- **GitHub Pages**: push `dist/` to `gh-pages` branch
- **Any static host**: upload `dist/` contents

---

## STEP 6 — Hosting on Netlify (Recommended, free)

1. Run `npm run build` in the `frontend` folder.
2. Go to https://app.netlify.com/drop
3. Drag the `frontend/dist` folder onto the page.
4. Done — you get a public URL instantly.
5. To set env variable on Netlify:
   - Site Settings → Environment Variables
   - Add: `VITE_APPS_SCRIPT_URL` = your Apps Script URL
   - Rebuild/redeploy.

---

## TROUBLESHOOTING

### "You are not authorized to submit this feedback"
- The student's code/email/phone isn't in the `student_master` sheet.
- Check for extra spaces or different capitalization.

### CORS errors in the browser console
- Apps Script requires `Content-Type: text/plain` (already set in `api.js`).
- Make sure the deployment is set to "Anyone" (not "Anyone with Google account").
- After any code change, create a **new deployment**.

### Submissions not appearing in the sheet
- Check that the sheet name is exactly `nps_responses` (case-sensitive).
- Check the Apps Script execution logs: Extensions → Apps Script → Executions.

### "Network error" on submit
- Verify `VITE_APPS_SCRIPT_URL` in `.env` is correct and has no trailing spaces.
- Test the URL directly in a browser — you should see `{"status":"NPS API is live"}`.

---

## ARCHITECTURE OVERVIEW

```
Student Browser
     │
     ▼
React App (Vite)
     │  POST JSON { action, ...data }
     ▼
Google Apps Script Web App
     │  SpreadsheetApp.openById()
     ▼
Google Sheets
  ├── student_master   (read — validate)
  └── nps_responses    (read — dedup check, write — save response)
```

---

## SECURITY NOTES

- User is validated **twice**: once on the identity screen, once on the server before writing.
- Duplicate submissions are blocked by checking student_code/email/phone in `nps_responses`.
- The Apps Script URL is not secret — it's safe to expose in a frontend build.
- No passwords or API keys are stored in the frontend.
