// Red → orange → yellow → green gradient across 0–10
const SCORE_COLORS = [
  '#e53935', // 0
  '#ef5350', // 1
  '#f4511e', // 2
  '#fb8c00', // 3
  '#ffa000', // 4
  '#ffca28', // 5
  '#d4e157', // 6
  '#9ccc65', // 7
  '#66bb6a', // 8
  '#43a047', // 9
  '#2e7d32', // 10
];

export default function NPSRating({ onSelect, selected }) {
  return (
    <div className="screen">
      <p className="screen-title">How likely are you to recommend us?</p>
      <p className="screen-subtitle">10 = Extremely likely &nbsp;·&nbsp; 0 = Not at all</p>

      {/* Circles row — negative margin to use full width beyond screen padding */}
      <div style={{
        display: 'flex',
        gap: 5,
        margin: '20px -8px 0',
        padding: '0 0px',
        alignItems: 'center',
      }}>
        {Array.from({ length: 11 }, (_, i) => 10 - i).map(i => {
          const color    = SCORE_COLORS[i];
          const isSelect = selected === i;

          return (
            <button
              key={i}
              onClick={() => onSelect(i)}
              type="button"
              style={{
                flex: 1,
                aspectRatio: '1 / 1',
                borderRadius: '50%',
                border: `2.5px solid ${color}`,
                background: isSelect ? color : '#fff',
                color: isSelect ? '#fff' : color,
                fontWeight: 800,
                fontSize: 'clamp(0.6rem, 2.2vw, 0.9rem)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                transform: isSelect ? 'scale(1.18)' : 'scale(1)',
                boxShadow: isSelect ? `0 3px 12px ${color}66` : 'none',
                WebkitTapHighlightColor: 'transparent',
                lineHeight: 1,
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {i}
            </button>
          );
        })}
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.72rem',
        color: '#9ca3af',
        marginTop: 10,
      }}>
        <span>Extremely likely</span>
        <span>Not likely</span>
      </div>
    </div>
  );
}
