export default function ThankYou({ user, npsScore }) {
  const bucket =
    npsScore >= 9 ? 'promoter' :
    npsScore >= 7 ? 'passive'  : 'detractor';

  const messages = {
    promoter:  { emoji: '🎉', title: 'You made our day!',     body: 'Thanks for the love. We\'ll keep doing what works.' },
    passive:   { emoji: '🙏', title: 'Thanks for sharing!',   body: 'Your suggestions will help us get better.' },
    detractor: { emoji: '💪', title: 'We hear you.',          body: 'We\'re committed to improving your experience.' },
  };

  const msg = messages[bucket];

  return (
    <div className="screen">
      <div className="thankyou-wrap">
        <div className="thankyou-icon">{msg.emoji}</div>
        <div className="thankyou-title">{msg.title}</div>
        <div className="thankyou-subtitle">{msg.body}</div>

        <div className="user-card">
          <div className="user-card-name">👤 {user.name || 'Student'}</div>
          <div className="user-card-meta">
            {user.batch && <span>📚 {user.batch}</span>}
            {user.email && <span style={{ marginLeft: 12 }}>✉️ {user.email}</span>}
          </div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>Your NPS score:</span>
            <span style={{
              fontWeight: 700,
              fontSize: '1.1rem',
              color: bucket === 'promoter' ? 'var(--success)' :
                     bucket === 'passive'  ? 'var(--warning)' : 'var(--danger)'
            }}>
              {npsScore}/10
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 16 }}>
          You can close this page now.
        </p>
      </div>
    </div>
  );
}
