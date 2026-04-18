// ============================================================
// ui.js — UI Utilities for AdaptEd Platform
// ============================================================

const UI = (() => {
  let toastQueue = [];
  let confettiInterval = null;

  // ── UUID ────────────────────────────────────────────────
  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  // ── Toast Notifications ─────────────────────────────────
  function showToast(message, type = 'info', duration = 4000) {
    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    const container = document.getElementById('toast-container') || (() => {
      const el = document.createElement('div');
      el.id = 'toast-container';
      document.body.appendChild(el);
      return el;
    })();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('toast-visible'));

    setTimeout(() => {
      toast.classList.remove('toast-visible');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }

  // ── Modal ───────────────────────────────────────────────
  function showModal(title, content, buttons = []) {
    closeModal();
    const overlay = document.createElement('div');
    overlay.id = 'modal-overlay';
    overlay.className = 'modal-overlay';

    const btnHtml = buttons.map(btn =>
      `<button class="btn ${btn.class || 'btn-secondary'}" onclick="${btn.action}">${btn.label}</button>`
    ).join('');

    overlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" onclick="UI.closeModal()">×</button>
        </div>
        <div class="modal-body">${content}</div>
        ${btnHtml ? `<div class="modal-footer">${btnHtml}</div>` : ''}
      </div>
    `;
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-visible'));
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    overlay.classList.remove('modal-visible');
    setTimeout(() => overlay.remove(), 300);
  }

  // ── Loading Overlay ─────────────────────────────────────
  function showLoading(message = 'AdaptEd is thinking...') {
    let overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.querySelector('.loading-message').textContent = message;
      return;
    }
    overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `
      <div class="loading-card">
        <div class="loading-rings">
          <div class="lring lring-1"></div>
          <div class="lring lring-2"></div>
          <div class="lring lring-3"></div>
          <div class="lring-center">🧠</div>
        </div>
        <p class="loading-message">${message}</p>
        <div class="loading-dots"><span></span><span></span><span></span></div>
      </div>
    `;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('loading-visible'));
  }

  function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;
    overlay.classList.remove('loading-visible');
    setTimeout(() => overlay.remove(), 300);
  }

  // ── Confetti ─────────────────────────────────────────────
  function showConfetti(duration = 3500) {
    const colors = ['#6366F1', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#F472B6'];
    if (!document.getElementById('confetti-keyframes')) {
      const style = document.createElement('style');
      style.id = 'confetti-keyframes';
      style.textContent = `@keyframes confetti-fall {
        0%   { transform: translateY(-10px) rotate(0deg); opacity: 0.95; }
        100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
      }`;
      document.head.appendChild(style);
    }
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden;';
    document.body.appendChild(wrap);

    if (confettiInterval) clearInterval(confettiInterval);
    confettiInterval = setInterval(() => {
      const p = document.createElement('div');
      const size = Math.random() * 10 + 5;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const dur = Math.random() * 2 + 2;
      p.style.cssText = `position:absolute;top:-20px;left:${Math.random()*100}%;width:${size}px;height:${size}px;
        background:${color};border-radius:${Math.random()>0.5?'50%':'3px'};
        animation:confetti-fall ${dur}s ease-in forwards;opacity:.9;`;
      wrap.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000);
    }, 40);

    setTimeout(() => {
      clearInterval(confettiInterval);
      setTimeout(() => wrap.remove(), 2500);
    }, duration);
  }

  // ── Number Animation ─────────────────────────────────────
  function animateNumber(element, from, to, duration = 900, suffix = '') {
    if (!element) return;
    const start = performance.now();
    const update = ts => {
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      element.textContent = Math.round(from + (to - from) * eased) + suffix;
      if (p < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  // ── Skeleton Loading ─────────────────────────────────────
  function showSkeleton(container, count = 3) {
    if (!container) return;
    container.innerHTML = Array(count).fill(0).map(() => `
      <div class="skeleton-card">
        <div class="skeleton skel-h2"></div>
        <div class="skeleton skel-p"></div>
        <div class="skeleton skel-p short"></div>
        <div class="skeleton skel-p"></div>
      </div>`).join('');
  }

  // ── Utilities ─────────────────────────────────────────────
  function formatTime(seconds) {
    if (!seconds || seconds < 60) return `${seconds || 0}s`;
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  }

  function debounce(fn, delay) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  }

  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  function scrollTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Text copied to clipboard!', 'success', 2000);
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
      showToast('Failed to copy. Please select and copy manually.', 'error');
    }
  }

  return {
    uuid, showToast, showModal, closeModal,
    showLoading, hideLoading, showConfetti,
    animateNumber, showSkeleton,
    formatTime, debounce, capitalize, scrollTo,
    copyToClipboard
  };
})();
