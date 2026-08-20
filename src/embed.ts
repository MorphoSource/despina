import { loadMysterySpecimen } from './viewer';

const SHARE_PARAM = 'manifest';

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const manifestUrl = params.get(SHARE_PARAM);
  const viewer = document.getElementById('viewer') as HTMLIFrameElement;

  if (!manifestUrl) return;

  loadMysterySpecimen(manifestUrl, viewer).catch((error) => {
    console.error('Failed to load manifest:', error);
  });
});
