import { loadMysterySpecimen } from './viewer';

const SHARE_PARAM = 'manifest';

const manifestUrlInput = document.getElementById('manifest-url') as HTMLInputElement;
const loadButton = document.getElementById('load-manifest') as HTMLButtonElement;
const copyLinkButton = document.getElementById('copy-share-link') as HTMLButtonElement;
const embedCodeButton = document.getElementById('get-embed-code') as HTMLButtonElement;
const embedCodeContainer = document.getElementById('embed-code-container') as HTMLDivElement;
const embedCodeTextarea = document.getElementById('embed-code') as HTMLTextAreaElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const viewer = document.getElementById('viewer') as HTMLIFrameElement;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const sharedManifestUrl = params.get(SHARE_PARAM);
  if (sharedManifestUrl) {
    manifestUrlInput.value = sharedManifestUrl;
    load(sharedManifestUrl);
  }
});

loadButton.addEventListener('click', () => {
  const url = manifestUrlInput.value.trim();
  if (url) load(url);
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

  copyToClipboard(shareUrl.toString(), copyLinkButton);
});

embedCodeButton.addEventListener('click', () => {
  const url = manifestUrlInput.value.trim();
  if (!url) return;

  const snippet = buildEmbedCode(url);
  embedCodeTextarea.value = snippet;
  embedCodeContainer.classList.add('open');

  copyToClipboard(snippet, embedCodeButton);
});

function buildEmbedCode(manifestUrl: string): string {
  const embedUrl = new URL('embed.html', window.location.href);
  embedUrl.searchParams.set(SHARE_PARAM, manifestUrl);

  return `<iframe src="${embedUrl.toString()}" width="800" height="600" style="border:0;" title="Mystery specimen viewer" allow="fullscreen" allowfullscreen></iframe>`;
}

function copyToClipboard(text: string, button: HTMLButtonElement): void {
  navigator.clipboard.writeText(text).then(() => {
    const originalText = button.textContent;
    button.textContent = 'Copied!';
    setTimeout(() => {
      button.textContent = originalText;
    }, 2000);
  });
}

async function load(manifestUrl: string): Promise<void> {
  setStatus('Loading manifest…', false);
  copyLinkButton.disabled = true;
  embedCodeButton.disabled = true;
  embedCodeContainer.classList.remove('open');
  viewer.src = '';

  try {
    await loadMysterySpecimen(manifestUrl, viewer);
    setStatus('Mystery specimen loaded. Metadata and title have been hidden.', false);
    copyLinkButton.disabled = false;
    embedCodeButton.disabled = false;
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
