// ============================================
// REDUCED MOTION CHECK
// ============================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================
// DYNAMIC CONTENT LOADER (from content.json)
// ============================================
(function loadDynamicContent() {
  fetch('content.json')
    .then(res => res.ok ? res.json() : null)
    .then(data => {
      if (!data) return;
      window._portfolioContent = data;

      // --- Hero Section ---
      const heroStatus = document.querySelector('.hero-status');
      if (heroStatus && data.hero?.status) {
        // Preserve the dot HTML, update the text after it
        const dotSpan = heroStatus.querySelector('.status-dot');
        if (dotSpan) {
          heroStatus.innerHTML = '';
          heroStatus.appendChild(dotSpan);
          heroStatus.append('\n              ' + data.hero.status + '\n            ');
        }
      }

      const heroHeading = document.querySelector('.hero-heading');
      if (heroHeading && data.hero) {
        const spans = heroHeading.querySelectorAll('span:not(.typewriter):not(.accent):not(.char)');
        if (spans[0] && data.hero.heading_line1) {
          spans[0].innerHTML = data.hero.heading_line1 + '<br>';
        }
        if (spans[1] && data.hero.heading_line2) {
          spans[1].innerHTML = data.hero.heading_line2 + '<br>';
        }
      }

      const heroDesc = document.querySelector('.hero-desc');
      if (heroDesc && data.hero?.description) {
        heroDesc.textContent = data.hero.description;
      }

      const heroPhoto = document.querySelector('.hero-photo');
      if (heroPhoto && data.hero?.photo) {
        heroPhoto.src = data.hero.photo;
      }

      // Nav avatar also
      const navAvatar = document.querySelector('.nav-avatar');
      if (navAvatar && data.hero?.photo) {
        navAvatar.src = data.hero.photo;
      }

      // Stats
      if (data.hero?.stats) {
        const statEls = document.querySelectorAll('.hero-stat');
        data.hero.stats.forEach((stat, i) => {
          if (statEls[i]) {
            const valueEl = statEls[i].querySelector('.hero-stat-value');
            const labelEl = statEls[i].querySelector('.hero-stat-label');
            if (valueEl) valueEl.textContent = stat.value;
            if (labelEl) labelEl.textContent = stat.label;
          }
        });
      }

      // --- About Cards ---
      if (data.about?.cards) {
        const bentoCards = document.querySelectorAll('.bento-card');
        data.about.cards.forEach((card, i) => {
          if (!bentoCards[i]) return;
          const label = bentoCards[i].querySelector('.bento-label');
          const title = bentoCards[i].querySelector('.bento-active-state h3');
          const text = bentoCards[i].querySelector('.bento-active-state p');
          const inactiveLabel = bentoCards[i].querySelector('.bento-inactive-state span');
          if (label) label.textContent = card.label;
          if (title) title.textContent = card.title;
          if (text) text.textContent = card.text;
          if (inactiveLabel) inactiveLabel.textContent = card.iconLabel;
        });
      }

      // --- Projects (update projectsData for carousel) ---
      if (data.projects && window._updateProjectsData) {
        window._updateProjectsData(data.projects);
      }

      // --- Skills ---
      if (data.skills) {
        const skillCards = document.querySelectorAll('.skill-card');
        data.skills.forEach((skill, i) => {
          if (!skillCards[i]) return;
          const img = skillCards[i].querySelector('.skill-img');
          const name = skillCards[i].querySelector('.skill-name');
          const level = skillCards[i].querySelector('.skill-level');
          if (img && skill.icon) img.src = skill.icon;
          if (img && skill.name) img.alt = skill.name;
          if (name) name.textContent = skill.name;
          if (level) level.textContent = skill.level;
        });
      }

      // --- Life Section ---
      if (data.life) {
        const lifeImg = document.querySelector('.life-image');
        if (lifeImg && data.life.image) lifeImg.src = data.life.image;

        const lifeBadge = document.querySelector('.life-image-badge span:last-child');
        if (lifeBadge && data.life.imageBadge) lifeBadge.textContent = data.life.imageBadge;

        const lifeQuote = document.querySelector('.life-quote');
        if (lifeQuote && data.life.quote) lifeQuote.textContent = data.life.quote;
      }

      // --- Contact / Footer ---
      if (data.contact) {
        const footerHeading = document.querySelector('.footer-heading');
        if (footerHeading && data.contact.heading_accent && data.contact.heading_rest) {
          footerHeading.innerHTML = `Got an <span class="accent">${data.contact.heading_accent}</span><br>${data.contact.heading_rest}`;
        }

        const footerDesc = document.querySelector('.footer-desc');
        if (footerDesc && data.contact.description) footerDesc.textContent = data.contact.description;

        const footerEmail = document.querySelector('.footer-email');
        if (footerEmail && data.contact.email) {
          footerEmail.href = `mailto:${data.contact.email}`;
          footerEmail.textContent = data.contact.email + ' →';
        }
      }

      // --- Social Links ---
      if (data.social) {
        const dockItems = document.querySelectorAll('.dock-item');
        dockItems.forEach(item => {
          const title = item.dataset.title;
          if (title === 'GitHub' && data.social.github) item.href = data.social.github;
          if (title === 'LinkedIn' && data.social.linkedin) item.href = data.social.linkedin;
          if (title === 'X' && data.social.twitter) item.href = data.social.twitter;
          if (title === 'Facebook' && data.social.facebook) item.href = data.social.facebook;
          if (title === 'Email' && data.contact?.email) item.href = `mailto:${data.contact.email}`;
        });
      }

      // Update typewriter words if available
      if (data.hero?.heading_typewriter && data.hero.heading_typewriter.length > 0) {
        window._typewriterWords = data.hero.heading_typewriter;
      }
    })
    .catch(() => {
      // Silent fail — site works with hardcoded HTML as fallback
    });
})();

// ============================================
// NAVIGATION
// ============================================
const nav = document.querySelector('.nav');
const hamburger = document.querySelector('.nav-hamburger');
const mobileMenu = document.querySelector('.nav-mobile');
const navLinks = document.querySelectorAll('.nav-links a, .nav-mobile a');

// Hamburger toggle
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
}

// Close mobile menu on link click
document.querySelectorAll('.nav-mobile a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Active nav link on scroll — cached for performance
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-links a');
let currentActiveId = '';

function updateActiveNav() {
  const scrollPos = window.scrollY + 100;
  let newActiveId = '';
  for (let i = sections.length - 1; i >= 0; i--) {
    const section = sections[i];
    if (scrollPos >= section.offsetTop) {
      newActiveId = section.getAttribute('id');
      break;
    }
  }
  if (newActiveId !== currentActiveId) {
    currentActiveId = newActiveId;
    allNavLinks.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + newActiveId);
    });
  }
}

// ============================================
// LENIS SMOOTH MOMENTUM SCROLL (60fps)
// ============================================
let lenis;
if (typeof Lenis !== 'undefined') {
  lenis = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

// Connect anchor links to Lenis scrollTo for premium scroll transitions
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, {
          offset: -80,
          duration: 1.0,
        });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// ============================================
// UNIFIED SCROLL HANDLER (single RAF batched)
// All scroll-dependent updates go through here
// to avoid layout thrashing and ensure 60fps
// ============================================
const scrollProgress = document.getElementById('scroll-progress');
const heroPhoto = !prefersReducedMotion ? document.querySelector('.hero-photo-container') : null;
const heroStatusEl = !prefersReducedMotion ? document.querySelector('.hero-status') : null;
let scrollTicking = false;

function onScrollUpdate() {
  const sy = window.scrollY;

  // Nav background
  if (sy > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }

  // Active nav link
  updateActiveNav();

  // Scroll progress bar
  if (scrollProgress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.transform = `scaleX(${docHeight > 0 ? sy / docHeight : 0})`;
  }

  // Parallax (desktop only)
  if (heroPhoto && sy < window.innerHeight) {
    heroPhoto.style.transform = `translateY(${sy * 0.08}px)`;
  }
  if (heroStatusEl && sy < window.innerHeight) {
    heroStatusEl.style.transform = `translateY(${sy * -0.03}px)`;
  }

  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(onScrollUpdate);
    scrollTicking = true;
  }
}, { passive: true });

// Run once on load
onScrollUpdate();

// ============================================
// REVEAL ON SCROLL (IntersectionObserver)
// ============================================
const revealElements = document.querySelectorAll('.reveal, .stagger-children');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Stop observing this element once it is visible to save CPU cycles and prevent scroll lag
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.02, // Trigger immediately when even 2% is in view
  rootMargin: '0px 0px 50px 0px' // Trigger 50px before entering screen to prevent layout popping
});

revealElements.forEach(el => revealObserver.observe(el));

// ============================================
// ANIMATED SECTION DIVIDERS
// ============================================
const hairRules = document.querySelectorAll('.hair-rule');
const dividerObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      dividerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

hairRules.forEach(rule => dividerObserver.observe(rule));

// ============================================
// CURSOR GLOW (GPU-accelerated with translate3d)
// ============================================
const cursorGlow = document.querySelector('.cursor-glow');
let mouseX = 0, mouseY = 0;

if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
  let glowX = 0, glowY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  function animateGlow() {
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;
    cursorGlow.style.transform = `translate3d(${glowX - 300}px, ${glowY - 300}px, 0)`;
    requestAnimationFrame(animateGlow);
  }
  animateGlow();
}

// ============================================
// FLOATING PARTICLES SYSTEM
// ============================================
const particlesCanvas = document.getElementById('particles');
if (particlesCanvas && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  const ctx = particlesCanvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = 50;

  function resizeCanvas() {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * particlesCanvas.width;
      this.y = Math.random() * particlesCanvas.height;
      this.size = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.1;
      this.pulseSpeed = Math.random() * 0.02 + 0.005;
      this.pulseOffset = Math.random() * Math.PI * 2;
    }

    update(time) {
      this.x += this.speedX;
      this.y += this.speedY;

      // Slight attraction towards mouse
      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        this.x += dx * 0.0005;
        this.y += dy * 0.0005;
      }

      // Wrap around screen
      if (this.x < -10) this.x = particlesCanvas.width + 10;
      if (this.x > particlesCanvas.width + 10) this.x = -10;
      if (this.y < -10) this.y = particlesCanvas.height + 10;
      if (this.y > particlesCanvas.height + 10) this.y = -10;

      // Pulse opacity
      this.currentOpacity = this.opacity + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.15;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 168, 76, ${this.currentOpacity})`;
      ctx.fill();
    }
  }

  // Initialise particles
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  // Draw connecting lines between nearby particles
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const lineOpacity = (1 - dist / 120) * 0.08;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(201, 168, 76, ${lineOpacity})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles(time) {
    ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
    particles.forEach(p => {
      p.update(time);
      p.draw();
    });
    drawConnections();
    requestAnimationFrame(animateParticles);
  }
  requestAnimationFrame(animateParticles);
}

// ============================================
// HERO TEXT SPLIT-LETTER STAGGER ANIMATION
// ============================================
if (!prefersReducedMotion) {
  const heroHeading = document.querySelector('.hero-heading');
  if (heroHeading) {
    // Get all non-typewriter spans (first two lines: "Coder." and "Creator.")
    const staticSpans = heroHeading.querySelectorAll('span:not(.typewriter)');
    staticSpans.forEach((span) => {
      const text = span.textContent;
      const br = span.querySelector('br');
      // Only split if it has text content (not empty)
      if (text.trim()) {
        const chars = text.replace(/\n/g, '').trim().split('');
        span.innerHTML = '';
        chars.forEach((char, i) => {
          const charSpan = document.createElement('span');
          charSpan.className = 'char';
          charSpan.textContent = char === ' ' ? '\u00A0' : char;
          charSpan.style.animationDelay = `${0.3 + i * 0.05}s`;
          span.appendChild(charSpan);
        });
        if (br) span.appendChild(document.createElement('br'));
      }
    });
  }

  // Animate hero status badge
  const heroStatus = document.querySelector('.hero-status');
  if (heroStatus) heroStatus.classList.add('animate-in');

  // Animate hero description
  const heroDesc = document.querySelector('.hero-desc');
  if (heroDesc) heroDesc.classList.add('animate-in');
}

// ============================================
// COUNTER COUNT-UP ANIMATION
// ============================================
const statValues = document.querySelectorAll('.hero-stat-value');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const text = el.textContent;
      const match = text.match(/(\d+)/);
      if (match) {
        const target = parseInt(match[1]);
        const suffix = text.replace(match[1], '');
        let current = 0;
        const increment = Math.max(1, Math.floor(target / 30));
        const duration = 1200;
        const stepTime = duration / (target / increment);

        function count() {
          current += increment;
          if (current >= target) {
            current = target;
            el.textContent = current + suffix;
            el.classList.add('counted');
            return;
          }
          el.textContent = current + suffix;
          setTimeout(count, stepTime);
        }
        el.textContent = '0' + suffix;
        setTimeout(count, 200);
      }
      statsObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statValues.forEach(stat => statsObserver.observe(stat));

// ============================================
// MAGNETIC BUTTON EFFECT
// ============================================
if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ============================================
// CARD SPOTLIGHT FOLLOW EFFECT
// ============================================
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.about-card').forEach(card => {
    // Add spotlight div if not present
    if (!card.querySelector('.card-spotlight')) {
      const spotlight = document.createElement('div');
      spotlight.className = 'card-spotlight';
      card.appendChild(spotlight);
    }

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const spotlight = card.querySelector('.card-spotlight');
      if (spotlight) {
        spotlight.style.background = `radial-gradient(250px circle at ${x}px ${y}px, rgba(201, 168, 76, 0.06), transparent 70%)`;
      }
    });
  });
}

// ============================================
// HOVER-EXPAND BENTO CARDS
// ============================================
(function() {
  const bentoContainer = document.getElementById('bento-expand');
  if (!bentoContainer) return;

  const bentoCards = bentoContainer.querySelectorAll('.bento-card');
  if (!bentoCards.length) return;

  let activeBento = 0;
  let autoRotateTimer;
  let hoverDebounce = null;
  const AUTO_ROTATE_INTERVAL = 4000;
  const HOVER_DEBOUNCE_MS = 120; // Prevents jitter from layout shifts

  function setActiveBento(index) {
    if (index === activeBento) return;
    activeBento = index;
    bentoCards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });
  }

  // Mouse/touch interaction with debounce to prevent accordion jitter
  bentoCards.forEach((card, index) => {
    card.addEventListener('mouseenter', () => {
      clearTimeout(hoverDebounce);
      hoverDebounce = setTimeout(() => {
        setActiveBento(index);
      }, HOVER_DEBOUNCE_MS);
    });

    card.addEventListener('mouseleave', () => {
      clearTimeout(hoverDebounce);
    });

    card.addEventListener('click', () => {
      clearTimeout(hoverDebounce);
      setActiveBento(index);
      resetAutoRotate();
    });
  });

  // Reset debounce when leaving the entire container
  bentoContainer.addEventListener('mouseleave', () => {
    clearTimeout(hoverDebounce);
  });

  // Auto-rotate through cards
  function startAutoRotate() {
    stopAutoRotate();
    autoRotateTimer = setInterval(() => {
      const nextIndex = (activeBento + 1) % bentoCards.length;
      setActiveBento(nextIndex);
    }, AUTO_ROTATE_INTERVAL);
  }

  function stopAutoRotate() {
    if (autoRotateTimer) {
      clearInterval(autoRotateTimer);
      autoRotateTimer = null;
    }
  }

  function resetAutoRotate() {
    stopAutoRotate();
    startAutoRotate();
  }

  // Pause auto-rotate on hover over the container
  bentoContainer.addEventListener('mouseenter', stopAutoRotate);
  bentoContainer.addEventListener('mouseleave', startAutoRotate);

  // Start auto-rotate when in view
  const bentoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startAutoRotate();
      } else {
        stopAutoRotate();
      }
    });
  }, { threshold: 0.3 });

  bentoObserver.observe(bentoContainer);
})();

// ============================================
// PARALLAX DEPTH ON SCROLL
// (Now handled by unified scroll handler above)

// ============================================
// CONTACT FORM (Real Delivery + Multi-Layer Anti-Spam)
// ============================================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const formLoadedAt = Date.now();
  const TARGET_EMAIL = 'rahatislamayon@gmail.com';
  const FORMSUBMIT_TOKEN = 'c342aa4408ec74b050c603ac6c4f9809';
  const RATE_KEY = 'portfolio_contact_history';
  const COOLDOWN_MS = 60 * 1000;
  const MAX_PER_HOUR = 3;

  const TRUSTED_COM_DOMAINS = new Set([
    'gmail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
    'yahoo.com', 'icloud.com', 'me.com', 'mac.com', 'protonmail.com',
    'aol.com', 'zoho.com', 'gmx.com', 'yandex.com', 'fastmail.com'
  ]);

  const DISPOSABLE_COM_DOMAINS = new Set([
    'mailinator.com', 'tempmail.com', 'temp-mail.com', '10minutemail.com',
    '20minutemail.com', '30minutemail.com', '60minutemail.com', 'guerrillamail.com',
    'guerrillamailblock.com', 'yopmail.com', 'throwawaymail.com', 'throwawayemailaddress.com',
    'getnada.com', 'trashmail.com', 'trash-mail.com', 'trashmailer.com',
    'trashymail.com', 'mytrashmail.com', 'mailmetrash.com', 'fakeinbox.com',
    'fakemailgenerator.com', 'sharklasers.com', 'dispostable.com', 'mintemail.com',
    'emailondeck.com', 'tempmailo.com', 'tempail.com', 'harakirimail.com',
    'crazymailing.com', 'spamgourmet.com', 'mailnull.com', 'maildrop.com',
    'dropmail.com', 'tempemail.com', 'tempinbox.com', 'temporaryinbox.com',
    'temporaryforwarding.com', 'burnermail.com', 'maileater.com', 'mailexpire.com',
    'mailin8r.com', 'mailinator2.com', 'mailmoat.com', 'mailshell.com',
    'mailsiphon.com', 'mailzilla.com', 'mierdamail.com', 'neverbox.com',
    'nobulk.com', 'noclickemail.com', 'nomorespamemails.com', 'notmailinator.com',
    'nowmymail.com', 'nwldx.com', 'objectmail.com', 'obobbo.com',
    'oneoffemail.com', 'onewaymail.com', 'otherinbox.com', 'ourklips.com',
    'outlawspam.com', 'owlpic.com', 'pancakemail.com', 'pjjkp.com',
    'pookmail.com', 'punkass.com', 'quickinbox.com', 'saynotospams.com',
    'selfdestructingmail.com', 'sendspamhere.com', 'shiftmail.com', 'snakemail.com',
    'sneakemail.com', 'sofimail.com', 'sogetthis.com', 'soodonims.com',
    'spamavert.com', 'spamcon.org', 'spamcorptastic.com', 'spamcowboy.com',
    'spamday.com', 'spamex.com', 'spamfree24.com', 'spamherelots.com',
    'spamhereplease.com', 'spamhole.com', 'spamify.com', 'spaml.com',
    'spammotel.com', 'spamobox.com', 'spamslicer.com', 'spamspot.com',
    'spamthisplease.com', 'spamtrail.com', 'supergreatmail.com', 'teleworm.com',
    'tempalias.com', 'tempe-mail.com', 'tempmail2.com', 'tempmaildemo.com',
    'tempmailer.com', 'thanksnospam.com', 'thankyou2010.com', 'thisisnotmyrealemail.com',
    'tmailinator.com', 'trash2009.com', 'trillianpro.com', 'turual.com',
    'tyldd.com', 'uggsrock.com', 'upliftnow.com', 'uplipht.com',
    'venompen.com', 'veryrealemail.com', 'viditag.com', 'viewcastmedia.com',
    'wetrainbayarea.com', 'willselfdestruct.com', 'wronghead.com', 'xemaps.com',
    'xents.com', 'xmaily.com', 'yogamaven.com', 'yuurok.com',
    'zoaxe.com', '0-mail.com', '123-m.com', '1chuan.com', '2prong.com',
    '3d-painting.com', '4warding.com', '675hosting.com', '75hosting.com',
    '7tags.com', 'agedmail.com', 'amilegit.com', 'antichef.com',
    'bigstring.com', 'binkmail.com', 'bobmail.com', 'filzmail.com',
    'frapmail.com', 'gishpuppy.com', 'killmail.com', 'letthemeatspam.com',
    'lookugly.com', 'lr78.com', 'meltmail.com', 'netmails.com',
    'proxymail.com', 'recode.com', 'regbypass.com', 'rmqkr.com',
    'emailfake.com', 'email-fake.com', 'tmailor.com', 'temp-inbox.com',
    'mail-temp.com', '1secmail.com', 'mailcatch.com', 'mailsac.com',
    'incognitomail.com', 'inboxkitten.com', 'moakt.com', 'cmail.com',
    'etempmail.com', 'tempmailaddress.com', 'my10minutemail.com', 'throwam.com',
    'mailpoof.com', 'mohmal.com', 'tempmailplus.com', 'internxt.com',
    'guerrillamailinfo.com', 'pokemail.com', 'fake-email.com', 'temp-mails.com'
  ]);

  const SUSPICIOUS_KEYWORDS = [
    'tempmail', 'temp-mail', 'tempemail', 'throwaway', 'disposable',
    'fakeinbox', 'fakemail', 'emailfake', 'email-fake', 'trashmail',
    'guerrilla', 'yopmail', 'mailinator', '10min', '20min', '30min',
    '60min', '1secmail', 'burner', 'spambox', 'spamfree', 'discardmail',
    'getnada', 'mohmal', 'tmailor', 'inboxkitten', 'mailcatch', 'mailsac',
    'anonbox', 'dropmail', 'tmpmail', 'maildrop', 'sharklasers', 'crazymailing'
  ];

  const BLOCKED_LOCAL_PARTS = new Set([
    'noreply', 'no-reply', 'donotreply', 'do-not-reply', 'mailer-daemon',
    'postmaster', 'abuse', 'spam', 'tempmail', 'fakemail', 'trashmail'
  ]);

  function setStatus(msg, isError = false) {
    const statusEl = document.getElementById('contact-status');
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.style.color = isError ? '#e06c75' : 'var(--accent-2)';
  }

  function isBlockedDomain(domain) {
    const parts = domain.split('.');
    for (let i = 0; i < parts.length - 1; i++) {
      if (DISPOSABLE_COM_DOMAINS.has(parts.slice(i).join('.'))) {
        return true;
      }
    }
    return SUSPICIOUS_KEYWORDS.some(kw => domain.includes(kw));
  }

  function canonicalizeEmail(email) {
    const [localPart, domain] = email.trim().toLowerCase().split('@');
    if (domain === 'gmail.com' && localPart) {
      return `${localPart.split('+')[0].replace(/\./g, '')}@gmail.com`;
    }
    return `${localPart}@${domain}`;
  }

  async function isDisposableViaApi(email) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://disposable.debounce.io/?email=${encodeURIComponent(email)}`,
        { headers: { Accept: 'application/json' }, signal: controller.signal }
      );
      clearTimeout(timer);
      if (!res.ok) return false;
      const json = await res.json();
      return json.disposable === 'true' || json.disposable === true;
    } catch {
      return false;
    }
  }

  async function verifyMxRecords(domain) {
    const endpoints = [
      {
        url: `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
        accept: 'application/json'
      },
      {
        url: `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
        accept: 'application/dns-json'
      }
    ];

    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(ep.url, {
          headers: { Accept: ep.accept },
          signal: controller.signal
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const json = await res.json();
        const answers = Array.isArray(json.Answer) ? json.Answer : [];
        if (json.Status !== 0 || answers.length === 0) {
          return { ok: false, reason: 'no_mx' };
        }
        // Inspect MX hostnames themselves for disposable mail servers
        const mxHosts = answers.map(a => String(a.data || '').toLowerCase()).join(' ');
        if (SUSPICIOUS_KEYWORDS.some(kw => mxHosts.includes(kw))) {
          return { ok: false, reason: 'disposable_mx' };
        }
        return { ok: true };
      } catch {
        // Try next DNS endpoint
      }
    }
    return { ok: TRUSTED_COM_DOMAINS.has(domain), reason: 'dns_unverified' };
  }

  async function validateRealComEmail(rawEmail) {
    const email = rawEmail.trim().toLowerCase();
    const basicRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
    if (!basicRegex.test(email)) {
      return { valid: false, reason: 'Please enter a valid email address.' };
    }

    const [localPart, domain] = email.split('@');
    if (!domain || !domain.endsWith('.com')) {
      return {
        valid: false,
        reason: 'Please use a real Gmail (@gmail.com) or valid .com domain address. Spamming/temporary addresses are not allowed.'
      };
    }

    if (localPart.length < 3 || BLOCKED_LOCAL_PARTS.has(localPart)) {
      return {
        valid: false,
        reason: 'Please use a real personal Gmail or valid .com domain email address.'
      };
    }

    if (isBlockedDomain(domain)) {
      return {
        valid: false,
        reason: 'Temporary or spamming email detected. Please use a real Gmail address or valid .com domain address.'
      };
    }

    if (domain === 'gmail.com') {
      if (localPart.includes('+')) {
        return {
          valid: false,
          reason: 'Gmail +tag aliases are not accepted. Please use your standard @gmail.com address.'
        };
      }
      if (!/^[a-z0-9.]+$/.test(localPart) || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..') || (localPart.match(/\./g) || []).length > 4) {
        return { valid: false, reason: 'Please enter a valid Gmail address.' };
      }
      return { valid: true };
    }

    // Live disposable-email check + real-time DNS MX verification for .com domains
    const [isDispApi, mxCheck] = await Promise.all([
      isDisposableViaApi(email),
      verifyMxRecords(domain)
    ]);

    if (isDispApi || (!mxCheck.ok && mxCheck.reason === 'disposable_mx')) {
      return {
        valid: false,
        reason: 'Temporary or spamming email detected. Please use a real Gmail address or valid .com domain address.'
      };
    }

    if (!mxCheck.ok) {
      return {
        valid: false,
        reason: 'Please use a real Gmail address or valid .com domain address. Spamming/invalid domains are not allowed.'
      };
    }

    return { valid: true };
  }

  function hasSpamContent(name, message) {
    const combined = `${name} ${message}`.toLowerCase();
    const urlCount = (message.match(/https?:\/\/|www\./gi) || []).length;
    if (urlCount > 2) {
      return 'Too many links in message. Please send a plain message without spam links.';
    }
    if (/(.)\1{9,}/.test(message)) {
      return 'Message looks like spam (repeated characters). Please write a real message.';
    }
    const spamTerms = ['buy backlinks', 'crypto giveaway', 'seo ranking service', 'viagra', 'cialis', 'online casino'];
    if (spamTerms.some(term => combined.includes(term))) {
      return 'Your message was flagged by our spam filter.';
    }
    return null;
  }

  // Live feedback as soon as user types or leaves the email input
  const emailInput = document.getElementById('contact-email');
  if (emailInput) {
    const checkQuickEmail = () => {
      const val = emailInput.value.trim().toLowerCase();
      if (!val || !val.includes('@')) {
        setStatus('');
        emailInput.classList.remove('input-invalid');
        return;
      }
      const [localPart, domain = ''] = val.split('@');
      if (domain.includes('.')) {
        if (!domain.endsWith('.com')) {
          setStatus('Please use a real Gmail (@gmail.com) or valid .com domain address. Spamming/temporary addresses are not allowed.', true);
          emailInput.classList.add('input-invalid');
          return;
        }
        if (isBlockedDomain(domain) || BLOCKED_LOCAL_PARTS.has(localPart)) {
          setStatus('Temporary or spamming email detected. Please use a real Gmail address or valid .com domain address.', true);
          emailInput.classList.add('input-invalid');
          return;
        }
        if (domain === 'gmail.com' && localPart.includes('+')) {
          setStatus('Gmail +tag aliases are not accepted. Please use your standard @gmail.com address.', true);
          emailInput.classList.add('input-invalid');
          return;
        }
        setStatus('');
        emailInput.classList.remove('input-invalid');
      }
    };
    emailInput.addEventListener('input', checkQuickEmail);
    emailInput.addEventListener('blur', checkQuickEmail);
  }

  function checkRateLimit(canonicalEmail) {
    try {
      const now = Date.now();
      const raw = JSON.parse(localStorage.getItem(RATE_KEY) || '[]');
      const recent = raw
        .map(item => (typeof item === 'number' ? { ts: item, email: '' } : item))
        .filter(item => item && now - item.ts < 3600 * 1000);

      if (recent.length > 0 && now - recent[recent.length - 1].ts < COOLDOWN_MS) {
        const waitSec = Math.ceil((COOLDOWN_MS - (now - recent[recent.length - 1].ts)) / 1000);
        return `Please wait ${waitSec}s before sending another message.`;
      }
      if (recent.length >= MAX_PER_HOUR) {
        return 'Hourly message limit reached. Please try again later or email directly.';
      }
      if (canonicalEmail && recent.filter(item => item.email === canonicalEmail).length >= 2) {
        return 'You have already sent messages recently. Please wait before sending again.';
      }
      return null;
    } catch {
      return null;
    }
  }

  function recordSubmission(canonicalEmail) {
    try {
      const now = Date.now();
      const raw = JSON.parse(localStorage.getItem(RATE_KEY) || '[]');
      const recent = raw
        .map(item => (typeof item === 'number' ? { ts: item, email: '' } : item))
        .filter(item => item && now - item.ts < 3600 * 1000);
      recent.push({ ts: now, email: canonicalEmail });
      localStorage.setItem(RATE_KEY, JSON.stringify(recent));
    } catch {
      // Ignore storage errors
    }
  }

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honey = document.getElementById('contact-honey');
    if (honey && honey.value.trim() !== '') {
      // Silently ignore bot submission
      contactForm.reset();
      return;
    }

    if (Date.now() - formLoadedAt < 2500) {
      setStatus('Please take a moment before submitting.', true);
      return;
    }

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (name.length < 2) {
      setStatus('Please enter your name.', true);
      return;
    }

    if (message.length < 10) {
      setStatus('Please write a message of at least 10 characters.', true);
      return;
    }

    const spamContentError = hasSpamContent(name, message);
    if (spamContentError) {
      setStatus(spamContentError, true);
      return;
    }

    const canonical = email.includes('@') ? canonicalizeEmail(email) : '';
    const rateError = checkRateLimit(canonical);
    if (rateError) {
      setStatus(rateError, true);
      return;
    }

    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Verifying email...';
    setStatus('');

    const emailCheck = await validateRealComEmail(email);
    if (!emailCheck.valid) {
      if (emailInput) emailInput.classList.add('input-invalid');
      setStatus(emailCheck.reason, true);
      btn.disabled = false;
      btn.textContent = originalText;
      return;
    }
    if (emailInput) emailInput.classList.remove('input-invalid');

    btn.textContent = 'Sending...';

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          _subject: `Portfolio Contact from ${name}`,
          _template: 'table',
          _captcha: 'false',
          _honey: '',
          message
        })
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && (result.success === 'true' || result.success === true)) {
        recordSubmission(canonical);
        btn.textContent = 'Message Sent ✓';
        btn.style.background = 'rgba(201, 168, 76, 0.2)';
        btn.style.borderColor = 'var(--accent)';
        btn.style.color = 'var(--accent)';
        setStatus("Message sent to Rahat's inbox ✓");
        contactForm.reset();

        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.color = '';
          btn.disabled = false;
        }, 3500);
      } else {
        throw new Error(result.message || `HTTP ${response.status}`);
      }
    } catch (err) {
      const detail = err && err.message && err.message !== 'Failed to fetch' ? ` (${err.message})` : '';
      setStatus(`Could not send right now${detail}. Please email ${TARGET_EMAIL} directly.`, true);
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });
}

// ============================================
// TYPEWRITER EFFECT FOR HERO
// ============================================
const typewriterEl = document.querySelector('.typewriter');
if (typewriterEl) {
  const words = window._typewriterWords || ['Cyclist.', 'Java Dev.', 'AI Builder.', 'Problem Solver.'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typewrite() {
    const current = words[wordIndex];
    if (isDeleting) {
      typewriterEl.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriterEl.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 50 : 120;

    if (!isDeleting && charIndex === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 400;
    }

    setTimeout(typewrite, delay);
  }
  setTimeout(typewrite, 1000);
}

// ============================================
// DYNAMIC LOCAL TIME
// ============================================
function updateTime() {
  const timeEl = document.getElementById('local-time');
  if (timeEl) {
    const now = new Date();
    const options = {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    timeEl.textContent = now.toLocaleTimeString('en-US', options) + ' BST';
  }
}
updateTime();
setInterval(updateTime, 60000);

// ============================================
// SKILL CARD TILT EFFECT
// ============================================
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ============================================
// DIAGONAL CAROUSEL — Projects Section
// ============================================
(function() {
  let projectsData = [
    {
      name: 'AI-powered image background removal tool',
      desc: 'A clean, simple tool that removes backgrounds from images — making photo editing accessible to everyone.',
      tags: ['HTML', 'AI', 'Image Processing'],
      url: 'https://github.com/rahatislamayon/Background-remover',
      detailsUrl: 'projects/background-remover.html'
    },
    {
      name: 'Hide sensitive information in text instantly',
      desc: 'A privacy-first tool that masks personal data in text — keeping your sensitive information safe.',
      tags: ['JavaScript', 'Security', 'Privacy'],
      url: 'https://github.com/rahatislamayon/info-mask',
      detailsUrl: 'projects/info-mask.html'
    },
    {
      name: 'Generate images from text using AI',
      desc: 'An AI-powered text-to-image generator that transforms words into visual art — exploring the frontier of generative AI.',
      tags: ['HTML', 'AI', 'Generative'],
      url: 'https://github.com/rahatislamayon/Text-to-image-generating-aiAI.',
      detailsUrl: 'projects/text-to-image-ai.html'
    },
    {
      name: 'UIU tuition fee calculator for students',
      desc: 'A practical Java-based tool that helps UIU students calculate their tuition fees quickly and accurately.',
      tags: ['Java', 'Calculator', 'UIU'],
      url: 'https://github.com/rahatislamayon/TuitionCalculator_uiu',
      detailsUrl: 'projects/uiu-tuition-calculator.html'
    },
    {
      name: 'YouTube support for legacy Android devices',
      desc: 'Bringing YouTube back to older Android devices — because everyone deserves access to content.',
      tags: ['Android', 'Legacy', 'Media'],
      url: 'https://github.com/rahatislamayon/youtube-for-old-android',
      detailsUrl: 'projects/youtube-for-old-android.html'
    },
    {
      name: 'A growing collection of Python solutions',
      desc: 'Practice codes, algorithms, and experiments — documenting the journey of learning Python one script at a time.',
      tags: ['Python', 'Algorithms', 'Practice'],
      url: 'https://github.com/rahatislamayon/python-code',
      detailsUrl: 'projects/python-code.html'
    }
  ];

  // Allow dynamic content loader to update project data
  window._updateProjectsData = function(newData) {
    const defaultDetails = [
      'projects/background-remover.html',
      'projects/info-mask.html',
      'projects/text-to-image-ai.html',
      'projects/uiu-tuition-calculator.html',
      'projects/youtube-for-old-android.html',
      'projects/python-code.html'
    ];
    projectsData = newData.map((p, idx) => ({
      name: p.name,
      desc: p.desc,
      tags: p.tags || [],
      url: p.url,
      detailsUrl: p.detailsUrl || defaultDetails[idx] || '#'
    }));
    // Also update slide images
    const slides = document.querySelectorAll('.dc-slide');
    newData.forEach((p, i) => {
      if (slides[i] && p.image) {
        const img = slides[i].querySelector('img');
        if (img) img.src = p.image;
      }
    });
    // Re-render current slide info
    setInfoContent(currentIndex);
  };

  const slides = document.querySelectorAll('.dc-slide');
  const track = document.getElementById('dc-carousel-track');
  const viewport = document.getElementById('dc-carousel-viewport');
  const prevBtn = document.getElementById('dc-prev');
  const nextBtn = document.getElementById('dc-next');
  const dots = document.querySelectorAll('.dc-dot');
  const infoPanel = document.getElementById('dc-project-info');
  const nameEl = document.getElementById('dc-project-name');
  const descEl = document.getElementById('dc-project-desc');
  const tagsEl = document.getElementById('dc-project-tags');
  const linkEl = document.getElementById('dc-project-link');
  const detailsLinkEl = document.getElementById('dc-project-details');
  const numEl = document.getElementById('dc-current-num');

  if (!track || !slides.length) return;

  let currentIndex = 0;
  const total = slides.length;

  // Configuration — desktop defaults
  const SLIDE_WIDTH = 240;
  const ROTATION_STEP = 25;
  const VERTICAL_STEP = 100;
  const INACTIVE_SCALE = 0.6;

  // Mobile-specific config (subtler diagonal to fit small viewports)
  const MOBILE_SLIDE_WIDTH = 160;
  const MOBILE_ROTATION_STEP = 15;
  const MOBILE_VERTICAL_STEP = 55;
  const MOBILE_INACTIVE_SCALE = 0.55;

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function getConfig() {
    const w = window.innerWidth;
    if (w <= 480) {
      return {
        slideW: 140,
        rotation: 12,
        vertical: 45,
        scale: 0.5
      };
    }
    if (w <= 768) {
      return {
        slideW: MOBILE_SLIDE_WIDTH,
        rotation: MOBILE_ROTATION_STEP,
        vertical: MOBILE_VERTICAL_STEP,
        scale: MOBILE_INACTIVE_SCALE
      };
    }
    return {
      slideW: SLIDE_WIDTH,
      rotation: ROTATION_STEP,
      vertical: VERTICAL_STEP,
      scale: INACTIVE_SCALE
    };
  }

  function updateCarousel(index, animate = true) {
    currentIndex = Math.max(0, Math.min(index, total - 1));
    const cfg = getConfig();

    // Update track position — center the active slide
    track.style.transform = `translateX(${-(currentIndex * cfg.slideW + cfg.slideW / 2)}px)`;

    // Update each slide's transform
    slides.forEach((slide, i) => {
      const distance = i - currentIndex;
      const isActive = i === currentIndex;
      const rotation = distance * cfg.rotation;
      const yOffset = distance * cfg.vertical;
      const scale = isActive ? 1 : cfg.scale;

      slide.style.transform = `rotate(${rotation}deg) scale(${scale}) translateY(${yOffset}px)`;
      slide.classList.toggle('active', isActive);
    });

    // Update dots
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
      dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
    });

    // Update buttons
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === total - 1;

    // Update info panel with crossfade
    updateInfoPanel(currentIndex, animate);
  }

  function updateInfoPanel(index, animate) {
    if (animate) {
      infoPanel.classList.add('transitioning');

      setTimeout(() => {
        setInfoContent(index);
        infoPanel.classList.remove('transitioning');
      }, 200);
    } else {
      setInfoContent(index);
    }
  }

  function setInfoContent(index) {
    const data = projectsData[index];
    numEl.textContent = String(index + 1).padStart(2, '0');
    nameEl.textContent = data.name;
    descEl.textContent = data.desc;
    linkEl.href = data.url;
    if (detailsLinkEl && data.detailsUrl) {
      detailsLinkEl.href = data.detailsUrl;
    }

    // Rebuild tags
    tagsEl.innerHTML = '';
    data.tags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'project-tag';
      span.textContent = tag;
      tagsEl.appendChild(span);
    });
  }

  // Event listeners
  let autoplayTimer;
  const AUTOPLAY_INTERVAL = 3500;

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => {
      // Loop back to 0 if at the end, otherwise go to next
      const nextIndex = currentIndex === total - 1 ? 0 : currentIndex + 1;
      updateCarousel(nextIndex);
    }, AUTOPLAY_INTERVAL);
  }

  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  function handleInteraction(callback) {
    return (...args) => {
      stopAutoplay();
      callback(...args);
      startAutoplay();
    };
  }

  prevBtn.addEventListener('click', handleInteraction(() => updateCarousel(currentIndex - 1)));
  nextBtn.addEventListener('click', handleInteraction(() => updateCarousel(currentIndex + 1)));

  dots.forEach(dot => {
    dot.addEventListener('click', handleInteraction(() => {
      const i = parseInt(dot.dataset.dot, 10);
      updateCarousel(i);
    }));
  });

  // Click on slide: select if inactive, open details page if already active
  slides.forEach(slide => {
    slide.addEventListener('click', handleInteraction(() => {
      const i = parseInt(slide.dataset.index, 10);
      if (i !== currentIndex) {
        updateCarousel(i);
      } else if (projectsData[i] && projectsData[i].detailsUrl) {
        window.location.href = projectsData[i].detailsUrl;
      }
    }));
  });

  // Keyboard navigation when carousel viewport is focused
  if (viewport) {
    viewport.setAttribute('tabindex', '0');
    viewport.addEventListener('keydown', handleInteraction((e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateCarousel(currentIndex - 1);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateCarousel(currentIndex + 1);
      }
    }));
    
    // Pause on hover
    viewport.addEventListener('mouseenter', stopAutoplay);
    viewport.addEventListener('mouseleave', startAutoplay);
  }

  // Handle resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => updateCarousel(currentIndex, false), 100);
  });

  // Initial render & start autoplay
  updateCarousel(0, false);
  startAutoplay();
})();

// ============================================
// SMOOTH DOLLY-ZOOM PAGE TRANSITION TO PROJECTS
// ============================================
(function initProjectPageTransitions() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // Reset state when returning via browser back/forward cache
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-navigating-project');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href*="projects/"]');
    if (!link) return;
    if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const href = link.getAttribute('href');
    if (!href) return;

    // Let native cross-document View Transitions handle http(s) when supported
    const supportsNativeVT = 'onpageswap' in window && window.location.protocol !== 'file:';
    if (supportsNativeVT) return;

    e.preventDefault();
    document.body.classList.add('is-navigating-project');
    setTimeout(() => {
      window.location.href = link.href;
    }, 320);
  });
})();
