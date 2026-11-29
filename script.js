/**
 * YUNGASORIGIN - LÓGICA DE INTERACTIVIDAD FRONTEND
 * Autor: Juan Mauricio Laura Ichuta | Programación Web - UMSA
 */

'use strict';

const appState = {
  theme: localStorage.getItem('yungasorigin_theme') || 'dark',
  activeProcess: 'all',
  searchQuery: ''
};

// Ficha técnica de los 6 micro-lotes de café de especialidad
const coffeeLots = {
  geisha: {
    name: 'Geisha Flor de Naranjo — Finca Villa Rosario',
    process: 'Lavado',
    altitude: '1.980 m s. n. m. · Caranavi, La Paz',
    price: 'Bs 135 / Bolsa 250g',
    scaScore: '89.25 puntos SCA',
    image: 'img/cafe-geisha.svg',
    notes: 'Jazmín silvestre, flor de azahar, bergamota, miel de caña y acidez cítrica brillante.',
    specs: [
      'Productor: Familia Mamani · Parcela El Mirador (Caranavi).',
      'Curva de tueste: Claro-Medio (desarrollo 14.5%) para preservar aromas florales.',
      'Métodos recomendados: V60, Chemex, Origami y Kalita Wave.'
    ]
  },
  typica: {
    name: 'Typica Ancestral — Finca Bella Vista',
    process: 'Honey',
    altitude: '1.820 m s. n. m. · Coroico, Nor Yungas',
    price: 'Bs 105 / Bolsa 250g',
    scaScore: '87.50 puntos SCA',
    image: 'img/cafe-typica.svg',
    notes: 'Durazno maduro, panela orgánica, almendra tostada y cuerpo sedoso prolongado.',
    specs: [
      'Productor: Cooperativa Agroecológica Coroico Alto.',
      'Proceso Red Honey con 18 días de secado lento en camas elevadas.',
      'Métodos recomendados: Prensa Francesa, AeroPress y Cafetera Italiana.'
    ]
  },
  caturra: {
    name: 'Caturra Rojo — Finca Alto Lima',
    process: 'Lavado',
    altitude: '1.750 m s. n. m. · Caranavi, La Paz',
    price: 'Bs 92 / Bolsa 250g',
    scaScore: '86.75 puntos SCA',
    image: 'img/cafe-caturra.svg',
    notes: 'Mandarina dulce, caramelo toffee, cacao boliviano y final limpio balanceado.',
    specs: [
      'Productor: Don Esteban Quispe · Sombra nativa de pacay y sikili.',
      'Fermentación controlada de 36 horas en tanques cerámicos.',
      'Métodos recomendados: Espresso, Moka Pot y filtrado por goteo.'
    ]
  },
  bourbon: {
    name: 'Bourbon Rosado — Finca Sol Naciente',
    process: 'Natural',
    altitude: '1.910 m s. n. m. · Taipiplaya, Caranavi',
    price: 'Bs 120 / Bolsa 250g',
    scaScore: '88.40 puntos SCA',
    image: 'img/cafe-bourbon.svg',
    notes: 'Frambuesa fresca, cacao nibs, vino tinto joven y dulzor intenso a fruta tropical.',
    specs: [
      'Productor: Elena Condori · Cosecha selectiva con 22° Brix mínimos.',
      'Secado natural de 24 días con volteo cada 2 horas.',
      'Métodos recomendados: V60, Espresso moderno y Cold Brew.'
    ]
  },
  java: {
    name: 'Java Andino — Finca Niebla Verde',
    process: 'Honey',
    altitude: '2.020 m s. n. m. · Chulumani, Sud Yungas',
    price: 'Bs 128 / Bolsa 250g',
    scaScore: '88.80 puntos SCA',
    image: 'img/cafe-java.svg',
    notes: 'Hierba luisa, manzana roja, chocolate oscuro al 70% y acidez málica fina.',
    specs: [
      'Productor: Finca Familiar Niebla Verde · Microclima nuboso.',
      'Proceso Black Honey de fermentación prolongada bajo sombra.',
      'Métodos recomendados: Chemex, Syphon y AeroPress invertido.'
    ]
  },
  pacamara: {
    name: 'Pacamara Selección — Finca Cumbre Dorada',
    process: 'Natural',
    altitude: '1.860 m s. n. m. · Caranavi, La Paz',
    price: 'Bs 118 / Bolsa 250g',
    scaScore: '88.10 puntos SCA',
    image: 'img/cafe-pacamara.svg',
    notes: 'Mango maduro, maracuyá, avellana tostada y textura cremosa envolvente.',
    specs: [
      'Productor: Asociación de Caficultores Cumbre Dorada.',
      'Zaranda superior malla 19 — grano gigante de densidad alta.',
      'Métodos recomendados: Espresso de origen único y Prensa Francesa.'
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initCatalogFilterAndModal();
  initOrderCalculator();
  initContactValidation();
});

/**
 * 1. CAMBIO DE MODO CLARO / OSCURO CON PERSISTENCIA EN LOCALSTORAGE
 */
function initThemeToggle() {
  applyTheme(appState.theme);
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('yungasorigin_theme', appState.theme);
    applyTheme(appState.theme);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const isDark = theme === 'dark';
  btn.innerHTML = isDark
    ? '<i class="bi bi-sun-fill me-1" aria-hidden="true"></i>Modo Claro'
    : '<i class="bi bi-moon-stars-fill me-1" aria-hidden="true"></i>Modo Oscuro';
  btn.setAttribute('aria-pressed', String(!isDark));
}

/**
 * 2. FILTRADO POR PROCESO, BÚSQUEDA Y MODAL DE FICHA DE LOTE (catalogo.html)
 */
function initCatalogFilterAndModal() {
  const filterBtns = document.querySelectorAll('[data-process-filter]');
  const searchInput = document.getElementById('coffeeSearch');
  const items = document.querySelectorAll('.coffee-card-item');
  const emptyAlert = document.getElementById('emptyCatalogAlert');

  if (filterBtns.length > 0 && items.length > 0) {
    const renderFilteredLots = () => {
      let count = 0;
      const q = appState.searchQuery.trim().toLowerCase();

      items.forEach((card) => {
        const proc = card.getAttribute('data-process');
        const content = card.textContent.toLowerCase();
        const matchProc = appState.activeProcess === 'all' || proc === appState.activeProcess;
        const matchText = content.includes(q);

        if (matchProc && matchText) {
          card.classList.remove('d-none');
          count++;
        } else {
          card.classList.add('d-none');
        }
      });

      if (emptyAlert) {
        emptyAlert.classList.toggle('d-none', count > 0);
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => {
          b.classList.remove('btn-terracotta');
          b.classList.add('btn-outline-terracotta');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.remove('btn-outline-terracotta');
        btn.classList.add('btn-terracotta');
        btn.setAttribute('aria-pressed', 'true');

        appState.activeProcess = btn.getAttribute('data-process-filter');
        renderFilteredLots();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        appState.searchQuery = e.target.value;
        renderFilteredLots();
      });
    }
  }

  // Modal de detalle ampliado
  const detailBtns = document.querySelectorAll('[data-lot-id]');
  const modalEl = document.getElementById('lotDetailModal');
  if (detailBtns.length > 0 && modalEl && typeof bootstrap !== 'undefined') {
    const bsModal = new bootstrap.Modal(modalEl);

    detailBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lotKey = btn.getAttribute('data-lot-id');
        const lot = coffeeLots[lotKey];
        if (!lot) return;

        document.getElementById('modalLotTitle').textContent = lot.name;
        document.getElementById('modalLotBadge').textContent = `${lot.process} · ${lot.scaScore}`;
        document.getElementById('modalLotMeta').textContent = `${lot.altitude} | ${lot.price}`;
        document.getElementById('modalLotNotes').textContent = `Notas de cata: ${lot.notes}`;

        const img = document.getElementById('modalLotImg');
        img.src = lot.image;
        img.alt = lot.name;

        const specsList = document.getElementById('modalLotSpecs');
        specsList.innerHTML = '';
        lot.specs.forEach((sp) => {
          const li = document.createElement('li');
          li.className = 'mb-2';
          li.innerHTML = `<i class="bi bi-check-circle-fill text-success me-2" aria-hidden="true"></i>${sp}`;
          specsList.appendChild(li);
        });

        const orderBtn = document.getElementById('modalLotOrderBtn');
        if (orderBtn) {
          orderBtn.href = `contacto.html?lote=${encodeURIComponent(lot.name)}`;
        }

        bsModal.show();
      });
    });
  }
}

/**
 * 3. COTIZADOR DINÁMICO DE PEDIDOS (catalogo.html#cotizador)
 */
function initOrderCalculator() {
  const calcBtn = document.getElementById('calcOrderBtn');
  if (!calcBtn) return;

  calcBtn.addEventListener('click', () => {
    const unitPrice = Number(document.getElementById('calcVariety').value || 105);
    const bags = Math.max(1, Number(document.getElementById('calcBags').value || 2));
    const grind = document.getElementById('calcGrind').value;
    const isSubscription = document.getElementById('calcSub').checked;

    let subtotal = unitPrice * bags;
    let discount = 0;

    if (bags >= 6) discount += 0.10;
    if (isSubscription) discount += 0.08;

    const total = Math.round(subtotal * (1 - discount));
    const summary = `Pedido: ${bags} bolsa(s) 250g (${grind}) - Total Bs ${total}`;

    const output = document.getElementById('orderResultAlert');
    output.innerHTML = `
      <div class="alert alert-success border-0 mb-0" role="status">
        <strong>Total estimado: Bs ${total} BOB</strong>
        ${discount > 0 ? `<span class="badge bg-dark ms-2">Ahorro aplicado: ${Math.round(discount * 100)}%</span>` : ''}
        <p class="small mb-1 mt-1">Presentación: <strong>${bags} bolsa(s) de 250g</strong> · Molienda: <strong>${grind}</strong>.</p>
        <a href="contacto.html?lote=${encodeURIComponent(summary)}" class="alert-link">Confirmar pedido en Contacto &rarr;</a>
      </div>
    `;
  });
}

/**
 * 4. VALIDACIÓN DE FORMULARIO EN TIEMPO REAL Y ALERTA DINÁMICA (contacto.html)
 */
function initContactValidation() {
  const form = document.getElementById('yungasContactForm');
  if (!form) return;

  // Autocompletar lote si viene desde Catálogo o Cotizador
  const params = new URLSearchParams(window.location.search);
  const loteParam = params.get('lote');
  const lotSelect = document.getElementById('clientLot');
  if (loteParam && lotSelect) {
    let found = false;
    Array.from(lotSelect.options).forEach((opt) => {
      if (opt.value === loteParam) {
        opt.selected = true;
        found = true;
      }
    });
    if (!found) {
      lotSelect.add(new Option(loteParam, loteParam, true, true));
    }
  }

  const msgField = document.getElementById('clientMessage');
  const msgCounter = document.getElementById('msgCounter');
  if (msgField && msgCounter) {
    msgField.addEventListener('input', () => {
      msgCounter.textContent = `${msgField.value.length} / 450 caracteres`;
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl = document.getElementById('clientName');
    const emailEl = document.getElementById('clientEmail');
    const phoneEl = document.getElementById('clientPhone');
    const termsEl = document.getElementById('clientTerms');
    const feedbackEl = document.getElementById('contactFeedback');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^[0-9+\s()-]{7,20}$/;

    let valid = true;

    if (nameEl.value.trim().length < 3) {
      markField(nameEl, false);
      valid = false;
    } else {
      markField(nameEl, true);
    }

    if (!emailRegex.test(emailEl.value.trim())) {
      markField(emailEl, false);
      valid = false;
    } else {
      markField(emailEl, true);
    }

    if (phoneEl.value.trim() !== '' && !phoneRegex.test(phoneEl.value.trim())) {
      markField(phoneEl, false);
      valid = false;
    } else {
      markField(phoneEl, true);
    }

    if (!lotSelect.value) {
      markField(lotSelect, false);
      valid = false;
    } else {
      markField(lotSelect, true);
    }

    if (msgField.value.trim().length < 12) {
      markField(msgField, false);
      valid = false;
    } else {
      markField(msgField, true);
    }

    if (!termsEl.checked) {
      termsEl.classList.add('is-invalid');
      valid = false;
    } else {
      termsEl.classList.remove('is-invalid');
      termsEl.classList.add('is-valid');
    }

    if (!valid) {
      feedbackEl.className = 'alert alert-danger mt-3';
      feedbackEl.innerHTML = '<i class="bi bi-exclamation-circle-fill me-2" aria-hidden="true"></i><strong>Revisa los campos resaltados:</strong> completa correctamente tus datos antes de enviar.';
      feedbackEl.classList.remove('d-none');
      feedbackEl.focus();
      return;
    }

    const safeName = escapeHtml(nameEl.value.trim());
    const safeLot = escapeHtml(lotSelect.value);
    const safeEmail = escapeHtml(emailEl.value.trim());

    feedbackEl.className = 'alert alert-success mt-3';
    feedbackEl.innerHTML = `
      <h5 class="alert-heading mb-1"><i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>¡Gracias por tu solicitud, ${safeName}!</h5>
      <p class="mb-0">Registramos tu pedido/consulta sobre <strong>${safeLot}</strong>. Te enviaremos la confirmación y ficha de tueste a <strong>${safeEmail}</strong>.</p>
    `;
    feedbackEl.classList.remove('d-none');
    feedbackEl.focus();

    form.reset();
    if (msgCounter) msgCounter.textContent = '0 / 450 caracteres';
    form.querySelectorAll('.is-valid').forEach((el) => el.classList.remove('is-valid'));
  });
}

function markField(el, ok) {
  el.classList.toggle('is-valid', ok);
  el.classList.toggle('is-invalid', !ok);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
