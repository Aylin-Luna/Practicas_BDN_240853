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
  const reflectionsByTitle = {
    'De las palabras a la Inteligencia Artificial: PLN en Español': ['Entendí que el lenguaje que usamos todos los días también puede analizarse con herramientas de inteligencia artificial. Me pareció interesante pensar en los retos de trabajar con el español, porque no siempre expresamos una misma idea de la misma forma. Esta ponencia me hizo ver que detrás de una respuesta automática hay procesos que vale la pena comprender.', ['El procesamiento del lenguaje natural aplicado al español.', 'La forma en que una computadora puede trabajar con palabras y significados.', 'La importancia de considerar cómo nos comunicamos realmente.'], 'Quiero aprender los conceptos básicos del procesamiento del lenguaje natural y probar un ejemplo sencillo con textos en español. Antes de usar una herramienta, intentaré entender qué datos recibe y qué resultado produce.'],
    'Innovación digital con Inteligencia Artificial responsable e inclusiva: sesgos algorítmicos, transparencia y representación equitativa': ['Me quedo con que innovar también implica revisar a quién puede beneficiar o perjudicar una tecnología. Un sistema de IA puede parecer neutral, pero sus resultados dependen de los datos y decisiones que se tomaron al crearlo. Para mí, la transparencia y la inclusión deben considerarse desde el inicio de cualquier proyecto.', ['Los sesgos que pueden aparecer en los algoritmos.', 'La necesidad de explicar cómo se toman decisiones automatizadas.', 'La representación de distintas personas en los datos y resultados.'], 'Al desarrollar un proyecto, revisaré quiénes podrían usarlo y qué casos podrían quedar fuera. También procuraré explicar sus límites y no dar por hecho que una respuesta automática es correcta para todas las personas.'],
    'No se acabó el futuro: cómo trabajar con IA, LLMs y agentes sin quedarte atrás': ['Esta ponencia me hizo pensar que la inteligencia artificial está cambiando la manera de trabajar, pero que eso no significa dejar de aprender lo fundamental. Los modelos y agentes pueden ayudar, aunque es importante saber darles instrucciones y revisar lo que generan. Me interesa mantenerme actualizado sin depender completamente de estas herramientas.', ['Las diferencias entre usar IA como apoyo y delegarle todo el trabajo.', 'La importancia de aprender a trabajar con modelos de lenguaje y agentes.', 'La rapidez con la que cambian estas herramientas.'], 'Voy a probar una herramienta de IA en una actividad académica y comparar su resultado con mi propio trabajo. Revisaré errores y fuentes, y anotaré en qué tareas sí me ayuda y en cuáles necesito hacer el proceso por mi cuenta.'],
    'Hackeando Mentes: La ingeniería social y su impacto en México': ['El título me hizo reflexionar sobre que la seguridad no depende únicamente de programas o contraseñas; también influye la forma en que las personas reciben y confían en la información. Como usuario y futuro profesional, debo estar atento a los engaños que buscan provocar una reacción rápida.', ['La manipulación de la confianza como riesgo de seguridad.', 'El impacto que puede tener la ingeniería social en la vida cotidiana.', 'La importancia de detenerme y verificar antes de compartir datos.'], 'Me propongo revisar con más cuidado mensajes, enlaces y solicitudes de información. En mis proyectos también pensaré cómo orientar a los usuarios para que reconozcan riesgos sin hacer más complicado el uso del sistema.'],
    'Ask Me Anything: Pregunta lo que quieras a un Ex-Googler y emprendedor en IA Responsable': ['Me pareció valioso escuchar una perspectiva vinculada con la experiencia profesional y el emprendimiento en inteligencia artificial. La idea de que la IA debe desarrollarse con responsabilidad me recuerda que el éxito de una tecnología no se mide solo por lo novedosa que sea, sino también por el efecto que tiene en las personas.', ['La experiencia de llevar ideas tecnológicas al ámbito profesional.', 'Los retos de emprender en inteligencia artificial.', 'La responsabilidad que acompaña al desarrollo de nuevas tecnologías.'], 'Quiero prepararme mejor para aprovechar espacios de preguntas con especialistas. Investigaré sobre un área tecnológica que me interese y formularé preguntas concretas sobre sus aplicaciones, dificultades y responsabilidades.'],
    'IA en entornos de desarrollo reales': ['Me llamó la atención la aplicación de la inteligencia artificial dentro del desarrollo de software. Me quedo con que puede servir como apoyo en tareas concretas, pero el criterio de quien programa sigue siendo necesario para revisar el código y decidir si la solución realmente funciona.', ['El uso de IA dentro de un proceso real de desarrollo.', 'La revisión humana de las sugerencias que genera una herramienta.', 'La relación entre productividad y calidad del software.'], 'En mi siguiente práctica de programación usaré una herramienta de IA solo como apoyo y revisaré cada sugerencia antes de integrarla. Compararé el resultado con una solución propia para identificar qué aprendí y qué debo corregir.'],
    'Multimodal Architecture for Mobile Robot Navigation Combining Natural Language Commands and Learning from Demonstration': ['Me pareció interesante la posibilidad de combinar instrucciones en lenguaje natural con el aprendizaje a partir de demostraciones para orientar un robot móvil. El tema muestra cómo distintas áreas de la computación pueden colaborar para resolver una tarea del mundo físico.', ['La combinación de lenguaje natural y navegación robótica.', 'El aprendizaje de una tarea mediante demostraciones.', 'La integración de diferentes componentes para que un robot actúe.'], 'Quiero investigar cómo un robot interpreta instrucciones sencillas y qué información necesita para desplazarse. Como primer paso, buscaré un ejemplo introductorio y resumiré qué partes intervienen en el proceso.'],
    'Análisis de datos para la toma de decisiones estratégicas': ['La ponencia me recordó que reunir datos no es suficiente: también hay que analizarlos y darles sentido para tomar decisiones. Me parece una habilidad útil en tecnología porque ayuda a justificar una propuesta con información y no solamente con suposiciones.', ['La transformación de datos en información útil.', 'El papel del análisis para elegir entre distintas opciones.', 'La importancia de interpretar los resultados con contexto.'], 'En un próximo proyecto, definiré qué información necesito antes de recolectarla. Después organizaré los datos y explicaré qué decisión respaldan, cuidando no sacar conclusiones que la información no permita.'],
    'Análisis de la marcha humana basado en inteligencia artificial y ambientes virtuales': ['Me resultó interesante ver cómo la inteligencia artificial puede relacionarse con el análisis del movimiento humano y los ambientes virtuales. Este tema muestra una aplicación tecnológica conectada con necesidades reales y me hizo pensar en la importancia de analizar cuidadosamente los datos de las personas.', ['El análisis de patrones de movimiento con IA.', 'La relación entre ambientes virtuales y evaluación humana.', 'El cuidado que requiere trabajar con información relacionada con la salud.'], 'Investigaré qué tipo de datos se pueden utilizar para analizar la marcha y cómo se interpretan. También tendré presente que una herramienta tecnológica puede apoyar el análisis, pero debe usarse con responsabilidad.'],
    'Estado actual de la Inteligencia Artificial': ['La ponencia me ayudó a pensar en lo rápido que avanza la inteligencia artificial y en la necesidad de distinguir entre sus posibilidades y sus límites. Como estudiante, no quiero quedarme únicamente con las novedades; también necesito comprender los principios y usar estas herramientas con criterio.', ['Los cambios recientes en el campo de la inteligencia artificial.', 'Las oportunidades y límites de las herramientas actuales.', 'La importancia de seguir aprendiendo conforme evoluciona la tecnología.'], 'Elegiré un tema de IA que todavía no comprendo bien y estudiaré sus conceptos básicos con una fuente confiable. Después haré un pequeño ejercicio para comprobar qué entendí y qué dudas me quedan.'],
    'Conectar, proteger y evolucionar: seguridad informática en la era de la inteligencia artificial': ['Me quedo con que la seguridad informática tiene que adaptarse conforme aparecen nuevas herramientas y formas de conectarnos. La inteligencia artificial puede abrir oportunidades, pero también hace necesario cuidar los datos y revisar los riesgos de los sistemas que usamos.', ['La relación entre inteligencia artificial y seguridad informática.', 'La protección de la información en sistemas conectados.', 'La necesidad de actualizarse ante amenazas cambiantes.'], 'Revisaré las medidas básicas de seguridad en mis cuentas y dispositivos, y aplicaré buenas prácticas también en mis proyectos: proteger accesos, cuidar datos y considerar posibles riesgos desde el diseño.'],
    'Machine Learning: aplicaciones en la salud': ['Me interesó conocer la relación entre el aprendizaje automático y el área de la salud. Es un ejemplo de cómo los modelos pueden apoyar el análisis de información importante, pero también deja claro que sus resultados requieren cuidado y una interpretación responsable.', ['Las aplicaciones del aprendizaje automático en salud.', 'La posibilidad de encontrar patrones en información médica.', 'La responsabilidad de usar resultados que pueden influir en decisiones sobre personas.'], 'Quiero entender mejor cómo se evalúa un modelo de aprendizaje automático antes de confiar en sus resultados. Buscaré un ejemplo introductorio de salud y me fijaré en qué datos utiliza y cuáles son sus limitaciones.'],
    'La transición hacia el diagnóstico médico aumentado por IA': ['El concepto de un diagnóstico médico aumentado por IA me hizo pensar en la tecnología como apoyo para los profesionales, no como una respuesta que deba aceptarse sin revisión. En un tema tan delicado, la calidad de los datos, la explicación de resultados y el criterio humano son fundamentales.', ['La IA como apoyo al diagnóstico médico.', 'La colaboración entre herramientas tecnológicas y profesionales de salud.', 'La importancia de considerar errores y límites antes de usar un sistema.'], 'Investigaré un ejemplo de diagnóstico asistido por IA y resumiré qué aporta y qué aspectos deben seguir bajo revisión profesional. Quiero aprender a evaluar estas aplicaciones sin asumir que la tecnología siempre acierta.'],
    'El frenon': ['El título de la ponencia me hizo pensar en los momentos que obligan a detenerse, revisar el camino y decidir cómo continuar. Me llevo la idea de que una pausa o un obstáculo también puede servir para aprender y replantear lo que quiero lograr.', ['La idea de detenerse y revisar el rumbo.', 'La manera de responder ante un obstáculo o cambio inesperado.', 'La importancia de mantener la constancia para seguir avanzando.'], 'Cuando un proyecto se complique, intentaré no abandonarlo de inmediato. Identificaré qué está fallando, pediré orientación si la necesito y dividiré el problema en pasos que pueda resolver.'],
    '¿IA-tu sabes?': ['El título me hizo reflexionar sobre cuánto sabemos realmente de la inteligencia artificial que usamos. A veces utilizamos herramientas sin comprender cómo funcionan o qué límites tienen, así que me parece importante mantener la curiosidad y hacer preguntas antes de confiar en sus respuestas.', ['La necesidad de comprender mejor las herramientas de IA que utilizamos.', 'Las preguntas sobre cómo se generan y verifican sus resultados.', 'La diferencia entre usar una tecnología y entenderla.'], 'Cada vez que utilice una herramienta de IA para una tarea, revisaré cómo llegué al resultado y comprobaré la información importante. También anotaré una duda para investigarla en lugar de quedarme solo con la respuesta.'],
    'Copilotos en el Aula: Código, Algoritmos y el Futuro de la Educación con IA': ['Me pareció relevante pensar en cómo los copilotos de IA pueden cambiar la forma de aprender programación. Pueden orientar o sugerir código, pero para aprender de verdad necesito entender los algoritmos, revisar las respuestas y ser capaz de explicar lo que entrego.', ['El uso de copilotos de IA como apoyo para aprender código.', 'La importancia de comprender los algoritmos detrás de una solución.', 'El equilibrio entre recibir ayuda y desarrollar autonomía.'], 'En una actividad de programación, intentaré resolver primero una parte por mi cuenta y luego usar un copiloto para comparar alternativas. Me aseguraré de poder explicar cada línea que decida conservar.'],
    '¿De qué escuela vienes?': ['El título me hizo pensar en cómo nuestra formación y experiencias influyen en la manera de resolver problemas. También me recuerda que no todos llegamos al mismo punto por el mismo camino y que puedo aprender de las perspectivas de otras personas.', ['La influencia de la formación en nuestra manera de trabajar.', 'Las experiencias distintas que cada persona aporta.', 'La importancia de mantener disposición para aprender de otros.'], 'Quiero reconocer qué conocimientos ya puedo aportar y en cuáles necesito mejorar. En los trabajos en equipo, escucharé cómo mis compañeros aprendieron a resolver un problema y compartiré también mi propia forma de hacerlo.'],
    'Del Código al Dato: Construyendo la Tecnología del Futuro': ['El título conecta dos partes que a veces veo por separado: escribir código y aprovechar los datos que genera o utiliza una solución. Me hizo pensar que construir tecnología implica considerar desde el inicio qué información se necesita y cómo se convertirá en algo útil.', ['La conexión entre programación y análisis de datos.', 'El papel de los datos en la creación de nuevas soluciones tecnológicas.', 'La necesidad de diseñar pensando en el uso que tendrá la información.'], 'En mi próximo proyecto identificaré qué datos necesita la aplicación y para qué se usarán. Procuraré organizarlos desde el principio y pensar en cómo mostrar información que ayude a tomar decisiones.'],
    'Más Allá del Producto: Personas, Procesos e Innovación': ['Me quedo con que un producto tecnológico no funciona aislado: detrás hay personas, procesos y decisiones que también influyen en su resultado. Para innovar, considero importante entender a quienes lo usarán y cómo encaja en su contexto.', ['La relación entre personas, procesos y productos.', 'La innovación como algo que también depende de la organización del trabajo.', 'La necesidad de considerar a los usuarios durante el desarrollo.'], 'Antes de proponer una mejora para un proyecto, intentaré conocer a las personas que lo usarán y el proceso que quieren resolver. Así podré explicar por qué mi propuesta sería útil en la práctica.'],
    'Ecosistemas Digitales': ['La idea de ecosistemas digitales me hizo pensar en cómo se conectan distintas plataformas, servicios y personas. Una herramienta no siempre funciona por sí sola; también importa cómo comparte información y se integra con otros elementos.', ['La conexión entre servicios y plataformas digitales.', 'La experiencia de las personas al pasar de una herramienta a otra.', 'La importancia de pensar en compatibilidad e intercambio de información.'], 'En un proyecto escolar, identificaré qué otros servicios o herramientas podrían relacionarse con mi aplicación. Revisaré qué información tendría que intercambiarse y cómo hacer que el uso sea claro para las personas.']
  };
  document.querySelectorAll('.filter').forEach(button => {
    button.querySelector('b').textContent = countFor(button.dataset.filter);
    button.addEventListener('click', () => {
      document.querySelector('.filter.active')?.classList.remove('active');
      button.classList.add('active'); renderProgram(button.dataset.filter);
    });
  });

  function reflectionMarkup(item, personal) {
    const titleReflection = reflectionsByTitle[item.title];
    const missingTopic = !item.topic || item.topic.startsWith('Información pendiente');
    const conclusion = personal?.conclusion || item.conclusion || titleReflection?.[0] || (missingTopic
      ? 'Información pendiente de personalizar. Añadiré aquí la idea principal que recuerdo de esta conferencia y cómo se relaciona con mi formación.'
      : `La conferencia abordó ${item.topic}. Esta temática me interesó por su relación con los cambios y retos actuales de la tecnología. Añadiré aquí la idea específica que anoté o recuerdo de la exposición para que esta reflexión represente mi experiencia.`);
    const interests = personal?.interests || item.interests || titleReflection?.[1] || (missingTopic
      ? ['Concepto principal: pendiente de confirmar con mis apuntes.', 'Idea que más me llamó la atención: pendiente de personalizar.', 'Ejemplo o herramienta que recuerdo: pendiente de personalizar.']
      : [`Tema central: ${item.topic}.`, 'Idea que más me llamó la atención: pendiente de personalizar.', 'Ejemplo o herramienta que recuerdo: pendiente de personalizar.']);
    const challenge = personal?.challenge || item.challenge || titleReflection?.[2] || (missingTopic
      ? 'Mi reto personal queda pendiente de personalizar con el tema y el aprendizaje que recuerdo de esta conferencia.'
      : `Quiero profundizar en ${item.topic}. Como siguiente paso, consultaré un recurso introductorio y resumiré una aplicación relacionada con mi carrera. Mi meta es incorporar una idea de la conferencia en un ejercicio o proyecto académico.`);
    const points = interests.map(point => `<li>${escapeHTML(point)}</li>`).join('');
    return `<details class="activity-details"><summary>Consultar mi reflexión editable</summary><div class="reflection-grid">
      <div class="reflection-block"><h4>MIS CONCLUSIONES</h4><p>${escapeHTML(conclusion)}</p></div>
      <div class="reflection-block"><h4>PUNTOS DE INTERÉS</h4><ul>${points}</ul></div>
      <div class="reflection-block challenge-block"><h4>MI RETO PERSONAL</h4><p>${escapeHTML(challenge)}</p></div>
      <p class="reflection-note">${personal ? 'Texto base editable. Añade detalles que recuerdes de tu participación.' : titleReflection ? 'Reflexión redactada a partir del título de la ponencia; puedes ajustarla con algún detalle que recuerdes.' : 'Reflexión base según el tema del programa. Personalízala con tus apuntes y recuerdos de la conferencia.'}</p>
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
