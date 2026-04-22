import { useState } from 'react';

const CHALLENGE_OPTIONS = [
  'Curriculum content',
  'Course pace',
  'Technical issues',
  'Faculty availability',
  'Support quality',
  'LMS usability',
  'Assignment difficulty',
  'Communication',
  'Batch scheduling',
  'Other',
];

const QUESTIONS = {
  promoter:  { main: '✨ What did you like most about the program?', placeholder: 'Tell us what made your experience great…' },
  passive:   { main: '💡 What can we improve?',                     placeholder: 'Share your suggestions for improvement…' },
  detractor: { main: '😕 What went wrong? Tell us more.',           placeholder: 'Help us understand what didn\'t work…' },
};

export default function FeedbackForm({ bucket, feedbackText, onFeedbackChange, challengeAreas, onChallengeToggle, improvementSuggestion, onImprovementChange }) {
  const q = QUESTIONS[bucket];
  const MAX = 500;

  return (
    <div className="screen">
      <p className="screen-title">{q.main}</p>
      <p className="screen-subtitle">Your honest feedback helps us improve.</p>

      <textarea
        className="feedback-textarea"
        rows={4}
        placeholder={q.placeholder}
        value={feedbackText}
        onChange={e => onFeedbackChange(e.target.value.slice(0, MAX))}
        maxLength={MAX}
      />
      <div className="char-count">{feedbackText.length}/{MAX}</div>

      {bucket === 'detractor' && (
        <>
          <div className="divider" />
          <p style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 14 }}>
            🚧 Select challenge areas (all that apply):
          </p>
          <div className="challenge-grid">
            {CHALLENGE_OPTIONS.map(opt => (
              <button
                key={opt}
                type="button"
                className={`challenge-btn ${challengeAreas.includes(opt) ? 'selected' : ''}`}
                onClick={() => onChallengeToggle(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}

      {bucket !== 'promoter' && (
        <>
          <div className="divider" />
          <p style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 12 }}>
            💬 Any specific improvement suggestion?
          </p>
          <textarea
            className="feedback-textarea"
            rows={3}
            placeholder="e.g. More live sessions, faster ticket resolution…"
            value={improvementSuggestion}
            onChange={e => onImprovementChange(e.target.value.slice(0, 300))}
            maxLength={300}
          />
          <div className="char-count">{improvementSuggestion.length}/300</div>
        </>
      )}
    </div>
  );
}
