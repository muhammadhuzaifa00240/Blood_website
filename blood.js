/* =====================================================
   LIFELINE — Blood Donation Website
   script.js
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------
     1. LOADING ANIMATION
  --------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 500);
  });
  // Fallback in case 'load' already fired
  setTimeout(() => loader.classList.add('hidden'), 2500);

  /* ---------------------------------------------------
     2. STICKY NAVIGATION
  --------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScrollHeader);
  onScrollHeader();

  /* ---------------------------------------------------
     3. MOBILE HAMBURGER MENU
  --------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  /* ---------------------------------------------------
     4. ACTIVE NAV LINK ON SCROLL + SMOOTH SCROLL
  --------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const setActiveLink = () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 140;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    navItems.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', setActiveLink);
  setActiveLink();

  // Smooth scroll (native CSS handles most, this offsets sticky header)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 84;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------
     5. REVEAL ON SCROLL
  --------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------------------------------------------
     6. BLOOD GROUP CARDS (data-driven)
  --------------------------------------------------- */
  const bloodData = [
    { type: 'A+',  status: 'high',   label: 'Available'   },
    { type: 'A-',  status: 'medium', label: 'Moderate'    },
    { type: 'B+',  status: 'high',   label: 'Available'   },
    { type: 'B-',  status: 'low',    label: 'Critical'    },
    { type: 'AB+', status: 'medium', label: 'Moderate'    },
    { type: 'AB-', status: 'low',    label: 'Critical'    },
    { type: 'O+',  status: 'high',   label: 'Available'   },
    { type: 'O-',  status: 'low',    label: 'Critical'    },
  ];
  const bloodGrid = document.getElementById('bloodGrid');
  bloodData.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'bg-card reveal';
    card.innerHTML = `
      <div class="bg-letter">${item.type}</div>
      <span class="bg-status status-${item.status}">${item.label}</span>
      <button class="bg-donate ripple" data-type="${item.type}">Donate ${item.type}</button>
    `;
    bloodGrid.appendChild(card);
    revealObserver.observe(card);
  });

  bloodGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.bg-donate');
    if (!btn) return;
    document.querySelector('#become-donor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const select = document.getElementById('donorBloodGroup');
    setTimeout(() => { select.value = btn.dataset.type; }, 400);
    showToast(`Great! Redirecting you to register as a ${btn.dataset.type} donor.`);
  });

  /* ---------------------------------------------------
     7. ANIMATED COUNTERS
  --------------------------------------------------- */
  const counters = document.querySelectorAll('.stat-number');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(tick);
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => statsObserver.observe(c));

  /* ---------------------------------------------------
     8. FORM VALIDATION
  --------------------------------------------------- */
  const showError = (id, message) => {
    const errorEl = document.getElementById(`err-${id}`);
    const field = document.getElementById(id);
    if (errorEl) errorEl.textContent = message;
    if (field) field.closest('.form-group').classList.toggle('error', !!message);
  };

  const validators = {
    text: (v) => v.trim().length >= 2,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    phone: (v) => /^[+]?[\d\s-]{7,15}$/.test(v.trim()),
    required: (v) => v.trim().length > 0,
  };

  function validateField(id, type, opts = {}) {
    const field = document.getElementById(id);
    const value = field.value;
    let valid = true;
    let message = '';

    if (!validators.required(value)) {
      valid = false;
      message = 'This field is required.';
    } else if (type === 'email' && !validators.email(value)) {
      valid = false;
      message = 'Enter a valid email address.';
    } else if (type === 'phone' && !validators.phone(value)) {
      valid = false;
      message = 'Enter a valid phone number.';
    } else if (type === 'text' && !validators.text(value)) {
      valid = false;
      message = 'Please enter at least 2 characters.';
    } else if (type === 'age') {
      const age = parseInt(value, 10);
      if (isNaN(age) || age < (opts.min || 18) || age > (opts.max || 65)) {
        valid = false;
        message = `Age must be between ${opts.min || 18} and ${opts.max || 65}.`;
      }
    } else if (type === 'number') {
      const num = parseFloat(value);
      if (isNaN(num) || num < (opts.min || 1)) {
        valid = false;
        message = `Enter a number of at least ${opts.min || 1}.`;
      }
    } else if (type === 'date') {
      const date = new Date(value);
      if (isNaN(date.getTime()) || date > new Date()) {
        valid = false;
        message = 'Enter a valid past date.';
      }
    }

    showError(id, valid ? '' : message);
    return valid;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.add('visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('visible'), 4200);
  }

  /* --- Donor Registration Form --- */
  const donorForm = document.getElementById('donorForm');
  donorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const checks = [
      validateField('donorName', 'text'),
      validateField('donorEmail', 'email'),
      validateField('donorPhone', 'phone'),
      validateField('donorAge', 'age', { min: 18, max: 65 }),
      validateField('donorGender', 'required'),
      validateField('donorBloodGroup', 'required'),
      validateField('donorCity', 'text'),
    ];
    // Last donation date is optional — validate only if filled
    const lastDonationField = document.getElementById('donorLastDonation');
    if (lastDonationField.value) checks.push(validateField('donorLastDonation', 'date'));
    else showError('donorLastDonation', '');

    if (checks.every(Boolean)) {
      showToast('🎉 Thank you! You are now registered as a donor.');
      donorForm.reset();
    } else {
      showToast('Please fix the highlighted fields.');
    }
  });

  /* --- Blood Request Form --- */
  const requestForm = document.getElementById('requestForm');
  requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const checks = [
      validateField('patientName', 'text'),
      validateField('hospitalName', 'text'),
      validateField('requestBloodGroup', 'required'),
      validateField('unitsRequired', 'number', { min: 1 }),
      validateField('requestContact', 'phone'),
      validateField('requestCity', 'text'),
      validateField('urgencyLevel', 'required'),
    ];

    if (checks.every(Boolean)) {
      showToast('✅ Request submitted! Matching donors are being notified.');
      requestForm.reset();
    } else {
      showToast('Please fix the highlighted fields.');
    }
  });

  /* --- Contact Form --- */
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const checks = [
      validateField('contactName', 'text'),
      validateField('contactEmail', 'email'),
      validateField('contactMessage', 'text'),
    ];
    if (checks.every(Boolean)) {
      showToast('✉️ Message sent! We will get back to you shortly.');
      contactForm.reset();
    } else {
      showToast('Please fix the highlighted fields.');
    }
  });

  /* ---------------------------------------------------
     9. TESTIMONIAL SLIDER
  --------------------------------------------------- */
  const testimonials = [
    {
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop',
      name: 'Amelia Cross',
      role: 'Regular Donor, 12 donations',
      text: 'Giving blood every eight weeks has become part of my routine. Knowing a stranger\u2019s heartbeat kept going because of it is the best feeling.',
      stars: 5,
    },
    {
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop',
      name: 'Marcus Reed',
      role: 'Father of a transfusion recipient',
      text: 'My daughter needed three transfusions after surgery. Strangers she\u2019ll never meet gave her more birthdays. I donate now because of her.',
      stars: 5,
    },
    {
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=300&auto=format&fit=crop',
      name: 'Priya Nair',
      role: 'First-time Donor',
      text: 'I was nervous before my first donation. The team walked me through everything, and fifteen minutes later I felt like I\u2019d done something huge.',
      stars: 4,
    },
  ];

  const sliderTrack = document.getElementById('sliderTrack');
  const sliderDots = document.getElementById('sliderDots');
  let currentSlide = 0;

  testimonials.forEach((t, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.innerHTML = `
      <div class="testimonial-card">
        <img src="${t.photo}" alt="${t.name}" class="testimonial-avatar" loading="lazy">
        <div class="testimonial-stars">${'★'.repeat(t.stars)}${'☆'.repeat(5 - t.stars)}</div>
        <p class="testimonial-text">"${t.text}"</p>
        <div class="testimonial-name">${t.name}</div>
        <div class="testimonial-role">${t.role}</div>
      </div>
    `;
    sliderTrack.appendChild(slide);

    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to story ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    sliderDots.appendChild(dot);
  });

  function goToSlide(index) {
    currentSlide = (index + testimonials.length) % testimonials.length;
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    document.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  document.getElementById('nextSlide').addEventListener('click', () => goToSlide(currentSlide + 1));
  document.getElementById('prevSlide').addEventListener('click', () => goToSlide(currentSlide - 1));

  // Auto-play with pause on hover
  let sliderInterval = setInterval(() => goToSlide(currentSlide + 1), 5500);
  const sliderEl = document.getElementById('slider');
  sliderEl.addEventListener('mouseenter', () => clearInterval(sliderInterval));
  sliderEl.addEventListener('mouseleave', () => {
    sliderInterval = setInterval(() => goToSlide(currentSlide + 1), 5500);
  });

  /* ---------------------------------------------------
     10. FAQ ACCORDION
  --------------------------------------------------- */
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const panel = trigger.nextElementSibling;
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close all others
      document.querySelectorAll('.accordion-trigger').forEach(t => {
        t.setAttribute('aria-expanded', 'false');
        t.nextElementSibling.style.maxHeight = null;
      });

      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------------------------------------------------
     11. BACK TO TOP
  --------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 600);
  });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------
     12. BUTTON RIPPLE EFFECT
  --------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ripple');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const circle = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    circle.className = 'ripple-circle';
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${e.clientX - rect.left - size / 2}px`;
    circle.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
  });

  /* ---------------------------------------------------
     13. FOOTER YEAR
  --------------------------------------------------- */
  document.getElementById('year').textContent = new Date().getFullYear();

});
