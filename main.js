(() => {
  'use strict';

  /* =========================================================
     1. CONFIGURACIÓN GLOBAL
     ========================================================= */
  const CONFIG = Object.freeze({
    dataUrl: './db.json',
    whatsappNumber: '51987654321',
    featuredLimit: 6,
    priceStep: 50000,
    fallbackImage: (id) => `https://picsum.photos/seed/vivedepa-fallback-${id}/800/600`,
  });

  /* =========================================================
     2. UTILIDADES & SEGURIDAD
     ========================================================= */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const numberFmt = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const Utils = {
    escapeHtml(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    normalize(value) {
      return String(value ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[-_]+/g, ' ')
        .trim();
    },

    formatPEN(amount) {
      return `S/ ${numberFmt.format(Number(amount) || 0)}`;
    },

    formatUSD(amount) {
      return `US$ ${numberFmt.format(Number(amount) || 0)}`;
    },

    formatRef(id) {
      return `VD-${String(id).padStart(3, '0')}`;
    },

    operationLabel(op) {
      return op === 'alquilar' ? 'Alquiler' : 'Venta';
    },

    showToast(message, type = 'success') {
      const toast = $('#toast');
      const toastMessage = $('#toastMessage');
      if (!toast || !toastMessage) return;

      clearTimeout(Utils._toastTimer);
      toastMessage.textContent = message;
      toast.classList.remove('toast--success', 'toast--error');
      toast.classList.add(`toast--${type}`);
      toast.hidden = false;
      void toast.offsetWidth;
      toast.classList.add('toast--visible');

      Utils._toastTimer = setTimeout(() => {
        toast.classList.remove('toast--visible');
        setTimeout(() => {
          toast.hidden = true;
        }, 320);
      }, 3800);
    },
  };

  /* =========================================================
     3. ICONOS SVG INLINE
     ========================================================= */
  const Icons = {
    pin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    shieldCheck: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    bed: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`,
    bath: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><line x1="10" y1="5" x2="8" y2="7"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="7" y1="19" x2="7" y2="21"/><line x1="17" y1="19" x2="17" y2="21"/></svg>`,
    area: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`,
    building: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    share: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
    searchEmpty: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  /* =========================================================
     4. SERVICIO WHATSAPP (CONVERSIÓN DE LEADS)
     ========================================================= */
  const WhatsAppService = {
    buildPropertyUrl(property) {
      const isRent = property.operation === 'alquilar';
      const suffix = isRent ? ' / mes' : '';
      const pen = `${Utils.formatPEN(property.pricePEN)}${suffix}`;
      const usd = `${Utils.formatUSD(property.priceUSD)}${suffix}`;
      const ref = Utils.formatRef(property.id);
      const opText = isRent ? 'alquiler' : 'venta';

      const message =
        `Hola Vivedepa, me interesa la propiedad "${property.title}" ` +
        `(Ref. #${ref}) en ${property.district}, ${property.city}, ` +
        `publicada en ${opText} a ${pen} (${usd}). ` +
        `Quisiera recibir más información y el respaldo de verificación legal y estructural.`;

      return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    },
  };

  /* =========================================================
     5. SERVICIO DE DATOS (db.json)
     ========================================================= */
  const DataService = {
    async fetchProperties() {
      const response = await fetch(CONFIG.dataUrl, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} al cargar ${CONFIG.dataUrl}`);
      }
      const data = await response.json();
      const list = Array.isArray(data?.properties) ? data.properties : Array.isArray(data) ? data : null;
      if (!list) {
        throw new Error('El formato de db.json no contiene una lista válida de propiedades.');
      }
      return list;
    },
  };

  /* =========================================================
     6. RENDERIZADO DE UI (SKELETONS, TARJETAS, ESTADOS)
     ========================================================= */
  const UI = {
    renderSkeletons(container, count = 6) {
      if (!container) return;
      container.setAttribute('aria-busy', 'true');
      container.innerHTML = Array.from({ length: count }, () => `
        <div class="property-card--skeleton" aria-hidden="true">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton skeleton-line skeleton-line--w40"></div>
            <div class="skeleton skeleton-line skeleton-line--lg skeleton-line--w90"></div>
            <div class="skeleton skeleton-line skeleton-line--w65"></div>
            <div class="skeleton skeleton-line skeleton-line--w90"></div>
          </div>
        </div>
      `).join('');
    },

    propertyCardTemplate(p, index) {
      const isRent = p.operation === 'alquilar';
      const suffix = isRent ? ' / mes' : '';
      const penFormatted = `${Utils.formatPEN(p.pricePEN)}${suffix}`;
      const usdFormatted = `${Utils.formatUSD(p.priceUSD)}${suffix}`;
      const waUrl = WhatsAppService.buildPropertyUrl(p);
      const isAccentTag = ['Destacado', 'Exclusivo', 'Nuevo'].includes(p.tag);

      const title = Utils.escapeHtml(p.title);
      const district = Utils.escapeHtml(p.district);
      const city = Utils.escapeHtml(p.city);
      const type = Utils.escapeHtml(p.type);
      const tag = Utils.escapeHtml(p.tag);
      const image = Utils.escapeHtml(p.image);
      const fallback = CONFIG.fallbackImage(p.id);

      const bedSpec = p.bedrooms > 0
        ? `<span class="property-card__meta-item">${Icons.bed}<span>${p.bedrooms} dorm.</span></span>`
        : `<span class="property-card__meta-item">${Icons.building}<span>${type}</span></span>`;

      const bathLabel = p.bathrooms === 1 ? 'baño' : 'baños';

      return `
        <article class="property-card" style="animation-delay:${Math.min(index * 60, 360)}ms">
          <div class="property-card__media" data-open-property="${p.id}" role="button" tabindex="0" aria-label="Ver detalles de ${title}">
            <img class="property-card__img"
                 src="${image}"
                 alt="${title} en ${district}, ${city}"
                 loading="lazy"
                 onerror="this.onerror=null;this.src='${fallback}';" />
            <div class="property-card__badges-top">
              <span class="property-card__tag ${isAccentTag ? 'property-card__tag--accent' : ''}">${tag}</span>
              ${p.verified ? `<span class="property-card__verified">${Icons.shieldCheck}<span>Verificada</span></span>` : ''}
            </div>
            <span class="property-card__op-badge">En ${Utils.operationLabel(p.operation)}</span>
          </div>

          <div class="property-card__body">
            <p class="property-card__location">${Icons.pin}<span>${district}, ${city}</span></p>
            <h3 class="property-card__title">${title}</h3>

            ${p.verified ? `
              <div class="property-card__trust-line">
                ${Icons.shieldCheck}
                <span>Verificada legal y estructuralmente</span>
              </div>
            ` : ''}

            <div class="property-card__prices">
              <span class="property-card__price-primary">${penFormatted}</span>
              <span class="property-card__price-secondary">${usdFormatted}</span>
            </div>

            <div class="property-card__meta" aria-label="Características del inmueble">
              ${bedSpec}
              <span class="property-card__meta-item">${Icons.bath}<span>${p.bathrooms} ${bathLabel}</span></span>
              <span class="property-card__meta-item">${Icons.area}<span>${p.area} m²</span></span>
            </div>

            <div class="property-card__actions">
              <button type="button" class="btn btn--outline btn--sm" data-open-property="${p.id}">
                Ver Detalles
              </button>
              <a href="${waUrl}"
                 class="btn btn--whatsapp btn--sm"
                 target="_blank"
                 rel="noopener noreferrer"
                 aria-label="Consultar por WhatsApp sobre ${title}">
                ${Icons.whatsapp}
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </article>
      `;
    },

    renderProperties(container, properties, { onReset } = {}) {
      if (!container) return;
      container.setAttribute('aria-busy', 'false');

      if (!properties || properties.length === 0) {
        container.innerHTML = `
          <div class="state-box">
            <span class="state-box__icon">${Icons.searchEmpty}</span>
            <h3>No encontramos propiedades con esos filtros</h3>
            <p>Prueba ampliando el presupuesto, cambiando el distrito o restableciendo los filtros para ver todo nuestro catálogo verificado en Lima.</p>
            ${onReset ? `<button type="button" class="btn btn--primary btn--sm" data-reset-filters>Restablecer Filtros</button>` : ''}
          </div>
        `;
        const resetBtn = container.querySelector('[data-reset-filters]');
        if (resetBtn && onReset) resetBtn.addEventListener('click', onReset);
        return;
      }

      container.innerHTML = properties.map((p, i) => UI.propertyCardTemplate(p, i)).join('');
    },

    renderError(container, onRetry) {
      if (!container) return;
      container.setAttribute('aria-busy', 'false');
      container.innerHTML = `
        <div class="state-box state-box--error" role="alert">
          <span class="state-box__icon">${Icons.alert}</span>
          <h3>No pudimos cargar las propiedades</h3>
          <p>Verifica tu conexión o ejecuta el sitio desde un servidor web (HTTP/GitHub Pages) para leer <code>db.json</code>.</p>
          <button type="button" class="btn btn--navy btn--sm" data-retry-fetch>Reintentar</button>
        </div>
      `;
      const retryBtn = container.querySelector('[data-retry-fetch]');
      if (retryBtn && onRetry) retryBtn.addEventListener('click', onRetry);
    },
  };

  /* =========================================================
     7. MODAL DE DETALLE DE PROPIEDAD
     ========================================================= */
  const PropertyModal = {
    el: null,
    dialog: null,
    content: null,
    lastFocused: null,

    init() {
      this.el = $('#propertyModal');
      if (!this.el) return;
      this.dialog = $('.modal__dialog', this.el);
      this.content = $('#modalContent', this.el);

      this.el.addEventListener('click', (e) => {
        if (e.target.closest('[data-modal-close]')) {
          this.close();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.el && !this.el.hidden) {
          this.close();
        }
      });
    },

    open(property, triggerEl = null) {
      if (!this.el || !this.content || !property) return;

      this.lastFocused = triggerEl || document.activeElement;
      const isRent = property.operation === 'alquilar';
      const suffix = isRent ? ' / mes' : '';
      const pen = `${Utils.formatPEN(property.pricePEN)}${suffix}`;
      const usd = `${Utils.formatUSD(property.priceUSD)}${suffix}`;
      const ref = Utils.formatRef(property.id);
      const waUrl = WhatsAppService.buildPropertyUrl(property);
      const fallback = CONFIG.fallbackImage(property.id);

      const title = Utils.escapeHtml(property.title);
      const district = Utils.escapeHtml(property.district);
      const city = Utils.escapeHtml(property.city);
      const type = Utils.escapeHtml(property.type);
      const tag = Utils.escapeHtml(property.tag);
      const image = Utils.escapeHtml(property.image);

      const bedsText = property.bedrooms > 0 ? `${property.bedrooms} dorm.` : 'Espacio libre';
      const bathsText = `${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}`;

      this.content.innerHTML = `
        <div class="modal__layout">
          <div class="modal__media">
            <img class="modal__img"
                 src="${image}"
                 alt="${title} en ${district}, ${city}"
                 onerror="this.onerror=null;this.src='${fallback}';" />
            <div class="property-card__badges-top">
              <span class="property-card__tag property-card__tag--accent">${tag}</span>
              ${property.verified ? `<span class="property-card__verified">${Icons.shieldCheck}<span>Verificada</span></span>` : ''}
            </div>
            <span class="property-card__op-badge">En ${Utils.operationLabel(property.operation)}</span>
          </div>

          <div class="modal__body">
            <div class="modal__meta-top">
              <span class="modal__ref">Ref. #${ref}</span>
              <span class="modal__location">${Icons.pin}<span>${district}, ${city}</span></span>
            </div>

            <h2 id="modalTitle" class="modal__title">${title}</h2>

            <div class="modal__price-box">
              <div>
                <span class="modal__price-pen">${pen}</span>
              </div>
              <span class="modal__price-usd">Aprox. ${usd}</span>
            </div>

            <div class="modal__specs">
              <div class="modal__spec">
                ${Icons.building}
                <div>
                  <span class="modal__spec-label">Tipo</span>
                  <span class="modal__spec-val">${type}</span>
                </div>
              </div>
              <div class="modal__spec">
                ${Icons.area}
                <div>
                  <span class="modal__spec-label">Área Total</span>
                  <span class="modal__spec-val">${property.area} m²</span>
                </div>
              </div>
              <div class="modal__spec">
                ${Icons.bed}
                <div>
                  <span class="modal__spec-label">Ambientes</span>
                  <span class="modal__spec-val">${bedsText}</span>
                </div>
              </div>
              <div class="modal__spec">
                ${Icons.bath}
                <div>
                  <span class="modal__spec-label">Baños</span>
                  <span class="modal__spec-val">${bathsText}</span>
                </div>
              </div>
            </div>

            <div class="modal__verification">
              <p class="modal__verification-title">
                ${Icons.shieldCheck}
                <span>Propiedad verificada legal y estructuralmente por Vivedepa</span>
              </p>
              <ul class="modal__verification-list">
                <li>${Icons.check}<span>Partida registral SUNARP validada</span></li>
                <li>${Icons.check}<span>Libre de cargas y gravámenes</span></li>
                <li>${Icons.check}<span>Inspección estructural por ingenieros</span></li>
                <li>${Icons.check}<span>Trato transparente sin costos ocultos</span></li>
              </ul>
            </div>

            <div class="modal__actions">
              <a href="${waUrl}"
                 class="btn btn--whatsapp btn--lg"
                 target="_blank"
                 rel="noopener noreferrer">
                ${Icons.whatsapp}
                <span>Consultar por WhatsApp</span>
              </a>
              <button type="button" class="btn btn--outline btn--lg" id="copyPropertyLinkBtn" data-copy-id="${property.id}">
                ${Icons.share}
                <span>Copiar Enlace</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const copyBtn = $('#copyPropertyLinkBtn', this.content);
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const shareUrl = new URL('./propiedades.html', window.location.href);
          shareUrl.searchParams.set('id', String(property.id));
          try {
            await navigator.clipboard.writeText(shareUrl.toString());
            Utils.showToast('Enlace de la propiedad copiado al portapapeles.', 'success');
          } catch {
            Utils.showToast(`Enlace listo: propiedades.html?id=${property.id}`, 'success');
          }
        });
      }

      this.el.hidden = false;
      document.body.classList.add('modal-open');
      this.dialog?.focus();
    },

    close() {
      if (!this.el || this.el.hidden) return;
      this.el.hidden = true;
      document.body.classList.remove('modal-open');

      // Limpia ?id= de la URL sin recargar
      const url = new URL(window.location.href);
      if (url.searchParams.has('id')) {
        url.searchParams.delete('id');
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }

      if (this.lastFocused && typeof this.lastFocused.focus === 'function') {
        this.lastFocused.focus();
      }
    },
  };

  /* =========================================================
     8. CONTROLADOR DE CATÁLOGO (propiedades.html)
     ========================================================= */
  const CatalogController = {
    properties: [],
    maxPrice: 2500000,
    state: {
      search: '',
      operation: '',
      district: '',
      type: '',
      maxPrice: 2500000,
      minBedrooms: 0,
      areaMin: null,
      areaMax: null,
      sort: 'recientes',
    },

    init(properties) {
      const grid = $('#allPropertiesGrid');
      if (!grid) return;

      this.properties = properties;
      this.computeMaxPrice();
      this.hydrateSelectOptions();
      this.applyQueryParams();
      this.bindEvents();
      this.syncControlsFromState();
      this.render();
    },

    computeMaxPrice() {
      const highest = this.properties.reduce((max, p) => Math.max(max, Number(p.pricePEN) || 0), 0);
      const rounded = Math.max(
        CONFIG.priceStep,
        Math.ceil(highest / CONFIG.priceStep) * CONFIG.priceStep
      );
      this.maxPrice = rounded;
      this.state.maxPrice = rounded;

      const slider = $('#priceRange');
      const maxLabel = $('#priceMaxLabel');
      if (slider) {
        slider.max = String(rounded);
        slider.value = String(rounded);
      }
      if (maxLabel) {
        maxLabel.textContent = Utils.formatPEN(rounded);
      }
    },

    hydrateSelectOptions() {
      const districtSelect = $('#filterDistrict');
      const typeSelect = $('#filterType');

      if (districtSelect) {
        const districts = [...new Set(this.properties.map((p) => p.district))].sort((a, b) =>
          a.localeCompare(b, 'es')
        );
        districtSelect.innerHTML =
          `<option value="">Todos los distritos</option>` +
          districts.map((d) => `<option value="${Utils.escapeHtml(d)}">${Utils.escapeHtml(d)}</option>`).join('');
      }

      if (typeSelect) {
        const types = [...new Set(this.properties.map((p) => p.type))].sort((a, b) =>
          a.localeCompare(b, 'es')
        );
        typeSelect.innerHTML =
          `<option value="">Todos los tipos</option>` +
          types.map((t) => `<option value="${Utils.escapeHtml(t)}">${Utils.escapeHtml(t)}</option>`).join('');
      }
    },

    applyQueryParams() {
      const params = new URLSearchParams(window.location.search);

      const q = params.get('q');
      if (q) this.state.search = q.trim();

      const op = Utils.normalize(params.get('operacion'));
      if (op === 'comprar' || op === 'alquilar') this.state.operation = op;

      const distritoParam = Utils.normalize(params.get('distrito'));
      if (distritoParam) {
        const matchedDistrict = this.properties.find(
          (p) => Utils.normalize(p.district) === distritoParam
        )?.district;
        this.state.district = matchedDistrict || params.get('distrito');
      }

      const tipoParam = Utils.normalize(params.get('tipo'));
      if (tipoParam) {
        const matchedType = this.properties.find(
          (p) => Utils.normalize(p.type) === tipoParam
        )?.type;
        this.state.type = matchedType || params.get('tipo');
      }

      const precioParam = Number(params.get('precio'));
      if (Number.isFinite(precioParam) && precioParam > 0) {
        this.state.maxPrice = Math.min(precioParam, this.maxPrice);
      }
    },

    bindEvents() {
      const searchInput = $('#filterSearch');
      const districtSelect = $('#filterDistrict');
      const typeSelect = $('#filterType');
      const priceSlider = $('#priceRange');
      const areaMinInput = $('#areaMin');
      const areaMaxInput = $('#areaMax');
      const sortSelect = $('#sortSelect');
      const clearBtn = $('#clearFiltersBtn');
      const mobileClearBtn = $('#mobileClearBtn');
      const toggleFiltersBtn = $('#toggleFiltersBtn');
      const sidebar = $('#filtersSidebar');

      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          this.state.search = e.target.value.trim();
          this.render();
        });
      }

      $$('[data-filter-op]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.operation = btn.dataset.filterOp || '';
          this.syncControlsFromState();
          this.render();
        });
      });

      $$('[data-filter-beds]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.minBedrooms = Number(btn.dataset.filterBeds) || 0;
          this.syncControlsFromState();
          this.render();
        });
      });

      if (districtSelect) {
        districtSelect.addEventListener('change', (e) => {
          this.state.district = e.target.value;
          this.render();
        });
      }

      if (typeSelect) {
        typeSelect.addEventListener('change', (e) => {
          this.state.type = e.target.value;
          this.render();
        });
      }

      if (priceSlider) {
        priceSlider.addEventListener('input', (e) => {
          this.state.maxPrice = Number(e.target.value);
          this.updatePriceBadge();
          this.render();
        });
      }

      if (areaMinInput) {
        areaMinInput.addEventListener('input', (e) => {
          const val = parseInt(e.target.value, 10);
          this.state.areaMin = Number.isFinite(val) && val > 0 ? val : null;
          this.render();
        });
      }

      if (areaMaxInput) {
        areaMaxInput.addEventListener('input', (e) => {
          const val = parseInt(e.target.value, 10);
          this.state.areaMax = Number.isFinite(val) && val > 0 ? val : null;
          this.render();
        });
      }

      if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
          this.state.sort = e.target.value;
          this.render();
        });
      }

      const handleReset = () => this.resetFilters();
      clearBtn?.addEventListener('click', handleReset);
      mobileClearBtn?.addEventListener('click', handleReset);

      if (toggleFiltersBtn && sidebar) {
        toggleFiltersBtn.addEventListener('click', () => {
          const isCollapsed = sidebar.classList.toggle('filters-sidebar--collapsed');
          toggleFiltersBtn.setAttribute('aria-expanded', String(!isCollapsed));
        });
      }
    },

    updatePriceBadge() {
      const badge = $('#priceValue');
      if (!badge) return;
      badge.textContent =
        this.state.maxPrice >= this.maxPrice
          ? 'Sin límite'
          : `Hasta ${Utils.formatPEN(this.state.maxPrice)}`;
    },

    syncControlsFromState() {
      const searchInput = $('#filterSearch');
      const districtSelect = $('#filterDistrict');
      const typeSelect = $('#filterType');
      const priceSlider = $('#priceRange');
      const areaMinInput = $('#areaMin');
      const areaMaxInput = $('#areaMax');
      const sortSelect = $('#sortSelect');

      if (searchInput) searchInput.value = this.state.search;
      if (districtSelect) districtSelect.value = this.state.district;
      if (typeSelect) typeSelect.value = this.state.type;
      if (priceSlider) priceSlider.value = String(this.state.maxPrice);
      if (areaMinInput) areaMinInput.value = this.state.areaMin ?? '';
      if (areaMaxInput) areaMaxInput.value = this.state.areaMax ?? '';
      if (sortSelect) sortSelect.value = this.state.sort;

      $$('[data-filter-op]').forEach((btn) => {
        const active = (btn.dataset.filterOp || '') === this.state.operation;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      $$('[data-filter-beds]').forEach((btn) => {
        const active = Number(btn.dataset.filterBeds) === this.state.minBedrooms;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      this.updatePriceBadge();
    },

    resetFilters() {
      this.state = {
        search: '',
        operation: '',
        district: '',
        type: '',
        maxPrice: this.maxPrice,
        minBedrooms: 0,
        areaMin: null,
        areaMax: null,
        sort: 'recientes',
      };
      this.syncControlsFromState();
      this.render();
      window.history.replaceState({}, '', window.location.pathname);
    },

    getFiltered() {
      const q = Utils.normalize(this.state.search);

      const list = this.properties.filter((p) => {
        if (q) {
          const haystack = Utils.normalize(`${p.title} ${p.district} ${p.type} ${p.tag}`);
          if (!haystack.includes(q)) return false;
        }
        if (this.state.operation && p.operation !== this.state.operation) return false;
        if (this.state.district && Utils.normalize(p.district) !== Utils.normalize(this.state.district)) return false;
        if (this.state.type && Utils.normalize(p.type) !== Utils.normalize(this.state.type)) return false;
        if (Number(p.pricePEN) > this.state.maxPrice) return false;
        if (this.state.minBedrooms > 0 && Number(p.bedrooms) < this.state.minBedrooms) return false;
        if (this.state.areaMin !== null && Number(p.area) < this.state.areaMin) return false;
        if (this.state.areaMax !== null && Number(p.area) > this.state.areaMax) return false;
        return true;
      });

      switch (this.state.sort) {
        case 'asc':
          return list.sort((a, b) => a.pricePEN - b.pricePEN);
        case 'desc':
          return list.sort((a, b) => b.pricePEN - a.pricePEN);
        case 'area-desc':
          return list.sort((a, b) => b.area - a.area);
        default:
          return list.sort((a, b) => b.id - a.id);
      }
    },

    renderActiveChips() {
      const container = $('#activeFilters');
      if (!container) return;

      const chips = [];
      if (this.state.search) {
        chips.push({ label: `Búsqueda: "${this.state.search}"`, clear: () => { this.state.search = ''; } });
      }
      if (this.state.operation) {
        chips.push({ label: `Operación: ${Utils.operationLabel(this.state.operation)}`, clear: () => { this.state.operation = ''; } });
      }
      if (this.state.district) {
        chips.push({ label: `Distrito: ${this.state.district}`, clear: () => { this.state.district = ''; } });
      }
      if (this.state.type) {
        chips.push({ label: `Tipo: ${this.state.type}`, clear: () => { this.state.type = ''; } });
      }
      if (this.state.maxPrice < this.maxPrice) {
        chips.push({ label: `Hasta ${Utils.formatPEN(this.state.maxPrice)}`, clear: () => { this.state.maxPrice = this.maxPrice; } });
      }
      if (this.state.minBedrooms > 0) {
        chips.push({ label: `${this.state.minBedrooms}+ dormitorios`, clear: () => { this.state.minBedrooms = 0; } });
      }
      if (this.state.areaMin !== null) {
        chips.push({ label: `Desde ${this.state.areaMin} m²`, clear: () => { this.state.areaMin = null; } });
      }
      if (this.state.areaMax !== null) {
        chips.push({ label: `Hasta ${this.state.areaMax} m²`, clear: () => { this.state.areaMax = null; } });
      }

      container.innerHTML = chips
        .map((c, idx) => `
          <span class="filter-chip">
            <span>${Utils.escapeHtml(c.label)}</span>
            <button type="button" data-remove-chip="${idx}" aria-label="Quitar filtro ${Utils.escapeHtml(c.label)}">&times;</button>
          </span>
        `)
        .join('');

      $$('[data-remove-chip]', container).forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.removeChip);
          chips[idx]?.clear();
          this.syncControlsFromState();
          this.render();
        });
      });
    },

    render() {
      const grid = $('#allPropertiesGrid');
      const countEl = $('#resultsCount');
      const filtered = this.getFiltered();

      if (countEl) {
        countEl.textContent =
          filtered.length === 1
            ? '1 propiedad verificada disponible'
            : `${filtered.length} propiedades verificadas disponibles`;
      }

      this.renderActiveChips();
      UI.renderProperties(grid, filtered, { onReset: () => this.resetFilters() });
    },
  };

  /* =========================================================
     9. CONTROLADOR GENERAL DEL SITIO
     ========================================================= */
  const SiteController = {
    properties: [],

    init() {
      this.initHeader();
      this.initHeroSearch();
      this.initNewsletter();
      this.initScrollAnimations();
      PropertyModal.init();
      this.bindPropertyTriggers();
      this.loadCatalog();
    },

    initHeader() {
      const header = $('#header');
      const navToggle = $('#navToggle');
      const navMobile = $('#navMobile');

      if (header) {
        const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      if (navToggle && navMobile) {
        const setOpen = (open) => {
          navToggle.setAttribute('aria-expanded', String(open));
          navMobile.hidden = !open;
        };

        navToggle.addEventListener('click', () => {
          const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
          setOpen(!currentlyOpen);
        });

        $$('.nav__mobile-link', navMobile).forEach((link) => {
          link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            navToggle.focus();
          }
        });
      }
    },

    initHeroSearch() {
      const form = $('#searchForm');
      if (!form) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        const distrito = $('#distrito')?.value;
        const tipo = $('#tipo')?.value;
        const operacion = $('#operacion')?.value;
        const precio = $('#precio')?.value;

        if (distrito) params.set('distrito', distrito);
        if (tipo) params.set('tipo', tipo);
        if (operacion) params.set('operacion', operacion);
        if (precio) params.set('precio', precio);

        const qs = params.toString();
        window.location.href = `./propiedades.html${qs ? `?${qs}` : ''}`;
      });
    },

    initNewsletter() {
      const form = $('#newsletterForm');
      const emailInput = $('#newsletterEmail');
      const errorEl = $('#newsletterError');
      if (!form || !emailInput || !errorEl) return;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = emailInput.value.trim();
        const errorMsg = !val
          ? 'Por favor, ingresa tu correo electrónico.'
          : !emailRegex.test(val)
          ? 'Ingresa un correo electrónico válido (ej. nombre@correo.com).'
          : '';

        if (errorMsg) {
          emailInput.classList.add('newsletter__input--error');
          errorEl.textContent = errorMsg;
          emailInput.focus();
          return;
        }

        emailInput.classList.remove('newsletter__input--error');
        errorEl.textContent = '';
        form.reset();
        Utils.showToast('¡Listo! Recibirás alertas de nuevas propiedades verificadas.', 'success');
      });
    },

    initScrollAnimations() {
      const targets = $$('[data-animate]');
      if (!targets.length) return;

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        targets.forEach((el) => observer.observe(el));
      } else {
        targets.forEach((el) => el.classList.add('is-visible'));
      }
    },

    bindPropertyTriggers() {
      const handleOpen = (target) => {
        const trigger = target.closest('[data-open-property]');
        if (!trigger) return;
        const id = Number(trigger.dataset.openProperty);
        const prop = this.properties.find((p) => Number(p.id) === id);
        if (prop) PropertyModal.open(prop, trigger);
      };

      document.addEventListener('click', (e) => handleOpen(e.target));
      document.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-open-property]')) {
          if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
            e.preventDefault();
            handleOpen(e.target);
          }
        }
      });
    },

    async loadCatalog() {
      const homeGrid = $('#propertiesGrid');
      const catalogGrid = $('#allPropertiesGrid');
      const activeGrid = homeGrid || catalogGrid;
      if (!activeGrid) return;

      UI.renderSkeletons(activeGrid, homeGrid ? 3 : 6);

      try {
        this.properties = await DataService.fetchProperties();

        if (homeGrid) {
          const featured = [...this.properties]
            .sort((a, b) => b.id - a.id)
            .slice(0, CONFIG.featuredLimit);
          UI.renderProperties(homeGrid, featured);
        }

        if (catalogGrid) {
          CatalogController.init(this.properties);
        }

        // Deep-link directo a una propiedad (?id=X)
        const idParam = Number(new URLSearchParams(window.location.search).get('id'));
        if (Number.isFinite(idParam) && idParam > 0) {
          const match = this.properties.find((p) => Number(p.id) === idParam);
          if (match) PropertyModal.open(match);
        }
      } catch (err) {
        console.error('[Vivedepa] Error cargando db.json:', err);
        const countEl = $('#resultsCount');
        if (countEl) countEl.textContent = 'No se pudo cargar el catálogo';
        UI.renderError(activeGrid, () => this.loadCatalog());
      }
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SiteController.init());
  } else {
    SiteController.init();
  }
})();
