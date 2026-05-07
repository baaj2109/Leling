type Props = {
  emoji: string;
  color: string;
  height?: number;
};

export function HeroBlock({ emoji, color, height = 130 }: Props) {
  return (
    <div
      className="hero-block"
      style={{
        height,
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
      }}
    >
      <span style={{ fontSize: Math.round(height * 0.42), zIndex: 1 }}>
        {emoji}
      </span>
    </div>
  );
}
