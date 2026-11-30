// Sticky header shadow
window.addEventListener('scroll', () => {
  document.getElementById('header').classList.toggle('scrolled', window.scrollY > 10);
});

// Mobile menu
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('navMenu').classList.toggle('open');
});
document.querySelectorAll('.nav-menu a').forEach(a => {
  a.addEventListener('click', () => document.getElementById('navMenu').classList.remove('open'));
});

// FAQ accordion
function toggleFaq(btn) {
  const item = btn.parentElement;
  const answer = item.querySelector('.faq-a');
  const icon = btn.querySelector('.faq-icon');
  const isOpen = answer.classList.contains('open');
  document.querySelectorAll('.faq-a').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-icon').forEach(i => { i.textContent = '+'; });
  if (!isOpen) { answer.classList.add('open'); icon.textContent = '−'; }
}

// Scroll reveal
const style = document.createElement('style');
style.textContent = `
  .reveal { opacity: 0; transform: translateY(24px); transition: opacity .65s ease, transform .65s ease; }
  .reveal.visible { opacity: 1; transform: none; }
`;
document.head.appendChild(style);

const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.08 });

document.querySelectorAll('.service-card, .testi-card, .benefit, .faq-item, .about-text-col, .hybrid-text, .contact-info').forEach(el => {
  el.classList.add('reveal');
  revealObs.observe(el);
});

// Contact form (FormSubmit AJAX -> nicksouthey@gmail.com with mailto fallback)
async function submitContact(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type=submit]');
  const name = (form.querySelector('#cn')?.value || '').trim();
  const email = (form.querySelector('#ce')?.value || '').trim();
  const service = (form.querySelector('#cs')?.value || '').trim();
  const message = (form.querySelector('#cm')?.value || '').trim();

  const sendingMsgs = { en: 'Sending...', es: 'Enviando...', ca: 'Enviant...' };
  const okMsgs = {
    en: '✓ Message sent — I will be in touch soon.',
    es: '✓ Mensaje enviado — me pondré en contacto pronto.',
    ca: '✓ Missatge enviat — em posaré en contacte aviat.'
  };
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = sendingMsgs[currentLang] || sendingMsgs.en;

  try {
    const res = await fetch('https://formsubmit.co/ajax/nicksouthey@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        service: service || 'General enquiry',
        message,
        _subject: `New enquiry from ${name} — nicksouthey.com`,
        _replyto: email,
        _template: 'table'
      })
    });
    const data = await res.json();
    if (!res.ok || data.success === 'false' || data.success === false) {
      throw new Error(data.message || 'Form submission failed');
    }
    btn.textContent = okMsgs[currentLang] || okMsgs.en;
    btn.style.background = '#6b8f71';
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = translations[currentLang]?.form_btn || orig;
      btn.style.background = '';
      form.reset();
    }, 4500);
  } catch (err) {
    // Fallback to direct mailto so no client lead is ever lost
    const subject = encodeURIComponent(`Website enquiry${service ? ' — ' + service : ''}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nService: ${service || '—'}\n\n${message}`);
    window.location.href = `mailto:nick@nicksouthey.com?subject=${subject}&body=${body}`;
    btn.disabled = false;
    btn.textContent = translations[currentLang]?.form_btn || orig;
  }
}
