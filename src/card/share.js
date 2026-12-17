const shareLabels = {
  idle: 'Share',
  working: 'Opening',
  shared: 'Shared',
  copied: 'Copied',
  error: 'Try again',
};

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const field = document.createElement('textarea');
  field.value = value;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try {
    if (!document.execCommand('copy')) throw new Error('Copy command failed');
  } finally {
    field.remove();
  }
}

const button = document.querySelector('.card-share');
const label = button.querySelector('span');
const status = document.querySelector('.card-live-region');
const url = document.querySelector('link[rel="canonical"]').href;
const announcements = {
  shared: 'Share sheet completed.',
  copied: 'Card link copied.',
  error: 'The card link could not be copied. Try again.',
};
let resetTimer;

function showState(state) {
  clearTimeout(resetTimer);
  button.className = 'card-share card-share--' + state;
  button.disabled = state === 'working';
  label.textContent = shareLabels[state];
  button.setAttribute('aria-label', shareLabels[state] + ' this profile card');
  status.textContent = announcements[state] || '';
  if (announcements[state]) resetTimer = setTimeout(() => showState('idle'), 2200);
}

button.disabled = false;
button.addEventListener('click', async () => {
  showState('working');
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, text: document.querySelector('.card-profile__bio').textContent, url });
      showState('shared');
      return;
    } catch (error) {
      if (error.name === 'AbortError') {
        showState('idle');
        return;
      }
    }
  }
  try {
    await copyText(url);
    showState('copied');
  } catch {
    showState('error');
  }
});
