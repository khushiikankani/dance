import { useRef, useState } from 'react';
import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import './HomePage.css';

const ACCEPTED_EXTENSIONS = ['.mp4', '.mov', '.webm'];

function detectSupportedPlatform(rawUrl) {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      return 'YouTube';
    }
    if (host.includes('instagram.com')) {
      return 'Instagram';
    }
    return null;
  } catch {
    return null;
  }
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function HomePage() {
  const { videoSource, selectVideoSource, navigate } = useDanceSession();
  const fileInputRef = useRef(null);

  const [linkInput, setLinkInput] = useState(
    videoSource?.type === 'url' ? videoSource.url || '' : ''
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    const trimmed = linkInput.trim();
    if (!trimmed) {
      setErrorMessage('Please paste a YouTube or Instagram link, or drop a video below.');
      return;
    }
    const platform = detectSupportedPlatform(trimmed);
    if (!platform) {
      setErrorMessage(
        'Only YouTube or Instagram links are supported here. For other clips, please upload your MP4 or MOV video below.'
      );
      return;
    }
    selectVideoSource({
      type: 'url',
      url: trimmed,
      platform,
    });
    navigate(ROUTES.EXPERIENCE);
  };

  const handleSelectedFile = (file) => {
    setErrorMessage('');
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const isVideoMime = file.type.startsWith('video/');
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!isVideoMime && !hasValidExt) {
      setErrorMessage('Please select a valid video file (MP4, MOV, or WebM).');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    selectVideoSource({
      type: 'file',
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'video/mp4',
      objectUrl,
    });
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

  return (
    <section className="home-page" aria-labelledby="hero-heading">
      <div className="home-card">
        {/* Subtle fine-line botanical stem accent */}
        <div className="home-card__botanical" aria-hidden="true">
          <svg viewBox="0 0 120 26" className="botanical-divider">
            <path
              d="M6 13 H46 M74 13 H114"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M60 4 C64 9, 64 17, 60 22 C56 17, 56 9, 60 4 Z"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M52 13 C55 9, 58 9, 60 13 C58 17, 55 17, 52 13 Z"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="none"
            />
            <path
              d="M68 13 C65 9, 62 9, 60 13 C62 17, 65 17, 68 13 Z"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="none"
            />
          </svg>
        </div>

        <p className="home-card__eyebrow">Unrehearsed · AI Dance Studio</p>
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
                    className="selected-video__player"
                  />
                </div>
                <div className="selected-video__info">
                  <div>
                    <p className="selected-video__name">{videoSource.fileName}</p>
                    <p className="selected-video__meta">
                      {formatFileSize(videoSource.fileSize)} · Ready to continue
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
            label="Phase 1 UI"
            detail="File preview & URL validation work live. AI pose extraction connects in Phase 4."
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
