import type { PetAction, PetMood, PetStats } from "../types/pet";

interface CarePanelProps {
  petName: string;
  mood: PetMood;
  stats: PetStats;
  onCare: (action: PetAction) => void;
}

const MOOD_COPY: Record<PetMood, string> = {
  happy: "Settled and cheerful",
  hungry: "Ready for a snack",
  sleepy: "Needs a rest",
  excited: "Full of energy",
  neutral: "Doing okay",
  bored: "Wants attention",
};

const STAT_META = [
  { key: "hunger", label: "Fullness", tone: "green" },
  { key: "happiness", label: "Joy", tone: "rose" },
  { key: "energy", label: "Energy", tone: "amber" },
] as const;

export function CarePanel({ petName, mood, stats, onCare }: CarePanelProps) {
  return (
    <section className="dashboard-panel care-panel">
      <div className="panel-heading">
        <p className="eyebrow">Care</p>
        <h2>{petName}</h2>
        <p>{MOOD_COPY[mood]}</p>
      </div>

      <div className="stat-stack">
        {STAT_META.map((stat) => (
          <div className="stat-row" key={stat.key}>
            <div className="stat-row-label">
              <span>{stat.label}</span>
              <strong>{Math.round(stats[stat.key])}%</strong>
            </div>
            <div className="stat-meter">
              <span className={`stat-fill stat-${stat.tone}`} style={{ width: `${stats[stat.key]}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="care-actions">
        <button type="button" className="primary-action" onClick={() => onCare("feed")}>Feed</button>
        <button type="button" className="secondary-action" onClick={() => onCare("play")}>Play</button>
        <button type="button" className="secondary-action" onClick={() => onCare("sleep")}>Rest</button>
      </div>
    </section>
  );
}
