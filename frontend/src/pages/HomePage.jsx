import { useMemo, useRef, useState } from 'react';
import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import {
  formatDuration,
  formatFileSize,
  parseDanceVideoUrl,
  validateLocalVideoFile,
} from '../utils/videoValidation';
import './HomePage.css';

export default function HomePage() {
  const { videoSource, selectVideoSource, updateVideoMetadata, navigate } = useDanceSession();
  const fileInputRef = useRef(null);

  const [linkInput, setLinkInput] = useState(
    videoSource?.type === 'url' ? videoSource.url || '' : ''
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const detectedUrlInfo = useMemo(() => {
    const trimmed = linkInput.trim();
    if (!trimmed) return null;
    return parseDanceVideoUrl(trimmed);
  }, [linkInput]);

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    const trimmed = linkInput.trim();
    if (!trimmed) {
      setErrorMessage('Please paste a YouTube or Instagram link, or drop a video below.');
      return;
    }

    const parsed = parseDanceVideoUrl(trimmed);
    if (!parsed) {
      setErrorMessage(
        'Only YouTube or Instagram video URLs are supported here. For other videos, please upload your MP4 or MOV file below.'
      );
      return;
    }

    if (parsed.incomplete) {
      setErrorMessage(
        `Please paste a specific ${parsed.platform} video or Reel link (e.g. a /watch, /shorts, or /reel URL), or upload the video file directly.`
      );
      return;
    }

    selectVideoSource({
      type: 'url',
      url: parsed.normalizedUrl,
      platform: parsed.platform,
      linkKind: parsed.linkKind,
      videoId: parsed.videoId,
    });
    navigate(ROUTES.EXPERIENCE);
  };

  const handleSelectedFile = (file) => {
    setErrorMessage('');
    if (!file) return;

    const validation = validateLocalVideoFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    selectVideoSource({
      type: 'file',
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'video/mp4',
      objectUrl,
      durationSec: null,
      dimensions: null,
    });
  };

  const handleVideoMetadataLoaded = (e) => {
    const vid = e.currentTarget;
    if (!vid) return;
    const durationSec = Number.isFinite(vid.duration) ? vid.duration : null;
    const dimensions =
      vid.videoWidth && vid.videoHeight ? `${vid.videoWidth}×${vid.videoHeight}` : null;
    updateVideoMetadata({ durationSec, dimensions });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    selectVideoSource(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUseSamplePreview = () => {
    setErrorMessage('');
    selectVideoSource({
      type: 'sample',
      fileName: 'Sample Phrase — 5-Step Choreography (Placeholder)',
    });
    navigate(ROUTES.EXPERIENCE);
  };

  const fileMetaParts = [
    formatFileSize(videoSource?.fileSize),
    formatDuration(videoSource?.durationSec),
    videoSource?.dimensions,
  ].filter(Boolean);

  return (
    <section className="home-page" aria-labelledby="hero-heading">
      <div className="home-card">
        <p className="home-card__eyebrow">Unrehearsed</p>
        <h1 id="hero-heading" className="home-card__title">
          Shall We Dance?
        </h1>
        <p className="home-card__subtitle">
          Break any routine into clear, rotatable 3D steps and learn at your own pace.
        </p>

        {/* Option 1: Paste a video link */}
        <form className="link-form" onSubmit={handleLinkSubmit} noValidate>
          <label htmlFor="dance-url-input" className="sr-only">
            Paste a YouTube or Instagram dance video link
          </label>
          <div className="link-form__row">
            <input
              id="dance-url-input"
              type="url"
              className="link-form__input"
              placeholder="Paste your dance video link here..."
              value={linkInput}
              onChange={(e) => {
                setLinkInput(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
            />
            <button type="submit" className="btn btn-primary link-form__submit">
              Continue
            </button>
          </div>

          {detectedUrlInfo && !detectedUrlInfo.incomplete && (
            <p className="link-form__detected" aria-live="polite">
              Detected: <strong>{detectedUrlInfo.linkKind}</strong> · Private or restricted links
              may require manual upload once backend processing connects.
            </p>
          )}
        </form>

        {/* Option 2: Smaller "or drop a video" upload control */}
        <div className="upload-section">
          <div
            className={`dropzone ${isDraggingOver ? 'is-dragging' : ''} ${
              videoSource?.type === 'file' ? 'has-file' : ''
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              id="dance-video-file"
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov"
              className="sr-only"
              onChange={(e) => handleSelectedFile(e.target.files?.[0])}
            />

            {videoSource?.type !== 'file' ? (
              <label htmlFor="dance-video-file" className="dropzone__trigger">
                <span className="dropzone__primary-text">or drop a video</span>
                <span className="dropzone__hint">
                  Tap to choose from gallery or files · MP4, MOV supported
                </span>
              </label>
            ) : (
              <div className="selected-video">
                <div className="selected-video__player-wrap">
                  <video
                    src={videoSource.objectUrl}
                    controls
                    playsInline
                    onLoadedMetadata={handleVideoMetadataLoaded}
                    className="selected-video__player"
                  />
                </div>
                <div className="selected-video__info">
                  <div>
                    <p className="selected-video__name">{videoSource.fileName}</p>
                    <p className="selected-video__meta">
                      {fileMetaParts.length > 0 ? `${fileMetaParts.join(' · ')} · ` : ''}
                      Ready to continue
                    </p>
                  </div>
                  <div className="selected-video__actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost-rose btn-sm"
                      onClick={handleRemoveFile}
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(ROUTES.EXPERIENCE)}
                    >
                      Proceed
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {errorMessage && (
          <p className="home-card__error" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="home-card__footer">
          <PlaceholderNotice
            tone="editorial"
            label="Phase 2 UI"
            detail="File preview, video metadata, and URL parsing work live. AI pose extraction connects in Phase 4."
          />
          <button
            type="button"
            className="sample-link-btn"
            onClick={handleUseSamplePreview}
          >
            Explore with sample placeholder routine
          </button>
        </div>
      </div>
    </section>
  );
}
