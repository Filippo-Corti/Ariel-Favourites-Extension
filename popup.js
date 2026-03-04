// popup.js

const textarea = document.getElementById('jsonInput');
const btnSave  = document.getElementById('btnSave');
const btnLoad  = document.getElementById('btnLoad');
const status   = document.getElementById('status');
const preview  = document.getElementById('preview');

function showStatus(msg, type = 'ok') {
  status.textContent = msg;
  status.className = `status ${type}`;
  if (type === 'ok') setTimeout(() => { status.textContent = ''; }, 2500);
}

function renderPreview(courses) {
  preview.innerHTML = '';
  if (!courses.length) return;
  courses.forEach(c => {
    const pill = document.createElement('div');
    pill.className = 'pill';
    pill.title = c.url;
    pill.innerHTML = `
      <span class="pill-dot" style="background:${c.color || '#888'}"></span>
      <span class="pill-name">${c.name}</span>
    `;
    preview.appendChild(pill);
  });
}

// Load existing config from storage
function loadFromStorage() {
  chrome.storage.local.get(['customCourses'], (result) => {
    const courses = result.customCourses || [];
    textarea.value = JSON.stringify(courses, null, 2);
    renderPreview(courses);
    if (courses.length) showStatus(`Loaded ${courses.length} course(s).`);
  });
}

// Save & apply
btnSave.addEventListener('click', () => {
  let courses;
  try {
    courses = JSON.parse(textarea.value.trim() || '[]');
    if (!Array.isArray(courses)) throw new Error('Must be a JSON array.');
    for (const c of courses) {
      if (!c.name || !c.url) throw new Error('Each entry must have "name" and "url".');
    }
  } catch (e) {
    showStatus('⚠ ' + e.message, 'err');
    return;
  }

  chrome.storage.local.set({ customCourses: courses }, () => {
    showStatus(`✓ Saved ${courses.length} course(s). Refresh Ariel to see changes.`);
    renderPreview(courses);

    // Also attempt to reload any open Ariel tab
    chrome.tabs && chrome.tabs.query({ url: ['https://ariel.unimi.it/*', 'https://*.ariel.unimi.it/*'] }, (tabs) => {
      tabs.forEach(tab => chrome.tabs.reload(tab.id));
    });
  });
});

btnLoad.addEventListener('click', loadFromStorage);

// Auto-load on open
loadFromStorage();
