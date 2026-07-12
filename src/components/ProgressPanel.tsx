import type { PetProgress } from "../types/pet";

interface ProgressPanelProps {
  progress: PetProgress;
}

const MILESTONE_LABELS: Record<string, string> = {
  "snack-regular": "Snack Regular",
  "play-pal": "Play Pal",
  "first-bond": "First Bond",
};

export function ProgressPanel({ progress }: ProgressPanelProps) {
  const nextLevelProgress = progress.bond % 100;
  const milestones = progress.milestones.length ? progress.milestones : ["first-care"];

  return (
    <section className="dashboard-panel progress-panel">
      <div className="panel-heading">
        <p className="eyebrow">Progress</p>
        <h2>Bond level {progress.level}</h2>
        <p>Care actions build bond and prepare achievement unlocks.</p>
      </div>

      <div className="level-card">
        <div>
          <span>Bond</span>
          <strong>{progress.bond}</strong>
        </div>
        <div className="stat-meter">
          <span className="stat-fill stat-blue" style={{ width: `${nextLevelProgress}%` }} />
        </div>
      </div>

      <div className="progress-stats">
        <div><span>Feeds</span><strong>{progress.totalFeeds}</strong></div>
        <div><span>Plays</span><strong>{progress.totalPlays}</strong></div>
        <div><span>Rests</span><strong>{progress.totalSleeps}</strong></div>
        <div><span>Streak</span><strong>{progress.streak}</strong></div>
      </div>

      <div className="milestone-list">
        {milestones.map((milestone) => (
          <span className="milestone" key={milestone}>
            {MILESTONE_LABELS[milestone] ?? "First Care"}
          </span>
        ))}
      </div>
    </section>
  );
}
