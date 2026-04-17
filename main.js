// ==========================================
// CUSTOM CURSOR
// ==========================================
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  if(cursorDot) {
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  }
});

// Smooth follow for the ring
function renderCursor() {
  ringX += (mouseX - ringX) * 0.15;
  ringY += (mouseY - ringY) * 0.15;
  
  if(cursorRing) {
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
  }
  requestAnimationFrame(renderCursor);
}
requestAnimationFrame(renderCursor);

// Hover state for interactive elements
const interactives = document.querySelectorAll('a, button, input, select, .card-light, .card-dark');
interactives.forEach(el => {
  el.addEventListener('mouseenter', () => cursorRing?.classList.add('active'));
  el.addEventListener('mouseleave', () => cursorRing?.classList.remove('active'));
});

// ==========================================
// NAVBAR SCROLL
// ==========================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ==========================================
// INTERSECTION OBSERVER (FADE IN & STAGGERED)
// ==========================================
const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Check if it has a data-delay for staggered animation
      const delay = entry.target.getAttribute('data-delay');
      if (delay) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, parseInt(delay) * 200);
      } else {
        entry.target.classList.add('visible');
      }
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ==========================================
// ANIMATED COUNTER (SOCIAL PROOF)
// ==========================================
const counterElement = document.querySelector('.counter');
let counterStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !counterStarted) {
    counterStarted = true;
    const target = parseInt(counterElement.getAttribute('data-target'));
    let count = 0;
    const duration = 2000; // ms
    const increment = target / (duration / 16); // 60fps
    
    const updateCount = () => {
      count += increment;
      if (count < target) {
        counterElement.innerText = Math.ceil(count).toLocaleString('pt-BR');
        requestAnimationFrame(updateCount);
      } else {
        counterElement.innerText = target.toLocaleString('pt-BR');
      }
    };
    updateCount();
  }
}, { threshold: 0.5 });

if(counterElement) counterObserver.observe(counterElement);


// ==========================================
// V3: INTERACTIVE CITY MAP (HERO BACKGROUND)
// ==========================================
import { InteractiveCityMap } from './cityMap.js';

const canvas = document.getElementById('hero-canvas');
if (canvas) {
  new InteractiveCityMap('hero-canvas');
}

// ==========================================
// TILT EFFECT (PARALLAX CARDS)
// ==========================================
const cards = document.querySelectorAll('.card-light, .card-dark');

cards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });
});

// ==========================================
// WEBHOOK E FORMULÁRIO
// ==========================================
const WEBHOOK_URL = 'COLOQUE_SEU_WEBHOOK_AQUI';

const form = document.getElementById('vip-form');
const firstInput = form?.querySelector('input');
const successMessage = document.getElementById('success-message');

// Tracking
function trackFormStart() {
  const isTracked = sessionStorage.getItem('camu_form_started');
  if (!isTracked) {
    console.log("Evento: Inicio de Cadastro");
    sessionStorage.setItem('camu_form_started', 'true');
  }
}

if(firstInput) {
  ['focus', 'input'].forEach(evt => 
    firstInput.addEventListener(evt, trackFormStart, { once: true })
  );
}

// Submit
if(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.btn-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const originalText = btnText.innerText;
    
    btnText.innerText = 'Enviando...';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      if (WEBHOOK_URL === 'COLOQUE_SEU_WEBHOOK_AQUI') {
        console.warn('URL do Webhook não configurada. Simulando...');
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else {
        const response = await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Falha no envio');
      }

      // Sucesso
      form.classList.add('hidden');
      document.querySelector('.form-card-inner h2').classList.add('hidden');
      document.querySelector('.form-desc').classList.add('hidden');
      successMessage.classList.remove('hidden');

    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao enviar. Tente novamente.');
      btnText.innerText = originalText;
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }
  });
}
