/* ═══════════════════════════════════════════════
   script.js — Bikalpa Chaulagain Portfolio
   ═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────────
     1. CUSTOM CURSOR
     Tracks mouse position for the cursor dot
     and its larger trailing ring.
  ───────────────────────────────────────────── */
  const cursor      = document.getElementById('cursor');
  const cursorTrail = document.getElementById('cursor-trail');

  // Only run custom cursor on non-touch devices
  if (window.matchMedia('(hover: hover)').matches) {
    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    // Update cursor dot position instantly
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });

    // Animate trail with a slight lag for a smooth effect
    function animateTrail() {
      trailX += (mouseX - trailX) * 0.12;
      trailY += (mouseY - trailY) * 0.12;
      cursorTrail.style.left = trailX + 'px';
      cursorTrail.style.top  = trailY + 'px';
      requestAnimationFrame(animateTrail);
    }
    animateTrail();

    // Enlarge cursor when hovering over interactive elements
    const interactives = document.querySelectorAll('a, button, input, textarea');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width  = '20px';
        cursor.style.height = '20px';
        cursorTrail.style.width  = '50px';
        cursorTrail.style.height = '50px';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width  = '';
        cursor.style.height = '';
        cursorTrail.style.width  = '';
        cursorTrail.style.height = '';
      });
    });
  } else {
    // Hide cursor elements on touch devices
    if (cursor)      cursor.style.display = 'none';
    if (cursorTrail) cursorTrail.style.display = 'none';
  }


  /* ─────────────────────────────────────────────
     2. STICKY NAV — adds "scrolled" class
     so the navbar gains a background when
     the user scrolls down.
  ───────────────────────────────────────────── */
  const nav = document.getElementById('nav');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });


  /* ─────────────────────────────────────────────
     3. ACTIVE NAV LINK ON SCROLL
     Highlights the nav item matching the
     section currently on screen.
  ───────────────────────────────────────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const scrollY = window.scrollY;
    sections.forEach(section => {
      const top    = section.offsetTop - 120;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < bottom) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink);
  updateActiveLink(); // run on load


  /* ─────────────────────────────────────────────
     4. MOBILE NAV TOGGLE
  ───────────────────────────────────────────── */
  const navToggle   = document.getElementById('nav-toggle');
  const navLinksUL  = document.getElementById('nav-links');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinksUL.classList.toggle('open');
    // Prevent body scroll when menu is open
    document.body.style.overflow = navLinksUL.classList.contains('open') ? 'hidden' : '';
  });

  // Close menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navLinksUL.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ─────────────────────────────────────────────
     5. SCROLL REVEAL (Intersection Observer)
     Elements with class "reveal" fade in when
     they enter the viewport.
     Elements with "reveal-children" stagger
     their direct children.
  ───────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // only animate once
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  // Apply reveal to sections, cards, grid items
  const revealTargets = document.querySelectorAll(
    '.section-header, .about-grid, .skill-card, .project-card, ' +
    '.timeline-item, .tool-card, .contact-grid, .about-visual, .about-body'
  );

  revealTargets.forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });

  // Stagger grids as groups
  const staggerGrids = document.querySelectorAll('.skills-grid, .tools-grid');
  staggerGrids.forEach(grid => {
    grid.classList.add('reveal-children');
    revealObserver.observe(grid);
  });


  /* ─────────────────────────────────────────────
     6. SKILL BAR ANIMATION
     Animates the skill progress bars when
     the skills section scrolls into view.
  ───────────────────────────────────────────── */
  const skillSection = document.querySelector('.skills');

  const skillBarObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Slight delay so reveal animation runs first
          setTimeout(() => {
            document.querySelectorAll('.skill-fill').forEach((bar, i) => {
              setTimeout(() => bar.classList.add('animated'), i * 80);
            });
          }, 200);
          skillBarObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  if (skillSection) skillBarObserver.observe(skillSection);


  /* ─────────────────────────────────────────────
     7. CONTACT FORM HANDLING
     Basic client-side validation and a friendly
     success message. No backend required —
     in production, connect to Formspree or
     EmailJS for real delivery.
  ───────────────────────────────────────────── */
  const form     = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault(); // stop default browser submit

      const name    = form.querySelector('[name="name"]').value.trim();
      const email   = form.querySelector('[name="email"]').value.trim();
      const message = form.querySelector('[name="message"]').value.trim();

      // Simple validation
      if (!name || !email || !message) {
        feedback.style.color = '#e87a7a';
        feedback.textContent = '⚠ Please fill in all required fields.';
        return;
      }

      // Basic email format check
      const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOK) {
        feedback.style.color = '#e87a7a';
        feedback.textContent = '⚠ Please enter a valid email address.';
        return;
      }

      // Show success state
      feedback.style.color = '';
      feedback.textContent = `✓ Thanks ${name}! Your message has been received.`;
      form.reset();

      // Clear success message after 6 seconds
      setTimeout(() => { feedback.textContent = ''; }, 6000);
    });
  }


  /* ─────────────────────────────────────────────
     8. SMOOTH SCROLL for all anchor links
     (adds offset for the fixed navbar height)
  ───────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = nav ? nav.offsetHeight : 0;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  /* ─────────────────────────────────────────────
     9. HERO STAGGERED ENTRANCE
     Animates hero text in on page load.
  ───────────────────────────────────────────── */
  const heroChildren = [
    '.hero-eyebrow',
    '.hero-title',
    '.hero-tagline',
    '.hero-actions',
    '.hero-scroll'
  ];

  heroChildren.forEach((selector, i) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${i * 0.12}s,
                            transform 0.7s cubic-bezier(0.16,1,0.3,1) ${i * 0.12}s`;

    // Small delay so the styles are applied before we transition them
    setTimeout(() => {
      el.style.opacity   = '1';
      el.style.transform = 'none';
    }, 100);
  });

}); // end DOMContentLoaded
