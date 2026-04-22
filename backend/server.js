require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const { google } = require('googleapis');

const app = express();
app.use(cors());
app.use(express.json());

// ── Google Sheets setup ──────────────────────────────────────────────────────
function normalizePrivateKey(key) {
  if (!key) return '';
  return key.replace(/\\n/g, '\n');
}

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key:  normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY),
  },
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets         = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;
const STUDENT_MASTER = 'student_master';
const NPS_RESPONSES  = 'nps_responses';

// ── Helpers ──────────────────────────────────────────────────────────────────
async function findStudent(identifier) {
  const res  = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${STUDENT_MASTER}!A:E`,
  });
  const rows = res.data.values || [];
  const id   = identifier.toString().toLowerCase().trim();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const sc  = (row[0] || '').toString().toLowerCase().trim();
    const em  = (row[1] || '').toString().toLowerCase().trim();
    const ph  = (row[2] || '').toString().toLowerCase().trim();

    if (sc === id || em === id || ph === id) {
      return {
        student_code: row[0] || '',
        email:        row[1] || '',
        phone:        row[2] || '',
        name:         row[3] || '',
        batch:        row[4] || '',
      };
    }
  }
  return null;
}

async function hasAlreadySubmitted(identifier) {
  const res  = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${NPS_RESPONSES}!A:C`,
  });
  const rows = res.data.values || [];
  const id   = identifier.toString().toLowerCase().trim();

  for (let i = 1; i < rows.length; i++) {
    const sc = (rows[i][0] || '').toString().toLowerCase().trim();
    const em = (rows[i][1] || '').toString().toLowerCase().trim();
    const ph = (rows[i][2] || '').toString().toLowerCase().trim();
    if ((sc && sc === id) || (em && em === id) || (ph && ph === id)) return true;
  }
  return false;
}

// ── Routes ───────────────────────────────────────────────────────────────────

// Health check
app.get('/', (req, res) => res.json({ status: 'NPS API is live' }));

// POST /api/validate-user
app.post('/api/validate-user', async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier?.trim()) {
      return res.json({ success: false, message: 'Please enter your student code, email, or phone.' });
    }

    const user = await findStudent(identifier);
    if (user) {
      return res.json({ success: true, user });
    }
    return res.json({ success: false, message: 'You are not authorized to submit this feedback.' });

  } catch (err) {
    console.error('validate-user error:', err.message);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// POST /api/submit-nps
app.post('/api/submit-nps', async (req, res) => {
  try {
    const {
      user, nps_score, feedback_text,
      faculty_rating, ta_rating, coordinator_rating,
      lms_rating, ticketing_rating,
      challenge_areas, improvement_suggestion,
    } = req.body;

    if (!user) return res.json({ success: false, message: 'Missing user data.' });

    // Re-validate for security
    const identifier = user.student_code || user.email || user.phone || '';
    const verified   = await findStudent(identifier);
    if (!verified) {
      return res.json({ success: false, message: 'User validation failed. Unauthorized.' });
    }

    // Duplicate check
    const duplicate = await hasAlreadySubmitted(identifier);
    if (duplicate) {
      return res.json({ success: false, message: 'You have already submitted feedback. Thank you!' });
    }

    // Append response row
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${NPS_RESPONSES}!A:O`,
      valueInputOption: 'RAW',
      resource: {
        values: [[
          user.student_code,
          user.email,
          user.phone,
          user.name,
          user.batch,
          nps_score,
          feedback_text             || '',
          faculty_rating            || '',
          ta_rating                 || '',
          coordinator_rating        || '',
          lms_rating                || '',
          ticketing_rating          || '',
          Array.isArray(challenge_areas) ? challenge_areas.join(', ') : (challenge_areas || ''),
          improvement_suggestion    || '',
          new Date().toISOString(),
        ]],
      },
    });

    return res.json({ success: true, message: 'Thank you! Your feedback has been recorded.' });

  } catch (err) {
    console.error('submit-nps error:', err.message);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// ── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`NPS backend running on http://localhost:${PORT}`));
