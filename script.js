// Scroll reveal (content stays visible if IntersectionObserver is missing)
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('visible'));
}

// Mobile menu
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  const setOpen = open => {
    navLinks.classList.toggle('open', open);
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  navToggle.addEventListener('click', () => setOpen(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setOpen(false);
      navToggle.focus();
    }
  });
}

// Contact form
// Messages reach the owner's inbox through Web3Forms (https://web3forms.com).
// The access key is public by design: it can only deliver mail to the address it was created for.
const WEB3FORMS_KEY = '3c42e0ab-e190-4a3c-8033-f5b04c807b26';
const CONTACT_EMAIL = 'shakilhossainwp@gmail.com';

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const status = document.getElementById('formStatus');
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const sendLabel = submitBtn ? submitBtn.textContent : 'Send message';

  const setStatus = (kind, text) => {
    if (!status) return;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
    status.textContent = text;
  };
  const showFallback = lead => {
    if (!status) return;
    status.className = 'form-status error';
    status.textContent = lead + ' Please email me directly at ';
    const link = document.createElement('a');
    link.href = 'mailto:' + CONTACT_EMAIL;
    link.textContent = CONTACT_EMAIL;
    status.appendChild(link);
    status.appendChild(document.createTextNode('.'));
  };

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(contactForm);

    // Honeypot: real visitors never see this field, bots fill it in.
    if (data.get('company')) {
      contactForm.reset();
      setStatus('success', 'Thanks! Your message was sent.');
      return;
    }

    const name = (data.get('name') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();
    const subject = (data.get('subject') || '').toString().trim() || 'New message from your portfolio';
    const message = (data.get('message') || '').toString().trim();

    // Key not set yet: fall back to opening the visitor's email app.
    if (!WEB3FORMS_KEY || WEB3FORMS_KEY.indexOf('YOUR_') === 0) {
      const body = message + '\n\n' + name + '\n' + email;
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus('', 'Opening your email app. If nothing happens, write to ' + CONTACT_EMAIL + '.');
      return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
    setStatus('', 'Sending your message…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          from_name: 'Portfolio website',
          subject: subject,
          name: name,
          email: email,
          replyto: email,
          message: message
        }),
        signal: controller.signal
      });
      let json = {};
      try { json = await res.json(); } catch (_) { /* response had no JSON body */ }
      if (res.ok && json.success !== false) {
        contactForm.reset();
        setStatus('success', 'Thanks! Your message was sent.');
      } else {
        showFallback('Sorry, your message could not be sent.');
      }
    } catch (err) {
      showFallback('Sorry, your message could not be sent.');
    } finally {
      clearTimeout(timer);
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = sendLabel; }
    }
  });
}
