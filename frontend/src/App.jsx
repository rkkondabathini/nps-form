import { useState } from 'react';
import IdentityCheck  from './components/IdentityCheck.jsx';
import NPSRating      from './components/NPSRating.jsx';
import RatingsSection from './components/RatingsSection.jsx';
import FeedbackForm   from './components/FeedbackForm.jsx';
import ThankYou       from './components/ThankYou.jsx';
import { submitNPS }  from './api.js';

const SCREENS = ['identity', 'nps', 'ratings', 'feedback', 'thankyou'];

const BUCKET = score =>
  score >= 9 ? 'promoter' : score >= 7 ? 'passive' : 'detractor';

const SCREEN_TITLES = {
  identity:  { title: 'Student Feedback',      sub: 'Share your experience with us' },
  nps:       { title: 'Net Promoter Score',    sub: 'How likely would you recommend us?' },
  ratings:   { title: 'Area Ratings',          sub: 'Rate each area of the program' },
  feedback:  { title: 'Your Feedback',         sub: 'Tell us more about your experience' },
  thankyou:  { title: 'Feedback Submitted',    sub: 'Thank you for your time' },
};

export default function App() {
  const [screen,   setScreen]   = useState('identity');
  const [user,     setUser]     = useState(null);
  const [npsScore, setNpsScore] = useState(null);
  const [ratings,  setRatings]  = useState({
    faculty: 0, ta: 0, coordinator: 0, lms: 0, ticketing: 0
  });
  const [feedbackText,         setFeedbackText]         = useState('');
  const [challengeAreas,       setChallengeAreas]       = useState([]);
  const [improvementSuggestion, setImprovementSuggestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const bucket      = npsScore !== null ? BUCKET(npsScore) : null;
  const ratingsMandatory = bucket === 'passive' || bucket === 'detractor';
  const screenIndex = SCREENS.indexOf(screen);
  const progress    = ((screenIndex) / (SCREENS.length - 1)) * 100;

  const meta = SCREEN_TITLES[screen];

  // ---- Navigation helpers ----
  function goNext() {
    if (screen === 'identity') setScreen('nps');
    else if (screen === 'nps')     setScreen('ratings');
    else if (screen === 'ratings') setScreen('feedback');
    else if (screen === 'feedback') handleSubmit();
  }

  function goBack() {
    if (screen === 'nps')      setScreen('identity');
    else if (screen === 'ratings') setScreen('nps');
    else if (screen === 'feedback') setScreen('ratings');
  }

  // ---- Validation per screen ----
  function canAdvance() {
    if (screen === 'nps') return npsScore !== null;
    if (screen === 'ratings' && ratingsMandatory) {
      return Object.values(ratings).every(v => v > 0);
    }
    if (screen === 'feedback') {
      if (bucket === 'detractor') return feedbackText.trim().length >= 10;
      return true;
    }
    return true;
  }

  function handleRatingChange(key, value) {
    setRatings(r => ({ ...r, [key]: value }));
  }

  function toggleChallenge(opt) {
    setChallengeAreas(prev =>
      prev.includes(opt) ? prev.filter(c => c !== opt) : [...prev, opt]
    );
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitNPS({
        user,
        nps_score:              npsScore,
        feedback_text:          feedbackText,
        faculty_rating:         ratings.faculty     || null,
        ta_rating:              ratings.ta          || null,
        coordinator_rating:     ratings.coordinator || null,
        lms_rating:             ratings.lms         || null,
        ticketing_rating:       ratings.ticketing   || null,
        challenge_areas:        challengeAreas,
        improvement_suggestion: improvementSuggestion,
      });

      if (result.success) {
        setScreen('thankyou');
      } else {
        setSubmitError(result.message || 'Submission failed. Please try again.');
      }
    } catch {
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ---- NPS score selection → auto-advance after short delay ----
  function handleNpsSelect(score) {
    setNpsScore(score);
    setTimeout(() => setScreen('ratings'), 600);
  }

  const showBack    = screen !== 'identity' && screen !== 'thankyou';
  const showNext    = screen !== 'identity' && screen !== 'nps' && screen !== 'thankyou';
  const nextLabel   = screen === 'feedback'
    ? (submitting ? 'Submitting…' : 'Submit Feedback 🚀')
    : 'Continue →';

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {showBack && (
            <button
              onClick={goBack}
              style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8, color: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: '1rem' }}
              aria-label="Go back"
            >
              ←
            </button>
          )}
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.sub}</p>
          </div>
        </div>
        {screen !== 'thankyou' && (
          <div className="progress-bar-wrap">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        )}
      </header>

      {/* Screens */}
      {screen === 'identity' && (
        <IdentityCheck onVerified={u => { setUser(u); setScreen('nps'); }} />
      )}

      {screen === 'nps' && (
        <NPSRating selected={npsScore} onSelect={handleNpsSelect} />
      )}

      {screen === 'ratings' && (
        <>
          <RatingsSection
            ratings={ratings}
            onChange={handleRatingChange}
            mandatory={ratingsMandatory}
          />
          {ratingsMandatory && !Object.values(ratings).every(v => v > 0) && (
            <div style={{ padding: '0 24px' }}>
              <div className="alert alert-error">
                Please rate all 5 areas before continuing.
              </div>
            </div>
          )}
        </>
      )}

      {screen === 'feedback' && (
        <FeedbackForm
          bucket={bucket}
          feedbackText={feedbackText}
          onFeedbackChange={setFeedbackText}
          challengeAreas={challengeAreas}
          onChallengeToggle={toggleChallenge}
          improvementSuggestion={improvementSuggestion}
          onImprovementChange={setImprovementSuggestion}
        />
      )}

      {screen === 'thankyou' && (
        <ThankYou user={user} npsScore={npsScore} />
      )}

      {/* Bottom nav */}
      {showNext && (
        <div style={{ padding: '0 24px 32px' }}>
          {submitError && (
            <div className="alert alert-error" style={{ marginBottom: 12 }}>
              {submitError}
            </div>
          )}
          <button
            className="btn-primary"
            onClick={goNext}
            disabled={!canAdvance() || submitting}
          >
            {submitting && <span className="spinner" />}
            {nextLabel}
          </button>

          {screen === 'ratings' && bucket === 'promoter' && (
            <button className="btn-secondary" onClick={() => setScreen('feedback')}>
              Skip ratings →
            </button>
          )}
        </div>
      )}

      {/* Step dots */}
      {screen !== 'thankyou' && (
        <div className="step-dots" style={{ padding: '0 24px 20px' }}>
          {SCREENS.slice(0, -1).map((s, i) => (
            <div key={s} className={`step-dot ${i <= screenIndex ? 'active' : ''}`} />
          ))}
        </div>
      )}
    </div>
  );
}
