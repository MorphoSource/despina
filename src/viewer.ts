import { sanitizeManifest } from './sanitize';

export const VIEWER_BASE_URL = 'https://morphosource.github.io/universalviewer/uv.html#?manifest=';

/**
 * Fetches the manifest at `manifestUrl`, strips identifying metadata, and
 * points `viewer` at the result via a `data:` URI so nothing is re-hosted.
 */
export async function loadMysterySpecimen(manifestUrl: string, viewer: HTMLIFrameElement): Promise<void> {
  const response = await fetch(manifestUrl);
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }
  const rawManifest = await response.json();
  const scrubbedManifest = sanitizeManifest(rawManifest);

  const dataUri = 'data:application/json,' + encodeURIComponent(JSON.stringify(scrubbedManifest));
  viewer.src = VIEWER_BASE_URL + encodeURIComponent(dataUri);
}
