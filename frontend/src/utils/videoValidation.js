/**
 * Video URL parsing and local file validation utilities (Phase 2).
 */

export const MAX_VIDEO_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB
const ACCEPTED_EXTENSIONS = ['.mp4', '.mov', '.webm'];

/**
 * Parse a YouTube or Instagram video URL and extract platform + ID metadata.
 * Returns null if the URL is invalid or from an unsupported domain.
 */
export function parseDanceVideoUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const pathParts = parsed.pathname.split('/').filter(Boolean);

  // YouTube formats: youtube.com/watch?v=ID, youtube.com/shorts/ID, youtu.be/ID
  if (host === 'youtu.be') {
    const videoId = pathParts[0];
    if (!videoId) return null;
    return {
      platform: 'YouTube',
      linkKind: 'YouTube Video',
      videoId,
      normalizedUrl: parsed.toString(),
    };
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    if (pathParts[0] === 'shorts' && pathParts[1]) {
      return {
        platform: 'YouTube',
        linkKind: 'YouTube Short',
        videoId: pathParts[1],
        normalizedUrl: parsed.toString(),
      };
    }
    if (pathParts[0] === 'embed' && pathParts[1]) {
      return {
        platform: 'YouTube',
        linkKind: 'YouTube Video',
        videoId: pathParts[1],
        normalizedUrl: parsed.toString(),
      };
    }
    const vParam = parsed.searchParams.get('v');
    if (vParam) {
      return {
        platform: 'YouTube',
        linkKind: 'YouTube Video',
        videoId: vParam,
        normalizedUrl: parsed.toString(),
      };
    }
    return {
      platform: 'YouTube',
      linkKind: 'YouTube Link (missing video ID)',
      videoId: null,
      incomplete: true,
      normalizedUrl: parsed.toString(),
    };
  }

  // Instagram formats: instagram.com/reel/CODE, instagram.com/p/CODE, instagram.com/tv/CODE
  if (host === 'instagram.com' || host === 'm.instagram.com') {
    const kindSegment = pathParts[0];
    const code = pathParts[1];
    if ((kindSegment === 'reel' || kindSegment === 'reels') && code) {
      return {
        platform: 'Instagram',
        linkKind: 'Instagram Reel',
        videoId: code,
        normalizedUrl: parsed.toString(),
      };
    }
    if (kindSegment === 'p' && code) {
      return {
        platform: 'Instagram',
        linkKind: 'Instagram Post',
        videoId: code,
        normalizedUrl: parsed.toString(),
      };
    }
    if (kindSegment === 'tv' && code) {
      return {
        platform: 'Instagram',
        linkKind: 'Instagram Video',
        videoId: code,
        normalizedUrl: parsed.toString(),
      };
    }
    return {
      platform: 'Instagram',
      linkKind: 'Instagram Link (open specific Reel or Post URL)',
      videoId: null,
      incomplete: true,
      normalizedUrl: parsed.toString(),
    };
  }

  return null;
}

/**
 * Validate a locally selected video File for Phase 2 intake.
 */
export function validateLocalVideoFile(file) {
  if (!file) {
    return { valid: false, error: 'No video file was selected.' };
  }

  const lowerName = file.name.toLowerCase();
  const isVideoMime = Boolean(file.type && file.type.startsWith('video/'));
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!isVideoMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Unsupported format. Please choose an MP4, MOV, or WebM dance video.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'This file appears to be empty. Please choose another video.',
    };
  }

  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: 'This video exceeds 500 MB. Please trim or choose a smaller clip.',
    };
  }

  return { valid: true, error: '' };
}

export function formatFileSize(bytes) {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
