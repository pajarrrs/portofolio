/**
 * Pajar Portfolio — Minimalist Vanilla JS Controller
 * Functional interactions only: active section nav, theme toggle, mobile menu,
 * project category filter, accessible detail modal, CMS sync, and contact form.
 */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  /* ---------------------------------------------------------------------
     1. Active Section Highlighting on Scroll
     --------------------------------------------------------------------- */
  const header = $('.site-header');
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  let lastActiveId = '';
  let ticking = false;

  const updateActiveSection = () => {
    if (!sections.length) return;
    const probe = window.scrollY + (header ? header.offsetHeight : 56) + window.innerHeight * 0.28;
    let current = sections[0];
    sections.forEach((sec) => {
      if (sec.offsetTop <= probe) current = sec;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    if (current.id !== lastActiveId) {
      lastActiveId = current.id;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current.id}`);
      });
    }
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateActiveSection();
      ticking = false;
    });
  }, { passive: true });

  updateActiveSection();

  /* ---------------------------------------------------------------------
     2. Mobile Navigation Drawer
     --------------------------------------------------------------------- */
  const mobileToggle = $('.mobile-menu-btn');
  const mobileDrawer = $('.mobile-nav-drawer');

  if (mobileToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });

    $$('a', mobileDrawer).forEach((link) => link.addEventListener('click', closeDrawer));

    document.addEventListener('click', (e) => {
      if (
        mobileDrawer.classList.contains('open') &&
        !mobileDrawer.contains(e.target) &&
        !mobileToggle.contains(e.target)
      ) {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) closeDrawer();
    });
  }

  /* ---------------------------------------------------------------------
     3. Light / Dark Theme Toggle
     --------------------------------------------------------------------- */
  const themeToggle = $('.theme-toggle');
  if (themeToggle) {
    const root = document.documentElement;
    const syncPressed = () => {
      themeToggle.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'inverted'));
    };
    syncPressed();

    themeToggle.addEventListener('click', () => {
      const inverted = root.getAttribute('data-theme') === 'inverted';
      if (inverted) {
        root.removeAttribute('data-theme');
      } else {
        root.setAttribute('data-theme', 'inverted');
      }
      try {
        localStorage.setItem('pajar-theme', inverted ? 'paper' : 'inverted');
      } catch (e) { /* ignore storage restrictions */ }
      syncPressed();
    });
  }

  /* ---------------------------------------------------------------------
     4. Portfolio Category Filter
     --------------------------------------------------------------------- */
  const filterBtns = $$('.filter-btn');

  const matchesFilter = (card, value) => {
    const cat = card.getAttribute('data-category') || '';
    return value === 'all' || cat.split(/\s+/).includes(value);
  };

  const applyFilter = (value) => {
    const cards = $$('.project-card');
    cards.forEach((card, idx) => {
      const match = matchesFilter(card, value);
      card.classList.toggle('is-hidden', !match);
      card.classList.toggle('is-featured', value === 'all' && idx === 0);
    });
  };

  applyFilter('all');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  /* ---------------------------------------------------------------------
     5. Accessible Project Detail Modal
     --------------------------------------------------------------------- */
  const modal = $('#projectModal');
  const modalImg = $('#modalImg');
  const modalCategory = $('#modalCategory');
  const modalTitle = $('#modalTitle');
  const modalDesc = $('#modalDesc');
  const modalTechStack = $('#modalTechStack');
  const modalClose = $('#modalCloseBtn');
  let lastFocused = null;

  const openModal = (card) => {
    if (!modal) return;
    const img = $('.project-thumb img', card);
    const category = $('.project-chip', card);
    const title = $('.project-title', card);
    const desc = $('.project-desc', card);
    const chips = $$('.tag--mono', card);

    if (modalImg && img) {
      modalImg.src = img.src;
      modalImg.alt = img.alt || (title ? title.textContent : 'Project preview');
    }
    if (modalCategory && category) modalCategory.textContent = category.textContent;
    if (modalTitle && title) modalTitle.textContent = title.textContent;
    if (modalDesc && desc) modalDesc.textContent = desc.textContent;

    if (modalTechStack) {
      modalTechStack.innerHTML = '';
      chips.forEach((c) => {
        const span = document.createElement('span');
        span.className = 'tag tag--mono';
        span.textContent = c.textContent;
        modalTechStack.appendChild(span);
      });
    }

    lastFocused = document.activeElement;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
  };

  const bindProjectInteractions = () => {
    $$('.project-card').forEach((card) => {
      $$('.project-thumb, .btn-explore', card).forEach((el) => {
        el.onclick = (e) => {
          e.preventDefault();
          openModal(card);
        };
      });
    });
  };

  bindProjectInteractions();

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal();
  });

  /* ---------------------------------------------------------------------
     6. CMS Synchronization (/api/content)
     --------------------------------------------------------------------- */
  const syncFullContentFromCMS = async () => {
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok) return;

      const { content = {}, services = [], experiences = [], projects = [] } = data;
      const { hero, about, contact } = content;

      if (hero) {
        const roleEl = $('#heroRoleText');
        const locEl = $('#heroLocationText');
        if (roleEl && hero.roleTag) roleEl.textContent = hero.roleTag.replace(/^\/\/\s*/, '');
        if (locEl && hero.locationTag) locEl.textContent = hero.locationTag;

        const h1Solid = $('.hero-heading .hero-line--solid');
        const h1Sub = $('.hero-heading .hero-line--outline');
        if (h1Solid && hero.headingLine1) h1Solid.textContent = hero.headingLine1;
        if (h1Sub && hero.headingLine2) h1Sub.textContent = hero.headingLine2;

        const heroIntroP = $('.hero-intro p');
        if (heroIntroP && hero.intro) heroIntroP.textContent = hero.intro;

        if (Array.isArray(hero.metrics)) {
          const metricEls = $$('.hero-metrics .metric');
          hero.metrics.forEach((m, idx) => {
            if (!metricEls[idx]) return;
            const valEl = $('.metric-val', metricEls[idx]);
            const lblEl = $('.metric-lbl', metricEls[idx]);
            if (valEl && m.val) valEl.textContent = m.val;
            if (lblEl && m.lbl) lblEl.textContent = m.lbl;
          });
        }

        if (hero.tickerItems) {
          const stackList = $('#coreStackList');
          if (stackList) {
            const items = hero.tickerItems.split(',').map((t) => t.trim()).filter(Boolean);
            stackList.innerHTML = items.map((t) => `<li>${escapeHtml(t)}</li>`).join('');
          }
        }
      }

      if (about) {
        if (about.aboutLead) {
          const leadEl = $('.about-lead');
          if (leadEl) leadEl.textContent = about.aboutLead;
        }
        if (about.aboutSub) {
          const subEl = $('.about-sub');
          if (subEl) subEl.textContent = about.aboutSub;
        }
        if (about.cvLink) {
          $$('a[data-cv-link]').forEach((a) => a.setAttribute('href', about.cvLink));
        }
        if (Array.isArray(about.specSheet)) {
          const specContainer = $('.spec-sheet');
          if (specContainer) {
            const rowsHtml = about.specSheet.map((s) =>
              `<div class="spec-row"><span class="spec-k">${escapeHtml(s.k)}</span><span class="spec-v">${escapeHtml(s.v)}</span></div>`
            ).join('');
            specContainer.innerHTML = `<div class="spec-sheet-title"><span>Profile Specification</span><span>01</span></div>${rowsHtml}`;
          }
        }
      }

      if (Array.isArray(services) && services.length > 0) {
        const servicesGridEl = $('.services-grid');
        if (servicesGridEl) {
          servicesGridEl.innerHTML = services.map((s, idx) => {
            const sTags = (s.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
            const tagsHtml = sTags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
            const num = String(idx + 1).padStart(2, '0');
            return `
              <article class="service-card">
                <span class="card-index">${num}</span>
                <h3 class="service-card-title">${escapeHtml(s.title)}</h3>
                <p class="service-card-desc">${escapeHtml(s.description)}</p>
                <div class="service-tags">${tagsHtml}</div>
              </article>`;
          }).join('\n');
        }
      }

      if (Array.isArray(experiences) && experiences.length > 0) {
        const expTimelineEl = $('.exp-timeline');
        if (expTimelineEl) {
          const companyMap = new Map();
          experiences.forEach((e) => {
            if (!companyMap.has(e.company)) {
              companyMap.set(e.company, { company: e.company, period: e.company_period, roles: [] });
            }
            companyMap.get(e.company).roles.push(e);
          });

          expTimelineEl.innerHTML = Array.from(companyMap.values()).map((c) => {
            const rolesHtml = c.roles.map((r) => {
              let bullets = [];
              try {
                bullets = typeof r.bullets === 'string' ? JSON.parse(r.bullets || '[]') : (r.bullets || []);
              } catch (err) {
                bullets = [r.bullets];
              }
              const bulletList = bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');
              return `
                <div class="exp-role">
                  <div class="exp-role-head">
                    <h3 class="exp-role-title">${escapeHtml(r.role_title)}</h3>
                    <span class="exp-period">${escapeHtml(r.role_period)}</span>
                  </div>
                  ${r.stack ? `<div class="exp-stack">${escapeHtml(r.stack)}</div>` : ''}
                  <ul class="exp-list">${bulletList}</ul>
                </div>`;
            }).join('\n');

            return `
              <article class="exp-entry">
                <div class="exp-company-row">
                  <span class="exp-company">${escapeHtml(c.company)}</span>
                  <span class="exp-company-period">${escapeHtml(c.period)}</span>
                </div>
                <div class="exp-roles-col">
                  ${rolesHtml}
                </div>
              </article>`;
          }).join('\n');
        }
      }

      if (Array.isArray(projects) && projects.length > 0) {
        const grid = $('.projects-grid');
        if (grid) {
          grid.innerHTML = projects.map((p, idx) => {
            const tags = (p.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
            const tagsHtml = tags.map((t) => `<span class="tag tag--mono">${escapeHtml(t)}</span>`).join('');
            const imgSrc = escapeHtml(p.image || 'images/jasakita.webp');
            const featuredClass = idx === 0 ? ' is-featured' : '';
            return `
              <article class="project-card${featuredClass}" data-category="${escapeHtml(p.category || 'fullstack')}">
                <div class="project-thumb">
                  <span class="project-chip">${escapeHtml(p.chip || 'Project')}</span>
                  <img src="${imgSrc}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async">
                </div>
                <div class="project-info">
                  <h3 class="project-title">${escapeHtml(p.title)}</h3>
                  <p class="project-desc">${escapeHtml(p.description || '')}</p>
                  <div class="project-tags">${tagsHtml}</div>
                  <div class="project-action">
                    <button class="btn-explore" type="button">View Details &rarr;</button>
                  </div>
                </div>
              </article>`;
          }).join('\n');

          const allFilterBtn = $('.filter-btn[data-filter="all"]');
          if (allFilterBtn) allFilterBtn.textContent = `All Projects (${projects.length})`;

          bindProjectInteractions();
          const activeFilter = $('.filter-btn.is-active');
          applyFilter(activeFilter ? activeFilter.getAttribute('data-filter') || 'all' : 'all');
        }
      }

      if (contact) {
        const contactTitleEl = $('.contact-left h2');
        if (contactTitleEl && contact.heading) contactTitleEl.textContent = contact.heading;

        const contactDescEl = $('.contact-desc');
        if (contactDescEl && contact.desc) contactDescEl.textContent = contact.desc;

        if (contact.email) {
          const emailValEl = $('.email-val');
          if (emailValEl) emailValEl.textContent = contact.email;
          const copyEmailBtn = $('.btn-copy-email');
          if (copyEmailBtn) copyEmailBtn.setAttribute('data-email', contact.email);
        }
        if (contact.github) {
          const ghLink = $('.contact-social a[href*="github"]');
          if (ghLink) ghLink.setAttribute('href', contact.github);
        }
        if (contact.linkedin) {
          const liLink = $('.contact-social a[href*="linkedin"]');
          if (liLink) liLink.setAttribute('href', contact.linkedin);
        }
        if (contact.locationUrl) {
          const locLink = $('.contact-social a[href*="maps"]');
          if (locLink) {
            locLink.setAttribute('href', contact.locationUrl);
            if (contact.location) locLink.textContent = contact.location;
          }
        }
      }
    } catch (err) {
      /* Static HTML fallback active */
    }
  };

  syncFullContentFromCMS();

  /* ---------------------------------------------------------------------
     7. Copy Email & Contact Form Submission
     --------------------------------------------------------------------- */
  const copyBtn = $('.btn-copy-email');
  const toast = $('#toastNotification');

  const showToast = (msg) => {
    if (!toast) return;
    const msgEl = $('.toast-msg', toast);
    if (msgEl) msgEl.textContent = msg;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2800);
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'pajarr2302@gmail.com';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast('Email copied to clipboard');
      } catch (err) {
        showToast('Email: ' + email);
      }
    });
  }

  const form = $('#contactForm');
  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const setSubmitting = (on) => {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      if (!submitBtn.dataset.label) submitBtn.dataset.label = submitBtn.textContent;
      submitBtn.textContent = on ? 'Sending...' : submitBtn.dataset.label;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        message: String(fd.get('message') || '').trim(),
        company: String(fd.get('company') || '').trim()
      };

      setSubmitting(true);
      try {
        const r = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!r.ok) {
          let detail = '';
          try {
            const resData = await r.json();
            detail = resData.detail || resData.error || '';
          } catch (err) { /* ignore */ }
          throw new Error(detail || `HTTP ${r.status}`);
        }
        form.reset();
        showToast('Message sent. Thank you for reaching out.');
      } catch (err) {
        showToast('Could not send message. Please email pajarr2302@gmail.com directly.');
      } finally {
        setSubmitting(false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     8. Ask AI Command Dialog (⌘K / Ctrl+K) -> /api/chat
     --------------------------------------------------------------------- */
  const aiModal = $('#aiChatModal');
  const aiBody = $('#aiChatBody');
  const aiEmpty = $('#aiEmptyState');
  const aiMessages = $('#aiMessages');
  const aiForm = $('#aiChatForm');
  const aiInput = $('#aiChatInput');
  const aiSendBtn = $('#aiSendBtn');
  const aiCloseBtn = $('#aiCloseBtn');
  const aiClearBtn = $('#aiClearBtn');

  if (!/Mac|iPhone|iPad|iPod/i.test(navigator.platform || '')) {
    $$('.kbd-hint').forEach((el) => { el.textContent = 'Ctrl K'; });
  }

  let aiHistory = [];
  let aiBusy = false;
  let aiLastFocus = null;

  const formatSafeInline = (raw) => {
    let safe = escapeHtml(raw);
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return safe;
  };

  const renderAssistantHtml = (text) => {
    const lines = String(text || '').split(/\r?\n/);
    const blocks = [];
    let listItems = [];

    const flushList = () => {
      if (!listItems.length) return;
      blocks.push(`<ul>${listItems.map((li) => `<li>${li}</li>`).join('')}</ul>`);
      listItems = [];
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        flushList();
        continue;
      }
      const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        listItems.push(formatSafeInline(bulletMatch[1]));
      } else {
        flushList();
        blocks.push(`<p>${formatSafeInline(line)}</p>`);
      }
    }
    flushList();
    return blocks.join('') || `<p>${formatSafeInline(text)}</p>`;
  };

  const openAiModal = () => {
    if (!aiModal) return;
    if (mobileDrawer && mobileDrawer.classList.contains('open')) {
      mobileDrawer.classList.remove('open');
      if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
    }
    if (modal && modal.classList.contains('active')) closeModal();

    aiLastFocus = document.activeElement;
    aiModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (aiInput) window.setTimeout(() => aiInput.focus(), 10);
  };

  const closeAiModal = () => {
    if (!aiModal || !aiModal.classList.contains('active')) return;
    aiModal.classList.remove('active');
    document.body.style.overflow = '';
    if (aiLastFocus instanceof HTMLElement) aiLastFocus.focus();
  };

  const appendAiTurn = (role, htmlOrText, isRawHtml = false) => {
    if (!aiMessages) return null;
    if (aiEmpty) aiEmpty.hidden = true;
    aiMessages.hidden = false;
    if (aiClearBtn) aiClearBtn.hidden = false;

    const wrap = document.createElement('div');
    wrap.className = `ai-msg ai-msg--${role}`;

    const roleEl = document.createElement('div');
    roleEl.className = 'ai-msg-role';
    roleEl.textContent = role === 'user' ? 'You' : 'Assistant';

    const contentEl = document.createElement('div');
    contentEl.className = 'ai-msg-content';
    if (isRawHtml) {
      contentEl.innerHTML = htmlOrText;
    } else {
      contentEl.textContent = htmlOrText;
    }

    wrap.appendChild(roleEl);
    wrap.appendChild(contentEl);
    aiMessages.appendChild(wrap);
    if (aiBody) aiBody.scrollTop = aiBody.scrollHeight;
    return contentEl;
  };

  const submitAiQuestion = async (questionText) => {
    const q = String(questionText || '').trim();
    if (!q || aiBusy) return;

    aiBusy = true;
    if (aiSendBtn) aiSendBtn.disabled = true;
    if (aiInput) aiInput.value = '';

    appendAiTurn('user', q, false);
    const assistantContentEl = appendAiTurn('assistant', '<span class="ai-thinking">Thinking...</span>', true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: q,
          history: aiHistory.slice(-6)
        })
      });

      let payload = {};
      try {
        payload = await resp.json();
      } catch {
        payload = {};
      }

      if (!resp.ok || !payload.ok) {
        const fallbackMsg = payload.error || 'Unable to reach AI assistant right now. You can contact Pajar at pajarr2302@gmail.com.';
        if (assistantContentEl) assistantContentEl.innerHTML = renderAssistantHtml(fallbackMsg);
        return;
      }

      const reply = String(payload.reply || '').trim();
      if (assistantContentEl) assistantContentEl.innerHTML = renderAssistantHtml(reply);

      aiHistory.push({ role: 'user', content: q });
      aiHistory.push({ role: 'assistant', content: reply });
      if (aiHistory.length > 10) aiHistory = aiHistory.slice(-10);
    } catch {
      if (assistantContentEl) {
        assistantContentEl.innerHTML = renderAssistantHtml(
          'Connection error. Please try again or email pajarr2302@gmail.com directly.'
        );
      }
    } finally {
      aiBusy = false;
      if (aiSendBtn) aiSendBtn.disabled = false;
      if (aiBody) aiBody.scrollTop = aiBody.scrollHeight;
      if (aiInput && aiModal && aiModal.classList.contains('active')) aiInput.focus();
    }
  };

  $$('[data-open-ai]').forEach((btn) => {
    btn.addEventListener('click', openAiModal);
  });

  if (aiCloseBtn) aiCloseBtn.addEventListener('click', closeAiModal);

  if (aiClearBtn) {
    aiClearBtn.addEventListener('click', () => {
      if (aiBusy) return;
      aiHistory = [];
      if (aiMessages) {
        aiMessages.innerHTML = '';
        aiMessages.hidden = true;
      }
      if (aiEmpty) aiEmpty.hidden = false;
      aiClearBtn.hidden = true;
      if (aiInput) aiInput.focus();
    });
  }

  if (aiModal) {
    aiModal.addEventListener('click', (e) => {
      if (e.target === aiModal) closeAiModal();
    });
  }

  $$('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      submitAiQuestion(btn.getAttribute('data-ai-prompt') || '');
    });
  });

  if (aiForm) {
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (aiInput) submitAiQuestion(aiInput.value);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (aiModal && aiModal.classList.contains('active')) {
        closeAiModal();
      } else {
        openAiModal();
      }
      return;
    }
    if (e.key === 'Escape' && aiModal && aiModal.classList.contains('active')) {
      closeAiModal();
    }
  });
});
