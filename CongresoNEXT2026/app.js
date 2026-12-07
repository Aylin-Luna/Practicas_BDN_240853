(() => {
  const { programDays, activities, gallery } = window.portfolioData;
  const programEvidence = programDays.flatMap(day => day.items.filter(item => item.evidence).map(item => ({ activity: item.title, file: item.evidence, alt: `Evidencia de ${item.type.toLowerCase()}: ${item.title}`, caption: `${day.day} · evidencia asociada a su ponente` })));
  const galleryItems = [...gallery, ...programEvidence].filter((item, index, all) => all.findIndex(other => other.file === item.file) === index);
  const dayTimeline = document.querySelector('#dayTimeline');
  const galleryGrid = document.querySelector('#galleryGrid');
  const tabs = document.querySelector('#galleryTabs');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = type => type === 'Taller'
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 6 8 12l4 4 6-6-4-4Z"/><path d="m5 15-2 2 4 4 2-2M15 5l2-2 4 4-2 2M5 5l2 2m10 10 2 2"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4m-5-9 3-3 3 3 4-5"/></svg>';

  const stateFor = (day, item) => {
    if (item.notHeld) return { label: 'NO SE REALIZÓ', attended: false, className: 'not-held' };
    if (item.deliveryPending) return { label: 'IMPARTICIÓN PENDIENTE', attended: false, className: 'scheduled' };
    if (day.day === 'Martes') return { label: 'NO ASISTÍ', attended: false, className: 'absent' };
    if (item.attended || item.type === 'Conferencia' || item.personalId === 'taller-bug') return { label: 'ASISTÍ', attended: true, className: 'attended' };
    return { label: 'SOLO PROGRAMA', attended: false, className: 'scheduled' };
  };
  const countFor = type => programDays.flatMap(day => day.items).filter(item => type === 'all' || item.type === type).length;
  document.querySelectorAll('.filter').forEach(button => {
    button.querySelector('b').textContent = countFor(button.dataset.filter);
    button.addEventListener('click', () => {
      document.querySelector('.filter.active')?.classList.remove('active');
      button.classList.add('active'); renderProgram(button.dataset.filter);
    });
  });

  function reflectionMarkup(item, personal) {
    const missingTopic = !item.topic || item.topic.startsWith('Información pendiente');
    const conclusion = personal?.conclusion || item.conclusion || (missingTopic
      ? 'Información pendiente de personalizar. Añadiré aquí la idea principal que recuerdo de esta conferencia y cómo se relaciona con mi formación.'
      : `La conferencia abordó ${item.topic}. Esta temática me interesó por su relación con los cambios y retos actuales de la tecnología. Añadiré aquí la idea específica que anoté o recuerdo de la exposición para que esta reflexión represente mi experiencia.`);
    const interests = personal?.interests || item.interests || (missingTopic
      ? ['Concepto principal: pendiente de confirmar con mis apuntes.', 'Idea que más me llamó la atención: pendiente de personalizar.', 'Ejemplo o herramienta que recuerdo: pendiente de personalizar.']
      : [`Tema central: ${item.topic}.`, 'Idea que más me llamó la atención: pendiente de personalizar.', 'Ejemplo o herramienta que recuerdo: pendiente de personalizar.']);
    const challenge = personal?.challenge || item.challenge || (missingTopic
      ? 'Mi reto personal queda pendiente de personalizar con el tema y el aprendizaje que recuerdo de esta conferencia.'
      : `Quiero profundizar en ${item.topic}. Como siguiente paso, consultaré un recurso introductorio y resumiré una aplicación relacionada con mi carrera. Mi meta es incorporar una idea de la conferencia en un ejercicio o proyecto académico.`);
    const points = interests.map(point => `<li>${escapeHTML(point)}</li>`).join('');
    return `<details class="activity-details"><summary>Consultar mi reflexión editable</summary><div class="reflection-grid">
      <div class="reflection-block"><h4>MIS CONCLUSIONES</h4><p>${escapeHTML(conclusion)}</p></div>
      <div class="reflection-block"><h4>PUNTOS DE INTERÉS</h4><ul>${points}</ul></div>
      <div class="reflection-block challenge-block"><h4>MI RETO PERSONAL</h4><p>${escapeHTML(challenge)}</p></div>
      <p class="reflection-note">${personal ? 'Texto base editable. Añade detalles que recuerdes de tu participación.' : 'Reflexión base según el tema del programa. Personalízala con tus apuntes y recuerdos de la conferencia.'}</p>
    </div></details>`;
  }

  function programItem(day, item) {
    const state = stateFor(day, item);
    const personal = item.personalId ? activities.find(activity => activity.id === item.personalId) : null;
    const image = item.evidence || personal?.image;
    const alt = personal?.imageAlt || item.title;
    const caption = personal?.imageCaption || `Evidencia proporcionada para: ${item.title}`;
    const speaker = item.speaker || 'Información pendiente de confirmar';
    const speakerLabel = item.deliveryPending ? 'Referencia del programa' : item.notHeld ? 'Ponente anunciado' : 'Ponente';
    return `<article class="program-item ${state.attended ? 'was-attended' : ''} ${item.notHeld ? 'was-not-held' : ''}" data-type="${escapeHTML(item.type)}">
      <div class="program-item-top"><span class="program-time">${escapeHTML(item.start)}</span><span class="type-chip">${icon(item.type)}${escapeHTML(item.type)}</span><span class="attendance ${state.className}">${state.label}</span></div>
      <h3>${escapeHTML(item.title)}</h3><p class="program-speaker">${speakerLabel}: <b>${escapeHTML(speaker)}</b></p>
      ${item.notHeld ? `<p class="program-note">${escapeHTML(item.topic)} No se redacta reflexión porque no presencié esta exposición.</p>` : ''}
      ${item.deliveryPending ? `<p class="program-note">La persona anunciada no asistió. La impartición queda pendiente de confirmar y no se le atribuye la conferencia.</p>` : ''}
      ${state.attended && !item.notHeld ? `<p class="activity-desc">${escapeHTML(item.topic)}</p>${image ? `<img class="activity-photo" src="${escapeHTML(image)}" alt="${escapeHTML(alt)}" data-lightbox="${escapeHTML(image)}" data-caption="${escapeHTML(caption)}" /><p class="activity-photo-caption">${escapeHTML(caption)}</p>` : ''}${reflectionMarkup(item, personal)}` : ''}
    </article>`;
  }

  function renderProgram(filter = 'all') {
    dayTimeline.innerHTML = programDays.map(day => {
      const dayItems = day.items.filter(item => filter === 'all' || item.type === filter);
      if (!dayItems.length && !day.note) return '';
      const summary = day.note ? 'NO ME TOCABA IR' : day.day === 'Jueves' ? 'ASISTÍ A LA CONFERENCIA Y AL TALLER' : day.day === 'Viernes' ? 'ASISTÍ A LAS CONFERENCIAS Y A LA DEMOSTRACIÓN' : 'ASISTÍ A LAS CONFERENCIAS IMPARTIDAS';
      return `<section class="program-day"><header class="program-day-head"><div class="day-marker">${day.day.slice(0,2).toUpperCase()}</div><div><span class="section-kicker">${escapeHTML(day.date)}</span><h3>${escapeHTML(day.day)}</h3></div><span class="day-summary ${day.note ? 'day-absent' : ''}">${summary}</span></header>${day.note ? `<p class="program-note day-note">${escapeHTML(day.note)}</p>` : ''}<div class="program-day-items">${dayItems.map(item => programItem(day,item)).join('')}</div></section>`;
    }).join('');
    dayTimeline.querySelectorAll('[data-lightbox]').forEach(img => img.addEventListener('click', () => showLightbox(img.dataset.lightbox, img.dataset.caption, img.alt)));
  }
  renderProgram();

  const categories = ['Todas', ...new Set(galleryItems.map(item => item.activity))];
  tabs.innerHTML = categories.map((name, i) => `<button class="gallery-tab${i === 0 ? ' active' : ''}" data-category="${i ? escapeHTML(name) : 'all'}">${escapeHTML(name)}</button>`).join('');
  function renderGallery(category = 'all') {
    const items = galleryItems.filter(item => category === 'all' || item.activity === category);
    galleryGrid.innerHTML = items.map(item => `<article class="gallery-item" tabindex="0" role="button" aria-label="Ampliar: ${escapeHTML(item.alt)}" data-image="${escapeHTML(item.file)}" data-caption="${escapeHTML(item.caption)}"><img src="${escapeHTML(item.file)}" alt="${escapeHTML(item.alt)}"><div class="gallery-caption"><span>${escapeHTML(item.activity)}</span><span>${escapeHTML(item.caption)}</span></div></article>`).join('');
    galleryGrid.querySelectorAll('.gallery-item').forEach(el => {
      const open = () => showLightbox(el.dataset.image, el.dataset.caption, el.querySelector('img').alt);
      el.addEventListener('click', open); el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    });
  }
  renderGallery();
  tabs.addEventListener('click', event => {
    const button = event.target.closest('.gallery-tab'); if (!button) return;
    tabs.querySelector('.active')?.classList.remove('active'); button.classList.add('active'); renderGallery(button.dataset.category);
  });

  const dialog = document.querySelector('#lightbox');
  function showLightbox(src, caption, alt) {
    document.querySelector('#lightboxImage').src = src;
    document.querySelector('#lightboxImage').alt = alt;
    document.querySelector('#lightboxCaption').textContent = caption;
    dialog.showModal();
  }
  document.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const nav = document.querySelector('#nav');
  const menuToggle = document.querySelector('#menuToggle');
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menuToggle.setAttribute('aria-expanded', String(open)); menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); }));

  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));
  let openDetails = [];
  window.addEventListener('beforeprint', () => {
    openDetails = [...document.querySelectorAll('.activity-details:not([open])')]; openDetails.forEach(detail => detail.open = true);
  });
  window.addEventListener('afterprint', () => openDetails.forEach(detail => detail.open = false));

  const progress = document.querySelector('#progress');
  const updateProgress = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${range > 0 ? (window.scrollY / range) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, {passive:true}); updateProgress();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), {threshold:.08});
    document.querySelectorAll('.intro,.section-head,.program-day,.program-item,.not-attended,.gallery-item,.incident-card,.closing-layout').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  }
})();
