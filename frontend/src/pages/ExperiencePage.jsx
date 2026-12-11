import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import { EXPERIENCE_LEVELS } from '../data/placeholderDance';
import { formatDuration } from '../utils/videoValidation';
import './ExperiencePage.css';

export default function ExperiencePage() {
  const {
    videoSource,
    experienceLevel,
    setExperienceLevel,
    setPlaybackSpeed,
    navigate,
  } = useDanceSession();

  const handleSelectLevel = (level) => {
    setExperienceLevel(level.id);
    setPlaybackSpeed(level.defaultSpeed);
  };

  let sourceLabel = 'Sample placeholder routine';
  if (videoSource?.type === 'url') {
    sourceLabel = videoSource.videoId
      ? `${videoSource.linkKind} (${videoSource.videoId})`
      : `${videoSource.platform} link ready`;
  } else if (videoSource?.type === 'file') {
    const dur = formatDuration(videoSource.durationSec);
    sourceLabel = dur ? `${videoSource.fileName} (${dur})` : videoSource.fileName;
  } else if (videoSource?.fileName) {
    sourceLabel = videoSource.fileName;
  }

  return (
    <section className="experience-page" aria-labelledby="experience-heading">
      <div className="experience-header">
        <div className="experience-source-pill">
          <span className="experience-source-pill__label">Selected video:</span>
          <span className="experience-source-pill__value">{sourceLabel}</span>
          <button
            type="button"
            className="experience-source-pill__edit"
            onClick={() => navigate(ROUTES.HOME)}
          >
            Change
          </button>
        </div>

        <h1 id="experience-heading" className="experience-title">
          What is your dance experience?
        </h1>
        <p className="experience-subtitle">
          Your selection adjusts how each step is broken down and explained, while preserving the
          core choreography.
        </p>
      </div>

      <div className="level-grid" role="radiogroup" aria-label="Dance experience level">
        {EXPERIENCE_LEVELS.map((level) => {
          const isSelected = experienceLevel === level.id;
          return (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`level-card ${isSelected ? 'is-selected' : ''}`}
              onClick={() => handleSelectLevel(level)}
            >
              <div className="level-card__top">
                <span className="level-card__name">{level.label}</span>
                <span className="level-card__radio" aria-hidden="true" />
              </div>
              <p className="level-card__summary">{level.summary}</p>
              <p className="level-card__detail">{level.detail}</p>
              <span className="level-card__speed-tag">
                Default pace: {level.defaultSpeed}x
              </span>
            </button>
          );
        })}
      </div>

      <div className="experience-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(ROUTES.HOME)}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate(ROUTES.LEARN)}
        >
          Continue to learning studio
        </button>
      </div>

      <div className="experience-footer">
        <PlaceholderNotice
          tone="editorial"
          label="Phase 2 UI"
          detail="Beginner adds count-by-count breakdowns; Intermediate groups phrases; Advanced keeps full detail."
        />
      </div>
    </section>
  );
}
