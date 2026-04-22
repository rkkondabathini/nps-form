// Descending: 5 → 1  |  light pastel colors on selection
const EMOJI_DATA = [
  { score: 5, emoji: '😄', selectedBg: '#ecfdf5', selectedBorder: '#6ee7b7', selectedText: '#059669' },
  { score: 4, emoji: '😊', selectedBg: '#fffbeb', selectedBorder: '#fcd34d', selectedText: '#b45309' },
  { score: 3, emoji: '😐', selectedBg: '#fefce8', selectedBorder: '#fde68a', selectedText: '#a16207' },
  { score: 2, emoji: '😕', selectedBg: '#fff7ed', selectedBorder: '#fdba74', selectedText: '#c2410c' },
  { score: 1, emoji: '😵', selectedBg: '#fef2f2', selectedBorder: '#fca5a5', selectedText: '#dc2626' },
];

const CATEGORIES = [
  { key: 'faculty',     label: '🎓 Faculty',             desc: 'Teaching quality' },
  { key: 'ta',          label: '🧑‍💻 Teaching Assistant', desc: 'Support & help' },
  { key: 'coordinator', label: '📋 Coordinator',          desc: 'Communication' },
  { key: 'lms',         label: '💻 LMS Platform',         desc: 'Ease of use' },
  { key: 'ticketing',   label: '🎫 Ticketing',            desc: 'Issue resolution' },
];

function EmojiRating({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {EMOJI_DATA.map(d => {
        const isSelect = value === d.score;
        return (
          <button
            key={d.score}
            type="button"
            onClick={() => onChange(d.score)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              padding: '10px 4px',
              border: `2px solid ${isSelect ? d.selectedBorder : '#e5e7eb'}`,
              borderRadius: 12,
              background: isSelect ? d.selectedBg : '#fff',
              cursor: 'pointer',
              transition: 'all 0.15s',
              transform: isSelect ? 'scale(1.06)' : 'scale(1)',
              boxShadow: isSelect ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{d.emoji}</span>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              color: isSelect ? d.selectedText : '#9ca3af',
            }}>
              {d.score}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function RatingsSection({ ratings, onChange, mandatory }) {
  return (
    <div className="screen">
      <p className="screen-title">Rate your experience 📊</p>
      <p className="screen-subtitle">
        {mandatory
          ? 'Please rate all areas to continue.'
          : 'Optional — rate each area if you wish.'}
      </p>

      {CATEGORIES.map(cat => (
        <div className="rating-group" key={cat.key}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontWeight: 600, fontSize: '0.92rem', color: '#111827' }}>
              {cat.label}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{cat.desc}</span>
          </div>
          <EmojiRating
            value={ratings[cat.key]}
            onChange={v => onChange(cat.key, v)}
          />
        </div>
      ))}
    </div>
  );
}
