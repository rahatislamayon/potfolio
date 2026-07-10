// ============================================
// REDUCED MOTION CHECK
// ============================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
}

// Close mobile menu on link click
document.querySelectorAll('.nav-mobile a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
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
    scrollProgress.style.transform = `scaleX(${sy / docHeight})`;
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
// CONTACT FORM
// ============================================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Message Sent ✓';
    btn.style.background = 'rgba(201, 168, 76, 0.2)';
    btn.style.borderColor = 'var(--accent)';
    btn.style.color = 'var(--accent)';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.disabled = false;
      contactForm.reset();
    }, 3000);
  });
}

// ============================================
// TYPEWRITER EFFECT FOR HERO
// ============================================
const typewriterEl = document.querySelector('.typewriter');
if (typewriterEl) {
  const words = ['Cyclist.', 'Java Dev.', 'AI Builder.', 'Problem Solver.'];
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
  const projectsData = [
    {
      name: 'AI-powered image background removal tool',
      desc: 'A clean, simple tool that removes backgrounds from images — making photo editing accessible to everyone.',
      tags: ['HTML', 'AI', 'Image Processing'],
      url: 'https://github.com/rahatislamayon/Background-remover'
    },
    {
      name: 'Hide sensitive information in text instantly',
      desc: 'A privacy-first tool that masks personal data in text — keeping your sensitive information safe.',
      tags: ['JavaScript', 'Security', 'Privacy'],
      url: 'https://github.com/rahatislamayon/info-mask'
    },
    {
      name: 'Generate images from text using AI',
      desc: 'An AI-powered text-to-image generator that transforms words into visual art — exploring the frontier of generative AI.',
      tags: ['HTML', 'AI', 'Generative'],
      url: 'https://github.com/rahatislamayon/Text-to-image-generating-aiAI.'
    },
    {
      name: 'UIU tuition fee calculator for students',
      desc: 'A practical Java-based tool that helps UIU students calculate their tuition fees quickly and accurately.',
      tags: ['Java', 'Calculator', 'UIU'],
      url: 'https://github.com/rahatislamayon/TuitionCalculator_uiu'
    },
    {
      name: 'YouTube support for legacy Android devices',
      desc: 'Bringing YouTube back to older Android devices — because everyone deserves access to content.',
      tags: ['Android', 'Legacy', 'Media'],
      url: 'https://github.com/rahatislamayon/youtube-for-old-android'
    },
    {
      name: 'A growing collection of Python solutions',
      desc: 'Practice codes, algorithms, and experiments — documenting the journey of learning Python one script at a time.',
      tags: ['Python', 'Algorithms', 'Practice'],
      url: 'https://github.com/rahatislamayon/python-code'
    }
  ];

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

  // Click on slide to select
  slides.forEach(slide => {
    slide.addEventListener('click', handleInteraction(() => {
      const i = parseInt(slide.dataset.index, 10);
      if (i !== currentIndex) {
        updateCarousel(i);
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
