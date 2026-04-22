// ============================================================
// NPS Feedback System — Google Apps Script Backend
// Deploy as: Web App → Execute as Me → Anyone can access
// ============================================================

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';
const STUDENT_MASTER = 'student_master';
const NPS_RESPONSES  = 'nps_responses';

// --------------- CORS helper ---------------
function setCORSHeaders(output) {
  return output; // Apps Script handles CORS when deployed as Web App
}

// --------------- Entry point ---------------
function doPost(e) {
  try {
    const data   = JSON.parse(e.postData.contents);
    const action = data.action;
    let result;

    if (action === 'validate-user') {
      result = validateUser(data);
    } else if (action === 'submit-nps') {
      result = submitNPS(data);
    } else {
      result = { success: false, message: 'Unknown action' };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Needed for preflight OPTIONS (some clients send it)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'NPS API is live' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// --------------- Validate user ---------------
function validateUser(data) {
  const identifier = (data.identifier || '').toString().toLowerCase().trim();
  if (!identifier) {
    return { success: false, message: 'Please enter your student code, email, or phone.' };
  }

  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(STUDENT_MASTER);
  if (!sheet) return { success: false, message: 'student_master sheet not found.' };

  const rows = sheet.getDataRange().getValues();
  // headers: student_code(0), email(1), phone(2), name(3), batch(4)

  for (let i = 1; i < rows.length; i++) {
    const row         = rows[i];
    const studentCode = (row[0] || '').toString().toLowerCase().trim();
    const email       = (row[1] || '').toString().toLowerCase().trim();
    const phone       = (row[2] || '').toString().toLowerCase().trim();

    if (studentCode === identifier || email === identifier || phone === identifier) {
      return {
        success: true,
        user: {
          student_code: row[0] || '',
          email:        row[1] || '',
          phone:        row[2] || '',
          name:         row[3] || '',
          batch:        row[4] || ''
        }
      };
    }
  }

  return { success: false, message: 'You are not authorized to submit this feedback.' };
}

// --------------- Submit NPS ---------------
function submitNPS(data) {
  const { user, nps_score, feedback_text, faculty_rating, ta_rating,
          coordinator_rating, lms_rating, ticketing_rating,
          challenge_areas, improvement_suggestion } = data;

  if (!user) return { success: false, message: 'Missing user data.' };

  // Re-validate for security
  const identifier = user.student_code || user.email || user.phone || '';
  const validation = validateUser({ identifier });
  if (!validation.success) {
    return { success: false, message: 'User validation failed. Unauthorized.' };
  }

  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(NPS_RESPONSES);
  if (!sheet) return { success: false, message: 'nps_responses sheet not found.' };

  // Duplicate check
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const sc = (rows[i][0] || '').toString().toLowerCase().trim();
    const em = (rows[i][1] || '').toString().toLowerCase().trim();
    const ph = (rows[i][2] || '').toString().toLowerCase().trim();
    const id = identifier.toLowerCase().trim();

    if ((sc && sc === id) || (em && em === id) || (ph && ph === id)) {
      return { success: false, message: 'You have already submitted feedback. Thank you!' };
    }
  }

  // Append response
  sheet.appendRow([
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
    new Date().toISOString()
  ]);

  return { success: true, message: 'Thank you! Your feedback has been recorded.' };
}
