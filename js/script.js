/* ==========================================================================
   SONALI KUMARI — 3D INTERACTIVE PORTFOLIO ENGINE
   Stack: Three.js (r128) • GSAP + ScrollTrigger • Lenis • Isotope • Vanilla JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ------------------------------------------------------------------------
  // 1. Lenis Smooth Scrolling (disabled for reduced motion)
  // ------------------------------------------------------------------------
  let lenis = null;
  if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
    try {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (typeof ScrollTrigger !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);
      }
      function lenisRaf(time) {
        lenis.raf(time);
        requestAnimationFrame(lenisRaf);
      }
      requestAnimationFrame(lenisRaf);
    } catch (err) {
      console.warn('Lenis smooth scroll skipped:', err);
    }
  }

  // Smooth anchor navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      closeMobileDrawer();
      if (lenis) {
        lenis.scrollTo(target, { offset: -68 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // ------------------------------------------------------------------------
  // 2. Navigation Bar Scroll State, Scroll Progress & Mobile Drawer
  // ------------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = document.querySelectorAll('.nav-menu a, .mobile-drawer a[href^="#"]');
  const sections = document.querySelectorAll('main section[id]');

  function closeMobileDrawer() {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });
  }

  function onScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 40);
    }
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    let activeId = 'hero';
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 180) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${activeId}`);
    });
  }

  window.addEventListener('scroll', onScrollUI, { passive: true });
  window.addEventListener('load', onScrollUI);
  onScrollUI();

  // ------------------------------------------------------------------------
  // 3. Interactive Custom Cursor & Soft Halo
  // ------------------------------------------------------------------------
  const cursor = document.getElementById('custom-cursor');
  const glow = document.getElementById('cursor-glow');

  if (supportsFinePointer && !prefersReducedMotion && (cursor || glow)) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;
    let moved = false;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!moved) {
        curX = mouseX;
        curY = mouseY;
        moved = true;
      }
    }, { passive: true });

    function cursorLoop() {
      if (moved) {
        curX += (mouseX - curX) * 0.2;
        curY += (mouseY - curY) * 0.2;
        if (cursor) cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        if (glow) glow.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      requestAnimationFrame(cursorLoop);
    }
    requestAnimationFrame(cursorLoop);

    const hoverables = 'a, button, input, textarea, .chip, .project-card, .filter-btn, .tab-btn';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverables)) document.body.classList.add('clickable');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverables)) document.body.classList.remove('clickable');
    });
  }

  // ------------------------------------------------------------------------
  // 4. Interactive Three.js 3D Hero Scene (Lazy, Performance-Optimized)
  // ------------------------------------------------------------------------
  function initHero3D() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      console.warn('WebGL unavailable, skipping 3D scene:', err);
      return;
    }

    const heroEl = document.getElementById('hero');
    const getSize = () => ({
      w: heroEl ? heroEl.clientWidth : window.innerWidth,
      h: heroEl ? heroEl.clientHeight : window.innerHeight
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, initial.w / initial.h, 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    // Dynamic futuristic lighting (purple, electric blue, cyan)
    const ambientLight = new THREE.AmbientLight(0x8ba3ff, 0.48);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0x22d3ee, 2.4, 30);
    keyLight.position.set(5, 4, 5);
    scene.add(keyLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 2.6, 30);
    purpleLight.position.set(-5, -2.5, 4);
    scene.add(purpleLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.4);
    rimLight.position.set(0, 6, -4);
    scene.add(rimLight);

    // Hero 3D Sculpture Group positioned subtly to the right on desktop
    const sculpture = new THREE.Group();
    const isDesktop = window.innerWidth > 1080;
    sculpture.position.set(isDesktop ? 2.45 : 0, isDesktop ? 0.15 : 0.6, 0);
    scene.add(sculpture);

    // Glowing Torus Knot Core
    const knotGeo = new THREE.TorusKnotGeometry(1.25, 0.34, 150, 22);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x2e1065,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculpture.add(knotMesh);

    // Outer Crystalline Icosahedron Wireframe Shell
    const icoGeo = new THREE.IcosahedronGeometry(2.35, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    sculpture.add(icoMesh);

    // Twin Orbital Energy Rings
    const ringGeo1 = new THREE.TorusGeometry(2.75, 0.018, 16, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.65
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.14;
    sculpture.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.1, 0.014, 16, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.42
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI * 0.6;
    ring2.rotation.z = Math.PI * 0.25;
    sculpture.add(ring2);

    // Floating Geometric Satellites
    const satellites = [];
    const satColors = [0x22d3ee, 0x8b5cf6, 0x60a5fa, 0xe879f9];
    for (let i = 0; i < 8; i++) {
      const geo = i % 2 === 0
        ? new THREE.OctahedronGeometry(0.18 + (i % 3) * 0.05)
        : new THREE.TetrahedronGeometry(0.2);
      const mat = new THREE.MeshStandardMaterial({
        color: satColors[i % satColors.length],
        emissive: satColors[i % satColors.length],
        emissiveIntensity: 0.5,
        metalness: 0.6,
        roughness: 0.25
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / 8) * Math.PI * 2;
      const radius = 2.8 + (i % 2) * 0.7;
      mesh.userData = { angle, radius, speed: 0.24 + i * 0.03, yOffset: Math.sin(i * 1.3) * 1.1 };
      mesh.position.set(Math.cos(angle) * radius, mesh.userData.yOffset, Math.sin(angle) * radius);
      sculpture.add(mesh);
      satellites.push(mesh);
    }

    // Cosmic Particle Field
    const particleCount = window.innerWidth < 768 ? 650 : 1400;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0x8b5cf6),
      new THREE.Color(0x3b82f6)
    ];
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 26;
      positions[i3 + 1] = (Math.random() - 0.5) * 16;
      positions[i3 + 2] = (Math.random() - 0.5) * 16 - 2;
      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Smooth Mouse-Follow Parallax
    let targetRX = 0;
    let targetRY = 0;
    if (supportsFinePointer && !prefersReducedMotion) {
      window.addEventListener('mousemove', (e) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        targetRY = nx * 0.45;
        targetRX = ny * 0.28;
      }, { passive: true });
    }

    // Resize handling
    function onResize() {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      const desktopNow = window.innerWidth > 1080;
      sculpture.position.set(desktopNow ? 2.45 : 0, desktopNow ? 0.15 : 0.6, 0);
      sculpture.scale.setScalar(desktopNow ? 1 : 0.72);
    }
    window.addEventListener('resize', onResize, { passive: true });
    onResize();

    // Pause render loop when offscreen or tab hidden
    let heroVisible = true;
    let pageVisible = !document.hidden;
    if ('IntersectionObserver' in window && heroEl) {
      const io = new IntersectionObserver(
        (entries) => { heroVisible = entries[0].isIntersecting; },
        { threshold: 0.05 }
      );
      io.observe(heroEl);
    }
    document.addEventListener('visibilitychange', () => {
      pageVisible = !document.hidden;
    });

    const clock = new THREE.Clock();
    function renderFrame() {
      requestAnimationFrame(renderFrame);
      if (!heroVisible || !pageVisible) return;

      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        knotMesh.rotation.x = t * 0.22;
        knotMesh.rotation.y = t * 0.34;
        icoMesh.rotation.y = -t * 0.14;
        icoMesh.rotation.z = t * 0.08;
        ring1.rotation.z = t * 0.2;
        ring2.rotation.y = -t * 0.16;

        satellites.forEach((sat) => {
          const d = sat.userData;
          const a = d.angle + t * d.speed;
          sat.position.set(
            Math.cos(a) * d.radius,
            d.yOffset + Math.sin(t * 0.9 + d.angle) * 0.35,
            Math.sin(a) * d.radius
          );
          sat.rotation.x = t * 0.8;
          sat.rotation.y = t * 0.6;
        });

        particles.rotation.y = t * 0.028;
        particles.rotation.x = Math.sin(t * 0.08) * 0.04;

        sculpture.rotation.x += (targetRX - sculpture.rotation.x) * 0.05;
        sculpture.rotation.y += (targetRY - sculpture.rotation.y) * 0.05;
        keyLight.position.x = Math.sin(t * 0.5) * 6;
        purpleLight.position.y = Math.cos(t * 0.45) * 4;
      }

      renderer.render(scene, camera);
    }
    renderFrame();
  }

  // Lazy-schedule 3D canvas initialization so text paints instantaneously
  if ('requestIdleCallback' in window) {
    requestIdleCallback(initHero3D, { timeout: 600 });
  } else {
    setTimeout(initHero3D, 80);
  }

  // ------------------------------------------------------------------------
  // 5. Dynamic Typing Role Effect
  // ------------------------------------------------------------------------
  const typedTextSpan = document.querySelector('.typed-text');
  const typedArticle = document.getElementById('typed-article');
  const phrases = [
    { article: 'a', text: 'Frontend Developer' },
    { article: 'a', text: 'B.Tech CSE (AI) Student' },
    { article: 'a', text: 'Data Science & ML Learner' },
    { article: 'a', text: 'UI/UX Enthusiast' },
    { article: 'a', text: 'Creative Coder' }
  ];
  if (typedTextSpan && !prefersReducedMotion) {
    let pIdx = 0;
    let cIdx = phrases[0].text.length;
    let deleting = true;

    function typeLoop() {
      const current = phrases[pIdx];
      if (typedArticle) typedArticle.textContent = current.article;
      cIdx += deleting ? -1 : 1;
      typedTextSpan.textContent = current.text.substring(0, cIdx);

      let delay = deleting ? 45 : 90;
      if (!deleting && cIdx === current.text.length) {
        delay = 1900;
        deleting = true;
      } else if (deleting && cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        delay = 360;
      }
      setTimeout(typeLoop, delay);
    }
    setTimeout(typeLoop, 1800);
  }

  // ------------------------------------------------------------------------
  // 6. GSAP + ScrollTrigger Entrance & Scroll-Reveal Animations
  // ------------------------------------------------------------------------
  if (!prefersReducedMotion && typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    gsap.from('.gs-hero', {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    if (typeof ScrollTrigger !== 'undefined') {
      document.querySelectorAll('.gs-reveal').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.78,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      gsap.from('.gs-timeline', {
        x: -24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 82%',
          once: true
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 7. 3D Mouse-Tilt & Cursor Spotlight Glare on Showcase Cards
  // ------------------------------------------------------------------------
  if (supportsFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.tilt-surface').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;
        const rotateY = (px - 0.5) * 10;
        const rotateX = (0.5 - py) * 10;

        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. About Tabs Switcher
  // ------------------------------------------------------------------------
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanes.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const pane = document.getElementById(`tab-${target}`);
      if (pane) pane.classList.add('active');
    });
  });

  // ------------------------------------------------------------------------
  // 9. Animated Count-Up Stats (IntersectionObserver)
  // ------------------------------------------------------------------------
  const statValues = document.querySelectorAll('.stat-value[data-count]');
  const statsRow = document.getElementById('stats-row');
  let statsDone = false;

  function animateStats() {
    if (statsDone) return;
    statsDone = true;
    statValues.forEach((el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      if (Number.isNaN(target)) return;
      const suffix = target === 8 ? '' : '+';
      if (prefersReducedMotion) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const start = performance.now();
      const duration = 1200;
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(eased * target)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  if (statsRow && 'IntersectionObserver' in window) {
    const statsIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateStats();
        statsIO.disconnect();
      }
    }, { threshold: 0.35 });
    statsIO.observe(statsRow);
  }

  // ------------------------------------------------------------------------
  // 10. Isotope Filterable Projects Grid
  // ------------------------------------------------------------------------
  if (typeof $ !== 'undefined' && $.fn.isotope) {
    const $grid = $('#projects-grid').isotope({
      itemSelector: '.project-item',
      layoutMode: 'fitRows',
      transitionDuration: prefersReducedMotion ? 0 : '0.45s'
    });

    window.addEventListener('load', () => $grid.isotope('layout'));
    window.addEventListener('resize', () => $grid.isotope('layout'), { passive: true });

    $('.filter-bar').on('click', '.filter-btn', function () {
      const filterValue = $(this).attr('data-filter');
      $grid.isotope({ filter: filterValue });
      $('.filter-btn').removeClass('is-checked');
      $(this).addClass('is-checked');
    });
  }

  // ------------------------------------------------------------------------
  // 11. Toast Helper, Copy Email & Formspree AJAX Form
  // ------------------------------------------------------------------------
  function showToast(message, isError = false) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = isError ? 'toast toast-error' : 'toast';
    toast.innerHTML = `<i class="fa-solid ${isError ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i><span></span>`;
    toast.querySelector('span').textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  const copyBtn = document.querySelector('.copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email') || 'sonali2006jha@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email)
          .then(() => showToast(`Copied email: ${email}`))
          .catch(() => showToast(`Email: ${email}`));
      } else {
        showToast(`Email: ${email}`);
      }
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      const endpoint = contactForm.getAttribute('action') || '';
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;

      try {
        if (!endpoint || endpoint.includes('YOUR_FORM_ID')) {
          await new Promise((r) => setTimeout(r, 700));
          showToast('Demo mode: add your Formspree ID to enable live email delivery.');
          contactForm.reset();
        } else {
          const res = await fetch(endpoint, {
            method: 'POST',
            body: new FormData(contactForm),
            headers: { Accept: 'application/json' }
          });
          if (res.ok) {
            showToast("Message sent successfully! I'll reply soon.");
            contactForm.reset();
          } else {
            showToast('Could not send message. Please email me directly.', true);
          }
        }
      } catch {
        showToast('Network error while sending. Please try again later.', true);
      } finally {
        btn.innerHTML = original;
        btn.disabled = false;
      }
    });
  }

  // ------------------------------------------------------------------------
  // 12. Hidden Retro Terminal Easter Egg (type "help")
  // ------------------------------------------------------------------------
  let keyBuffer = '';
  const termOverlay = document.getElementById('terminal-overlay');
  const termBody = termOverlay ? termOverlay.querySelector('.terminal-body') : null;
  const termInput = termOverlay ? termOverlay.querySelector('.terminal-input') : null;
  const termClose = termOverlay ? termOverlay.querySelector('.terminal-close') : null;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && termOverlay && termOverlay.classList.contains('active')) {
      closeTerm();
      return;
    }
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
    if (termOverlay && termOverlay.classList.contains('active')) return;

    if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
      keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-10);
      if (keyBuffer.endsWith('help')) {
        openTerm();
        keyBuffer = '';
      }
    }
  });

  function openTerm() {
    if (!termOverlay) return;
    termOverlay.classList.add('active');
    if (termBody && termBody.children.length === 0) {
      printLine('>>> SONALI_SHELL v2.0 — 3D PORTFOLIO TERMINAL');
      printLine("Type 'help' for commands, or 'exit' / Esc to close.");
    }
    setTimeout(() => termInput && termInput.focus(), 50);
  }

  function closeTerm() {
    if (termOverlay) termOverlay.classList.remove('active');
  }

  function printLine(text) {
    if (!termBody) return;
    const div = document.createElement('div');
    div.className = 'terminal-line';
    div.textContent = text;
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  if (termClose) termClose.addEventListener('click', closeTerm);
  if (termInput) {
    termInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const cmd = termInput.value.trim().toLowerCase();
      termInput.value = '';
      if (!cmd) return;
      printLine(`sonali@3d-portfolio:~$ ${cmd}`);
      switch (cmd) {
        case 'help':
          printLine('COMMANDS: help, whoami, skills, projects, open projects, contact, fun, clear, exit');
          break;
        case 'whoami':
          printLine('Sonali Kumari (@sonalijha13) | B.Tech CSE (AI) Student | Frontend & ML Developer\n"I turn ideas into beautiful interfaces -- one pixel at a time!"');
          break;
        case 'skills':
          printLine('AI/ML: Python, Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, Streamlit, Joblib, OpenAI\nWEB: HTML5, CSS3, JavaScript, TypeScript, Responsive UI\nDATA/TOOLS: MySQL, MongoDB, AWS, Linux, C++, Erlang, DSA, Git/GitHub, Figma, Canva');
          break;
        case 'projects':
          printLine('1. Titanic-Survival-Analysis (84.36% LogReg + Streamlit)\n2. Student-Performance-Prediction (MLR)\n3. studdy-buddyy- (Streamlit + OpenAI)\n4. COVID-19-Exploratory-Data-Analysis\n5. Student-Marks-Analysis\n6. Bank & Library Management Systems (C++)\n7. cascii & sonalijha13 Profile');
          break;
        case 'open projects':
          closeTerm();
          document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
          break;
        case 'contact':
          printLine('Email:    sonali2006jha@gmail.com\nGitHub:   https://github.com/sonalijha13\nLinkedIn: https://www.linkedin.com/in/sonali-kumari-4801b22b8/\nLeetCode: https://www.leetcode.com/sonalijha_13\nGFG:      https://auth.geeksforgeeks.org/user/sonali2mlqs');
          break;
        case 'fun':
          printLine('   /\\_/\\\n  ( o.o )  "3D vibes activated!"\n   > ^ <   @sonalijha13');
          break;
        case 'clear':
          if (termBody) termBody.innerHTML = '';
          break;
        case 'exit':
          closeTerm();
          break;
        default:
          printLine(`Unknown command: '${cmd}'. Try 'help'.`);
      }
    });
  }
});
