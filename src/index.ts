import { sanitizeManifest } from './sanitize';

const VIEWER_BASE_URL = 'https://morphosource.github.io/universalviewer/uv.html#?manifest=';
const SHARE_PARAM = 'manifest';

const manifestUrlInput = document.getElementById('manifest-url') as HTMLInputElement;
const loadButton = document.getElementById('load-manifest') as HTMLButtonElement;
const copyLinkButton = document.getElementById('copy-share-link') as HTMLButtonElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const viewer = document.getElementById('viewer') as HTMLIFrameElement;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const sharedManifestUrl = params.get(SHARE_PARAM);
  if (sharedManifestUrl) {
    manifestUrlInput.value = sharedManifestUrl;
    loadMysterySpecimen(sharedManifestUrl);
  }
});

loadButton.addEventListener('click', () => {
  const url = manifestUrlInput.value.trim();
  if (url) loadMysterySpecimen(url);
});

manifestUrlInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') loadButton.click();
});

copyLinkButton.addEventListener('click', () => {
  const url = manifestUrlInput.value.trim();
  if (!url) return;

  const shareUrl = new URL(window.location.href);
  shareUrl.search = '';
  shareUrl.searchParams.set(SHARE_PARAM, url);

  navigator.clipboard.writeText(shareUrl.toString()).then(() => {
    const originalText = copyLinkButton.textContent;
    copyLinkButton.textContent = 'Copied!';
    setTimeout(() => {
      copyLinkButton.textContent = originalText;
    }, 2000);
  });
});

async function loadMysterySpecimen(manifestUrl: string): Promise<void> {
  setStatus('Loading manifest…', false);
  copyLinkButton.disabled = true;
  viewer.src = '';

  try {
    const response = await fetch(manifestUrl);
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }
    const rawManifest = await response.json();
    const scrubbedManifest = sanitizeManifest(rawManifest);

    const dataUri = 'data:application/json,' + encodeURIComponent(JSON.stringify(scrubbedManifest));
    viewer.src = VIEWER_BASE_URL + encodeURIComponent(dataUri);

    setStatus('Mystery specimen loaded. Metadata and title have been hidden.', false);
    copyLinkButton.disabled = false;
  } catch (error) {
    console.error('Failed to load manifest:', error);
    setStatus(
      `Failed to load manifest. Check that the URL points to a valid IIIF manifest and allows cross-origin requests. (${
        error instanceof Error ? error.message : String(error)
      })`,
      true,
    );
  }
}

function setStatus(message: string, isError: boolean): void {
  statusEl.textContent = message;
  statusEl.classList.toggle('status-error', isError);
}
