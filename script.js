/* ═══════════════════════════════════════════════════════════
   MUCA PROPIEDADES — Interactions & Animations
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  initNavbar();
  initScrollReveal();
  initServiceTabs();
  initTestimonialCarousel();
  initSmoothScroll();
  initContactForm();
  initHamburgerMenu();
  initParallax();
  
  if(document.getElementById('catalogGrid')) {
    loadCatalog();
  }
});

/* ── Navbar scroll effect ── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link:not(.nav-cta)');
  const sections = document.querySelectorAll('.section, .hero');

  function onScroll() {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link tracking
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) {
        current = section.getAttribute('id') || 'top';
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href').replace('#', '');
      if (href === current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ── Scroll reveal animations ── */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger animation for sibling elements
        const parent = entry.target.parentElement;
        const siblings = parent.querySelectorAll('.reveal');
        let delay = 0;

        siblings.forEach((sib, i) => {
          if (sib === entry.target) {
            delay = i * 100;
          }
        });

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(delay, 300));

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

/* ── Service tabs ── */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(`tab-${targetTab}`).classList.add('active');

    });
  });
}

/* ── Testimonial carousel ── */
function initTestimonialCarousel() {
  const track = document.getElementById('testimonialTrack');
  const cards = track.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsContainer = document.getElementById('carouselDots');

  let currentIndex = 0;
  let cardsPerView = getCardsPerView();

  function getCardsPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  const totalSlides = Math.max(1, cards.length - cardsPerView + 1);

  // Generate dots
  dotsContainer.innerHTML = '';
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('button');
    dot.classList.add('carousel-dot');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  function updateCarousel() {
    const cardWidth = cards[0].offsetWidth + 28; // gap
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

    document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
    updateCarousel();
  }

  prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  // Auto-play
  let autoPlayTimer = setInterval(() => {
    currentIndex = (currentIndex + 1) % totalSlides;
    updateCarousel();
  }, 5000);

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
  track.addEventListener('mouseleave', () => {
    autoPlayTimer = setInterval(() => {
      currentIndex = (currentIndex + 1) % totalSlides;
      updateCarousel();
    }, 5000);
  });

  // Handle resize
  window.addEventListener('resize', () => {
    cardsPerView = getCardsPerView();
    currentIndex = 0;
    updateCarousel();
  });
}

/* ── Smooth scroll ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const navHeight = document.getElementById('navbar').offsetHeight;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });

        // Close mobile menu if open
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').classList.remove('open');
      }
    });
  });
}

/* ── Contact form validation ── */
function initContactForm() {
  const form = document.getElementById('contactForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      showNotification('Por favor completa todos los campos requeridos.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showNotification('Por favor ingresa un email válido.', 'error');
      return;
    }

    // Simulate success
    const btn = form.querySelector('button[type="submit"]');
    btn.innerHTML = '<span>Enviando...</span>';
    btn.disabled = true;

    setTimeout(() => {
      showNotification('¡Mensaje enviado con éxito! Te contactaremos pronto.', 'success');
      form.reset();
      btn.innerHTML = '<span>Enviar mensaje</span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
      btn.disabled = false;

    }, 1500);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showNotification(message, type) {
  // Remove existing notification
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:inherit;cursor:pointer;font-size:1.2rem;margin-left:12px;">×</button>
  `;

  // Style the notification
  Object.assign(notification.style, {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    padding: '16px 24px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    zIndex: '9999',
    fontFamily: 'var(--font-heading)',
    fontSize: '0.9rem',
    fontWeight: '500',
    animation: 'slideInNotification 0.4s ease',
    backdropFilter: 'blur(20px)',
    maxWidth: '400px',
  });

  if (type === 'success') {
    notification.style.background = 'rgba(37, 211, 102, 0.15)';
    notification.style.border = '1px solid rgba(37, 211, 102, 0.3)';
    notification.style.color = '#25d366';
  } else {
    notification.style.background = 'rgba(255, 82, 82, 0.15)';
    notification.style.border = '1px solid rgba(255, 82, 82, 0.3)';
    notification.style.color = '#ff5252';
  }

  document.body.appendChild(notification);

  // Add animation keyframes if not already added
  if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
      @keyframes slideInNotification {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = 'slideInNotification 0.3s ease reverse';
      setTimeout(() => notification.remove(), 300);
    }
  }, 4000);
}

/* ── Hamburger menu ── */
function initHamburgerMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-container')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
}

/* ── Hero parallax ── */
function initParallax() {
  const heroImg = document.querySelector('.hero-bg-img');
  if (!heroImg) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        const heroHeight = document.querySelector('.hero').offsetHeight;

        if (scrolled < heroHeight) {
          const parallaxSpeed = 0.4;
          heroImg.style.transform = `scale(1.1) translateY(${scrolled * parallaxSpeed}px)`;
        }

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ── Supabase Configuration ──
const SUPA_URL = 'https://hnekqoogzixpsdbevofq.supabase.co';
const SUPA_KEY = 'sb_publishable_l5w92FPD1x-KrQYV-q1B9g_XQWHwh-b';

function getSupabaseClient() {
  if (!window.supabase) {
    console.error('Supabase CDN aún no cargado');
    return null;
  }
  return window.supabase.createClient(SUPA_URL, SUPA_KEY);
}

/* ── Catalog Dynamic Fetch & Filters ── */
async function loadCatalog() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const db = getSupabaseClient();
  if (!db) {
    grid.innerHTML = '<p style="color: var(--gray-300); text-align:center; grid-column:1/-1; margin:40px 0;">Error de conexión. Recarga la página.</p>';
    return;
  }

  try {
    const { data, error } = await db.from('propiedades').select('*').order('created_at', { ascending: false });
    if(error) throw error;

    if(data.length === 0) {
      grid.innerHTML = '<p style="color: var(--gray-300); text-align: center; grid-column: 1/-1; margin: 40px 0;">No hay propiedades publicadas aún.</p>';
      return;
    }

    grid.innerHTML = '';
    data.forEach((prop, i) => {
      // Retrasar la animación un poco por cada tarjeta
      const delayStyle = `style="animation-delay: ${i * 0.1}s;"`;
      
      const badgeHtml = prop.status === 'vendida' 
        ? `<div class="prop-badge prop-badge-sold">Vendida</div>` 
        : `<div class="prop-badge">En venta</div>`;
      
      const bodyHtmlClass = prop.status === 'vendida' ? 'prop-body prop-body-sold' : 'prop-body';
      
      const ctaHtml = prop.status === 'vendida'
        ? `<span class="prop-sold-label">✓ Concretada exitosamente</span>`
        : `<a href="${prop.link}" target="_blank" class="prop-cta">Ver propiedad →</a>`;

      // Formatear SVGs de características
      const bedsHtml = prop.beds ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> ${prop.beds}</span>` : '';
      const bathsHtml = prop.baths ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 16v-4m10 4v-4M4 8h16M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M4 8v12h16V8M8 8v12M16 8v12"/></svg> ${prop.baths}</span>` : '';
      const sizeHtml = prop.size ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg> ${prop.size}</span>` : '';

      const card = document.createElement('div');
      card.className = 'prop-card glass-card fade-up';
      card.dataset.type = prop.status === 'vendida' ? 'vendida' : (prop.type ? prop.type.toLowerCase() : 'departamento');
      
      card.innerHTML = `
        <div class="prop-img">
          <img class="prop-img-main" src="${prop.image_url}" alt="${prop.title}" />
          ${badgeHtml}
        </div>
        <div class="${bodyHtmlClass}">
          <h4>${prop.title}</h4>
          <div class="prop-price">${prop.price}</div>
          <div class="prop-specs">
            ${bedsHtml}
            ${bathsHtml}
            ${sizeHtml}
          </div>
          ${ctaHtml}
        </div>
      `;
      grid.appendChild(card);
    });

    initCatalogFilters();

  } catch(err) {
    grid.innerHTML = '<p style="color: red; text-align: center; grid-column: 1/-1;">Error leyendo el catálogo.</p>';
    console.error(err);
  }
}

function initCatalogFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const propCards  = document.querySelectorAll('.prop-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      propCards.forEach(card => {
        if (filter === 'all' || card.dataset.type === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}
