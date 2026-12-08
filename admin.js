// ============================================
// ADMIN PANEL — Core Logic
// GitHub API + imgBB Integration
// ============================================

(function () {
  'use strict';

  // ============================================
  // STATE
  // ============================================
  let githubOwner = '';
  let githubRepo = '';
  let githubToken = '';
  let contentData = null;
  let originalData = null;
  let contentSha = '';
  let hasUnsavedChanges = false;
  let imgbbApiKey = localStorage.getItem('imgbb_api_key') || '';

  // ============================================
  // DOM REFS
  // ============================================
  const loginScreen = document.getElementById('login-screen');
  const adminLayout = document.getElementById('admin-layout');
  const loginForm = document.getElementById('login-form');
  const loginBtn = document.getElementById('login-btn');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');
  const topbarRepo = document.getElementById('topbar-repo');
  const saveBar = document.getElementById('save-bar');
  const saveBtn = document.getElementById('save-btn');
  const discardBtn = document.getElementById('discard-btn');
  const toastContainer = document.getElementById('toast-container');

  // ============================================
  // TOAST NOTIFICATIONS
  // ============================================
  function showToast(message, type = 'info', duration = 4000) {
    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <div class="toast-message">${message}</div>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hiding');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ============================================
  // GITHUB API
  // ============================================
  async function githubRequest(path, options = {}) {
    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `GitHub API error: ${res.status}`);
    }
    return res.json();
  }

  async function fetchContent() {
    try {
      const data = await githubRequest('/contents/content.json');
      contentSha = data.sha;
      const decoded = atob(data.content);
      // Handle UTF-8 properly
      const bytes = new Uint8Array(decoded.length);
      for (let i = 0; i < decoded.length; i++) {
        bytes[i] = decoded.charCodeAt(i);
      }
      const text = new TextDecoder('utf-8').decode(bytes);
      contentData = JSON.parse(text);
      originalData = JSON.parse(text);
      return contentData;
    } catch (err) {
      throw new Error('Could not fetch content.json: ' + err.message);
    }
  }

  async function saveContent() {
    try {
      contentData._meta.lastUpdated = new Date().toISOString();
      const jsonStr = JSON.stringify(contentData, null, 2);

      // Encode with proper UTF-8 support
      const encoder = new TextEncoder();
      const utf8Bytes = encoder.encode(jsonStr);
      let binary = '';
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      const encoded = btoa(binary);

      const result = await githubRequest('/contents/content.json', {
        method: 'PUT',
        body: JSON.stringify({
          message: '📝 Update portfolio content via Admin Panel',
          content: encoded,
          sha: contentSha
        })
      });

      contentSha = result.content.sha;
      originalData = JSON.parse(jsonStr);
      setUnsavedChanges(false);
      showToast('Changes published! Cloudflare will auto-deploy shortly.', 'success');
    } catch (err) {
      showToast('Failed to save: ' + err.message, 'error');
      throw err;
    }
  }

  // ============================================
  // IMAGE UPLOAD (imgBB)
  // ============================================
  async function uploadImage(file) {
    if (!imgbbApiKey) {
      document.getElementById('imgbb-modal').classList.add('active');
      return null;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showToast('Image uploaded successfully!', 'success');
        return data.data.url;
      } else {
        throw new Error(data.error?.message || 'Upload failed');
      }
    } catch (err) {
      showToast('Image upload failed: ' + err.message, 'error');
      return null;
    }
  }

  // Alternatively, upload image to the GitHub repo itself
  async function uploadImageToGitHub(file, fileName) {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        try {
          const base64 = reader.result.split(',')[1];
          const path = `images/${fileName}`;

          // Check if file exists (to get SHA for update)
          let sha = undefined;
          try {
            const existing = await githubRequest(`/contents/${path}`);
            sha = existing.sha;
          } catch (e) {
            // File doesn't exist, that's fine
          }

          const body = {
            message: `📸 Upload image: ${fileName}`,
            content: base64
          };
          if (sha) body.sha = sha;

          const result = await githubRequest(`/contents/${path}`, {
            method: 'PUT',
            body: JSON.stringify(body)
          });

          showToast(`Image "${fileName}" uploaded to repo!`, 'success');
          resolve(`images/${fileName}`);
        } catch (err) {
          showToast('Image upload failed: ' + err.message, 'error');
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ============================================
  // UNSAVED CHANGES TRACKING
  // ============================================
  function setUnsavedChanges(value) {
    hasUnsavedChanges = value;
    saveBar.classList.toggle('visible', value);
  }

  function markChanged() {
    setUnsavedChanges(true);
  }

  // ============================================
  // LOGIN / AUTH
  // ============================================
  // Check for saved session
  const savedSession = sessionStorage.getItem('admin_session');
  if (savedSession) {
    try {
      const session = JSON.parse(savedSession);
      githubOwner = session.owner;
      githubRepo = session.repo;
      githubToken = session.token;
      initAdmin();
    } catch (e) {
      sessionStorage.removeItem('admin_session');
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.style.display = 'none';

    githubOwner = document.getElementById('github-owner').value.trim();
    githubRepo = document.getElementById('github-repo').value.trim();
    githubToken = document.getElementById('github-token').value.trim();

    if (!githubOwner || !githubRepo || !githubToken) {
      loginError.textContent = 'All fields are required.';
      loginError.style.display = 'block';
      return;
    }

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="spinner"></span> Connecting...';

    try {
      await fetchContent();
      // Save session
      sessionStorage.setItem('admin_session', JSON.stringify({
        owner: githubOwner,
        repo: githubRepo,
        token: githubToken
      }));
      initAdmin();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.style.display = 'block';
      loginBtn.disabled = false;
      loginBtn.textContent = 'Sign In';
    }
  });

  logoutBtn.addEventListener('click', () => {
    if (hasUnsavedChanges && !confirm('You have unsaved changes. Are you sure you want to logout?')) return;
    sessionStorage.removeItem('admin_session');
    location.reload();
  });

  // ============================================
  // INITIALIZE ADMIN PANEL
  // ============================================
  async function initAdmin() {
    loginScreen.style.display = 'none';
    adminLayout.classList.add('active');
    topbarRepo.textContent = `${githubOwner}/${githubRepo}`;

    if (!contentData) {
      try {
        await fetchContent();
      } catch (err) {
        showToast('Failed to load content: ' + err.message, 'error');
        return;
      }
    }

    populateAllForms();
    setupTabs();
    setupSaveActions();
    setupImageUploads();
    setupImgBBKey();

    showToast('Content loaded successfully!', 'success');
  }

  // ============================================
  // TAB SWITCHING
  // ============================================
  function setupTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    const sections = document.querySelectorAll('.admin-section');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        tab.classList.add('active');
        document.querySelector(`[data-section="${target}"]`).classList.add('active');
      });
    });
  }

  // ============================================
  // SAVE & DISCARD
  // ============================================
  function setupSaveActions() {
    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span class="spinner"></span> Publishing...';
      try {
        collectAllData();
        await saveContent();
      } catch (err) {
        // Error already handled in saveContent
      }
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Publish Changes';
    });

    discardBtn.addEventListener('click', () => {
      if (!confirm('Discard all changes?')) return;
      contentData = JSON.parse(JSON.stringify(originalData));
      populateAllForms();
      setUnsavedChanges(false);
      showToast('Changes discarded.', 'warning');
    });

    // Warn before closing
    window.addEventListener('beforeunload', (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  // ============================================
  // IMAGE UPLOAD HANDLERS
  // ============================================
  function setupImageUploads() {
    // Hero photo
    document.getElementById('hero-photo-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      await handleImageUpload(file, 'hero.photo', 'hero-photo-preview', 'hero-photo-url');
    });

    // Life photo
    document.getElementById('life-photo-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      await handleImageUpload(file, 'life.image', 'life-photo-preview', 'life-photo-url');
    });
  }

  async function handleImageUpload(file, dataKey, previewId, urlId) {
    const preview = document.getElementById(previewId);
    const urlEl = document.getElementById(urlId);

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    preview.innerHTML = `<img src="${localUrl}" alt="Preview">`;
    urlEl.textContent = 'Uploading...';

    // Try imgBB first, fall back to GitHub
    let url;
    if (imgbbApiKey) {
      url = await uploadImage(file);
    }
    if (!url) {
      // Upload to GitHub repo
      const ext = file.name.split('.').pop();
      const fileName = `${dataKey.replace('.', '-')}-${Date.now()}.${ext}`;
      url = await uploadImageToGitHub(file, fileName);
    }

    if (url) {
      setNestedValue(contentData, dataKey, url);
      urlEl.textContent = url;
      markChanged();
    }
  }

  // ============================================
  // imgBB KEY SETUP
  // ============================================
  function setupImgBBKey() {
    const saveKeyBtn = document.getElementById('save-imgbb-key');
    const keyInput = document.getElementById('imgbb-api-key');
    keyInput.value = imgbbApiKey;

    saveKeyBtn.addEventListener('click', () => {
      imgbbApiKey = keyInput.value.trim();
      localStorage.setItem('imgbb_api_key', imgbbApiKey);
      document.getElementById('imgbb-modal').classList.remove('active');
      showToast('imgBB API key saved!', 'success');
    });
  }

  // ============================================
  // POPULATE ALL FORMS FROM CONTENT DATA
  // ============================================
  function populateAllForms() {
    if (!contentData) return;

    // Simple data-key fields
    document.querySelectorAll('[data-key]').forEach(el => {
      const key = el.dataset.key;
      const value = getNestedValue(contentData, key);
      if (value !== undefined) {
        if (el.tagName === 'TEXTAREA') {
          el.value = value;
        } else {
          el.value = value;
        }
      }
      // Listen for changes
      el.removeEventListener('input', markChanged);
      el.addEventListener('input', markChanged);
    });

    // Hero photo preview
    if (contentData.hero?.photo) {
      document.getElementById('hero-photo-preview').innerHTML = `<img src="${contentData.hero.photo}" alt="Hero Photo">`;
      document.getElementById('hero-photo-url').textContent = contentData.hero.photo;
    }

    // Life photo preview
    if (contentData.life?.image) {
      document.getElementById('life-photo-preview').innerHTML = `<img src="${contentData.life.image}" alt="Life Photo">`;
      document.getElementById('life-photo-url').textContent = contentData.life.image;
    }

    // Typewriter words
    renderTypewriterWords();

    // Stats
    renderStats();

    // About cards
    renderAboutCards();

    // Projects
    renderProjects();

    // Skills
    renderSkills();
  }

  // ============================================
  // COLLECT ALL DATA FROM FORMS
  // ============================================
  function collectAllData() {
    // Simple data-key fields
    document.querySelectorAll('[data-key]').forEach(el => {
      setNestedValue(contentData, el.dataset.key, el.value);
    });

    // Typewriter words
    const twInputs = document.querySelectorAll('.typewriter-word-input');
    contentData.hero.heading_typewriter = Array.from(twInputs)
      .map(i => i.value.trim())
      .filter(v => v);

    // Stats
    const statRows = document.querySelectorAll('.stat-row');
    contentData.hero.stats = Array.from(statRows).map(row => ({
      value: row.querySelector('.stat-value-input').value,
      label: row.querySelector('.stat-label-input').value
    }));

    // About cards
    const aboutCards = document.querySelectorAll('.about-card-editor');
    contentData.about.cards = Array.from(aboutCards).map(card => ({
      label: card.querySelector('.about-label-input').value,
      title: card.querySelector('.about-title-input').value,
      text: card.querySelector('.about-text-input').value,
      iconLabel: card.querySelector('.about-icon-label-input').value
    }));

    // Projects
    const projItems = document.querySelectorAll('.project-edit-item');
    contentData.projects = Array.from(projItems).map(item => ({
      name: item.querySelector('.proj-name-input').value,
      desc: item.querySelector('.proj-desc-input').value,
      tags: item.querySelector('.proj-tags-input').value.split(',').map(t => t.trim()).filter(t => t),
      url: item.querySelector('.proj-url-input').value,
      image: item.querySelector('.proj-image-input').value
    }));

    // Skills
    const skillItems = document.querySelectorAll('.skill-edit-item');
    contentData.skills = Array.from(skillItems).map(item => ({
      name: item.querySelector('.skill-name-input').value,
      level: item.querySelector('.skill-level-input').value,
      icon: item.querySelector('.skill-icon-input').value
    }));
  }

  // ============================================
  // TYPEWRITER WORDS
  // ============================================
  function renderTypewriterWords() {
    const container = document.getElementById('typewriter-words');
    container.innerHTML = '';

    (contentData.hero.heading_typewriter || []).forEach((word, i) => {
      const row = document.createElement('div');
      row.className = 'typewriter-word-row';
      row.innerHTML = `
        <input class="form-input typewriter-word-input" value="${escapeHtml(word)}" placeholder="Enter word...">
        <button class="admin-btn admin-btn-sm admin-btn-danger" onclick="this.parentElement.remove(); markChangedGlobal();">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      row.querySelector('input').addEventListener('input', markChanged);
      container.appendChild(row);
    });

    document.getElementById('add-typewriter-word').onclick = () => {
      const row = document.createElement('div');
      row.className = 'typewriter-word-row';
      row.innerHTML = `
        <input class="form-input typewriter-word-input" value="" placeholder="Enter word...">
        <button class="admin-btn admin-btn-sm admin-btn-danger" onclick="this.parentElement.remove(); markChangedGlobal();">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      row.querySelector('input').addEventListener('input', markChanged);
      container.appendChild(row);
      row.querySelector('input').focus();
      markChanged();
    };
  }

  // ============================================
  // STATS EDITOR
  // ============================================
  function renderStats() {
    const container = document.getElementById('hero-stats-editor');
    container.innerHTML = '';

    (contentData.hero.stats || []).forEach((stat, i) => {
      const row = document.createElement('div');
      row.className = 'stat-row';
      row.innerHTML = `
        <input class="form-input stat-value-input" value="${escapeHtml(stat.value)}" placeholder="e.g. 18+">
        <input class="form-input stat-label-input" value="${escapeHtml(stat.label)}" placeholder="e.g. Repositories">
      `;
      row.querySelectorAll('input').forEach(inp => inp.addEventListener('input', markChanged));
      container.appendChild(row);
    });
  }

  // ============================================
  // ABOUT CARDS EDITOR
  // ============================================
  function renderAboutCards() {
    const container = document.getElementById('about-cards-editor');
    container.innerHTML = '';

    (contentData.about?.cards || []).forEach((card, i) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'admin-card about-card-editor';
      cardEl.innerHTML = `
        <div class="admin-card-header">
          <div class="admin-card-title">Card ${i + 1}: ${escapeHtml(card.label)}</div>
          <span class="admin-card-badge">${escapeHtml(card.iconLabel)}</span>
        </div>
        <div class="form-group">
          <label class="form-label">Label</label>
          <input class="form-input about-label-input" value="${escapeHtml(card.label)}">
        </div>
        <div class="form-group">
          <label class="form-label">Title</label>
          <input class="form-input about-title-input" value="${escapeHtml(card.title)}">
        </div>
        <div class="form-group">
          <label class="form-label">Text</label>
          <textarea class="form-textarea about-text-input" rows="3">${escapeHtml(card.text)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Icon Label <span class="form-label-hint">(shown in collapsed state)</span></label>
          <input class="form-input about-icon-label-input" value="${escapeHtml(card.iconLabel)}">
        </div>
      `;
      cardEl.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', markChanged));
      container.appendChild(cardEl);
    });
  }

  // ============================================
  // PROJECTS EDITOR
  // ============================================
  function renderProjects() {
    const container = document.getElementById('projects-editor');
    container.innerHTML = '';

    (contentData.projects || []).forEach((proj, i) => {
      const item = document.createElement('div');
      item.className = 'project-item project-edit-item';
      item.innerHTML = `
        <div class="project-item-header" onclick="this.nextElementSibling.classList.toggle('open')">
          <div class="project-item-thumb">
            ${proj.image ? `<img src="${escapeHtml(proj.image)}" alt="">` : ''}
          </div>
          <div class="project-item-info">
            <div class="project-item-name">${escapeHtml(proj.name)}</div>
            <div class="project-item-tags">
              ${(proj.tags || []).map(t => `<span class="project-item-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <div class="project-item-actions">
            <button class="admin-btn admin-btn-sm admin-btn-icon admin-btn-danger" onclick="event.stopPropagation(); this.closest('.project-edit-item').remove(); markChangedGlobal();" title="Delete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            </button>
          </div>
        </div>
        <div class="project-item-body">
          <div class="form-group" style="margin-top: 16px;">
            <label class="form-label">Project Name</label>
            <input class="form-input proj-name-input" value="${escapeHtml(proj.name)}">
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-textarea proj-desc-input" rows="2">${escapeHtml(proj.desc)}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Tags <span class="form-label-hint">(comma separated)</span></label>
              <input class="form-input proj-tags-input" value="${escapeHtml((proj.tags || []).join(', '))}">
            </div>
            <div class="form-group">
              <label class="form-label">GitHub URL</label>
              <input class="form-input proj-url-input" value="${escapeHtml(proj.url)}" type="url">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Image Path / URL</label>
            <div style="display: flex; gap: 8px; align-items: center;">
              <input class="form-input proj-image-input" value="${escapeHtml(proj.image || '')}" style="flex:1;">
              <input type="file" class="proj-image-file" accept="image/*" hidden>
              <button class="admin-btn admin-btn-sm" onclick="this.previousElementSibling.click()">Upload</button>
            </div>
          </div>
        </div>
      `;

      // Listen for changes
      item.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', markChanged));

      // Image upload for this project
      const fileInput = item.querySelector('.proj-image-file');
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const ext = file.name.split('.').pop();
        const fileName = `project-${i}-${Date.now()}.${ext}`;

        let url;
        if (imgbbApiKey) {
          url = await uploadImage(file);
        }
        if (!url) {
          url = await uploadImageToGitHub(file, fileName);
        }
        if (url) {
          item.querySelector('.proj-image-input').value = url;
          markChanged();
        }
      });

      container.appendChild(item);
    });

    // Add project button
    document.getElementById('add-project-btn').onclick = () => {
      contentData.projects.push({
        name: 'New Project',
        desc: 'Project description...',
        tags: ['Tag1'],
        url: 'https://github.com/',
        image: ''
      });
      renderProjects();
      markChanged();
      // Open the last one
      const items = container.querySelectorAll('.project-item-body');
      if (items.length) items[items.length - 1].classList.add('open');
    };
  }

  // ============================================
  // SKILLS EDITOR
  // ============================================
  function renderSkills() {
    const container = document.getElementById('skills-editor');
    container.innerHTML = '';

    const levels = ['Proficient', 'Intermediate', 'Exploring', 'Active', 'Daily Driver', 'Beginner', 'Advanced'];

    (contentData.skills || []).forEach((skill, i) => {
      const item = document.createElement('div');
      item.className = 'skill-item skill-edit-item';
      item.innerHTML = `
        <div class="skill-item-icon">
          ${skill.icon ? `<img src="${escapeHtml(skill.icon)}" alt="${escapeHtml(skill.name)}">` : ''}
        </div>
        <input class="form-input skill-name-input" value="${escapeHtml(skill.name)}" style="flex:1; margin-right: 8px;" placeholder="Skill name">
        <div class="skill-item-level">
          <select class="skill-level-input">
            ${levels.map(l => `<option value="${l}" ${l === skill.level ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <input class="form-input skill-icon-input" value="${escapeHtml(skill.icon || '')}" placeholder="Icon path" style="width: 160px; margin: 0 8px; font-size: 11px;">
        <button class="admin-btn admin-btn-sm admin-btn-icon admin-btn-danger" onclick="this.closest('.skill-edit-item').remove(); markChangedGlobal();" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      item.querySelectorAll('input, select').forEach(el => el.addEventListener('input', markChanged));
      item.querySelectorAll('select').forEach(el => el.addEventListener('change', markChanged));
      container.appendChild(item);
    });

    document.getElementById('add-skill-btn').onclick = () => {
      contentData.skills.push({
        name: 'New Skill',
        level: 'Exploring',
        icon: ''
      });
      renderSkills();
      markChanged();
    };
  }

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  function getNestedValue(obj, path) {
    return path.split('.').reduce((o, k) => (o || {})[k], obj);
  }

  function setNestedValue(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Expose markChanged globally for inline onclick handlers
  window.markChangedGlobal = markChanged;

})();
