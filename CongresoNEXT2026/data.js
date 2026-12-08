/*
 * Contenido editable del portafolio. Datos de horario y actividad cotejados
 * con el programa oficial y fotografías disponibles.
 */
window.portfolioData = {
  programDays: [
    { day: 'Lunes', date: '23 de noviembre de 2026', items: [
      { start: '9:00 a. m.', type: 'Conferencia', title: 'De las palabras a la Inteligencia Artificial: PLN en Español', speaker: 'Dr. Víctor Giovanni Morales Trujillo', topic: 'procesamiento del lenguaje natural en español', evidence: 'Evidencias/Dr. Victor Giovanni Morales Trujillo.jpg' },
      { start: '10:00 a. m.', type: 'Conferencia', title: 'Innovación digital con Inteligencia Artificial responsable e inclusiva: sesgos algorítmicos, transparencia y representación equitativa', speaker: 'Dra. Yenny Villuendas-Rey', topic: 'uso responsable e inclusivo de la inteligencia artificial', evidence: 'Evidencias/Dra. Yenny Villuendas-Rey.png' },
      { start: '11:00 a. m.', type: 'Conferencia', title: 'No se acabó el futuro: cómo trabajar con IA, LLMs y agentes sin quedarte atrás', speaker: 'Mtra. Erika Vilches González', topic: 'inteligencia artificial, modelos de lenguaje y agentes', evidence: 'Evidencias/Mtra. Erika Vilches Gonzalez.png' },
      { start: '1:00 p. m.', type: 'Conferencia', title: 'Hackeando Mentes: La ingeniería social y su impacto en México', speaker: 'MGTI. Ricardo Luis Ignacio Sánchez', topic: 'ingeniería social y sus efectos en México', evidence: 'Evidencias/MGTI. Ricardo Luis Ignacio Sanchez.png' },
      { start: '2:00 p. m.', type: 'Conferencia', title: 'Ask Me Anything: Pregunta lo que quieras a un Ex-Googler y emprendedor en IA Responsable', speaker: 'Dr. Héctor Pérez-Urbina (Tlanextli Group)', topic: 'experiencia profesional e inteligencia artificial responsable', evidence: 'Evidencias/Dr. Hector Perez Urbina.png' },
      { start: '3:00 p. m.', type: 'Conferencia', title: 'IA en entornos de desarrollo reales', speaker: 'Ing. Irving Jahir Ramírez Flores', topic: 'uso de inteligencia artificial en el desarrollo de software', evidence: 'Evidencias/Ing. Irving Jahir Ramirez Flores.png' },
      { start: '4:00 p. m.', type: 'Conferencia', title: 'Multimodal Architecture for Mobile Robot Navigation Combining Natural Language Commands and Learning from Demonstration', speaker: 'Mtro. Alexander Agudelo Cárdenas', topic: 'navegación de robots móviles, lenguaje natural y aprendizaje por demostración', evidence: 'Evidencias/Mtro. Alexander Agudelo Cardenas.png' },
      { start: '5:00 p. m.', type: 'Conferencia', title: 'Análisis de datos para la toma de decisiones estratégicas', speaker: 'Dra. Lesly Katherin Herrera Riveros', topic: 'análisis de datos para apoyar decisiones', evidence: 'Evidencias/Dra. Lesly Katherin Herrera Riveros.png' }
    ]},
    { day: 'Martes', date: '24 de noviembre de 2026', note: 'No me tocaba ir.', items: [] },
    { day: 'Miércoles', date: '25 de noviembre de 2026', items: [
      { start: '9:00 a. m.', type: 'Conferencia', title: 'Análisis de la marcha humana basado en inteligencia artificial y ambientes virtuales', speaker: 'Dr. Juan Carlos González Islas', topic: 'análisis de la marcha humana con inteligencia artificial y ambientes virtuales', evidence: 'Evidencias/Dr. Juan Carlos González Islas.jpeg' },
      { start: '9:50 a. m.', type: 'Conferencia', title: 'Estado actual de la Inteligencia Artificial', speaker: 'Dr. Felix Agustín Castro Espinoza', topic: 'estado actual de la inteligencia artificial', evidence: 'Evidencias/Dr. Félix Agustín Castro Espinoza.jpeg' },
      { start: '10:40 a. m.', type: 'Conferencia', title: 'Conectar, proteger y evolucionar: seguridad informática en la era de la inteligencia artificial', speaker: 'Ing. Sergio Cruz Molina', topic: 'seguridad informática e inteligencia artificial', evidence: 'Evidencias/Ing. Sergio Cruz Molina.jpeg' },
      { start: '12:00 p. m.', type: 'Conferencia', title: 'Machine Learning: aplicaciones en la salud', speaker: 'Dra. Abril Valeria Uriarte Arcia', topic: 'aplicaciones de machine learning en salud', evidence: 'Evidencias/Dra. Abril Valeria Uriarte Arcia.jpeg' },
      { start: '12:50 p. m.', type: 'Conferencia', title: 'La transición hacia el diagnóstico médico aumentado por IA', speaker: 'Dr. Antonio Alarcón Paredes', topic: 'inteligencia artificial en el diagnóstico médico', evidence: 'Evidencias/Dr. Antonio Alarcón Paredes.jpeg' },
      { start: '1:40 p. m.', type: 'Conferencia', title: 'Descifrando el sueño: El impacto de la Inteligencia Artificial en la Apnea Obstructiva', speaker: 'Dr. Elías Jesús Ventura Molina', topic: 'No impartida; únicamente se realizó la entrega de su reconocimiento.', notHeld: true }
    ]},
    { day: 'Jueves', date: '26 de noviembre de 2026', items: [
      { start: '9:00 a. m.', type: 'Conferencia', title: 'Construyendo tu ventaja desde cero', speaker: 'Adolfo Lazzari', topic: 'La evidencia muestra la idea “Busca problemas, no ideas millonarias”.', evidence: 'Evidencias/Adolfo Lazzari.jpeg', personalId: 'conferencia-ventaja' },
      { start: '2:00 p. m.', type: 'Taller', title: 'Houston, tenemos un bug: pruebas automatizadas y observabilidad en una app real, caso de uso OrbitaKids', speaker: 'Ing. René Jesús Nochebuena Guerrero', topic: 'pruebas automatizadas y observabilidad en una aplicación real', personalId: 'taller-bug', evidence: 'Evidencias/Taller Houston tenemos un bug.jpeg' }
    ]},
    { day: 'Viernes', date: '27 de noviembre de 2026', items: [
      { start: '9:00 a. m.', type: 'Conferencia', title: 'Sí todo está saliendo bien, algo estás haciendo mal', speaker: 'Referencia del programa: Rafa Carbajal (no asistió al congreso)', topic: 'La impartición de esta conferencia queda pendiente de confirmar; no se atribuye a Rafa Carbajal.', deliveryPending: true },
      { start: '9:00 a. m.', type: 'Demostración', title: '6.ª Demostración de Proyectos Integradores 2026', speaker: 'Área de Tecnologías de la Información', topic: 'Demostración de proyectos integradores del Área de Tecnologías de la Información.', attended: true, evidence: 'Evidencias/Demostración de proyecto Integrador PEI.jpeg', conclusion: 'La demostración me permitió ver cómo los conocimientos de distintas materias pueden reunirse en un proyecto funcional. Me parece valioso observar el trabajo de otros estudiantes porque ayuda a dimensionar el proceso que hay detrás de una propuesta, desde identificar una necesidad hasta presentar una solución.', interests: ['La integración de conocimientos técnicos en un proyecto.', 'La variedad de soluciones desarrolladas por estudiantes del área.', 'La manera de presentar y explicar el funcionamiento de un proyecto.'], challenge: 'Quiero organizar mejor mis propios proyectos desde la planeación hasta la presentación. En el próximo trabajo integrador definiré qué problema resuelve, qué conocimientos necesito aplicar y cómo mostraré de forma clara que la solución funciona.' },
      { start: '10:30 a. m.', type: 'Conferencia', title: 'El frenon', speaker: 'Atleta Duilio Jared Carrillo González', topic: 'resiliencia, constancia y la capacidad de detenerse para replantear el rumbo ante los obstáculos', evidence: 'Evidencias/Atleta Duilio Jared Carrillo González.jpeg' },
      { start: '11:00 a. m.', type: 'Conferencia', title: '¿IA-tu sabes?', speaker: 'L.S.C.A. Raúl Eduardo Gonzalez Argote', topic: 'conocimiento, uso y reflexión crítica sobre la inteligencia artificial', evidence: 'Evidencias/Raúl Eduardo González Argote.jpeg' },
      { start: '11:30 a. m.', type: 'Conferencia', title: 'Copilotos en el Aula: Código, Algoritmos y el Futuro de la Educación con IA', speaker: 'Ing. Fernando Alberto Aguilar Cano', topic: 'copilotos de inteligencia artificial en la educación', evidence: 'Evidencias/Ing. Fernando Alberto Aguilar Cano.jpg' },
      { start: '12:45 p. m.', type: 'Conferencia', title: '¿De qué escuela vienes?', speaker: 'I.T.I.C. Rodolfo J. Cuevas Cabrera', topic: 'trayectorias educativas, experiencias formativas y diversidad de perspectivas', evidence: 'Evidencias/Rodolfo.jpg' },
      { start: '1:30 p. m.', type: 'Conferencia', title: 'Del Código al Dato: Construyendo la Tecnología del Futuro', speaker: 'Ing. Uriel Arturo Leal Romero', topic: 'relación entre programación, análisis de datos y desarrollo de nuevas soluciones tecnológicas', evidence: 'Evidencias/Ing. Uriel Arturo Leal Romero.jpg' },
      { start: '2:15 p. m.', type: 'Conferencia', title: 'Más Allá del Producto: Personas, Procesos e Innovación', speaker: 'I.T.I.C. Edith Calva Pacheco', topic: 'personas, procesos e innovación', evidence: 'Evidencias/Edith Calva Pacheco.jpeg' },
      { start: '3:00 p. m.', type: 'Conferencia', title: 'Ecosistemas Digitales', speaker: 'M.B.A. Perla Salcedo Sánchez', topic: 'ecosistemas digitales', evidence: 'Evidencias/M.B.A. Perla Salcedo Sánchez.jpg' }
    ]}
  ],
  activities: [
    {
      id: 'taller-bug', type: 'Taller', sortTime: 1400, date: 'Jueves 26 de noviembre de 2026', time: '2:00 p. m.',
      title: 'Houston, tenemos un bug: pruebas automatizadas y observabilidad en una app real, caso de uso OrbitaKids', speaker: 'Ing. René Jesús Nochebuena Guerrero',
      theme: 'Pruebas automatizadas y observabilidad aplicadas a una aplicación real, con el caso de uso OrbitaKids.',
      image: 'Evidencias/Taller Houston tenemos un bug.jpeg', imageAlt: 'Equipo y material de trabajo durante el taller Houston, tenemos un bug',
      imageCaption: 'Evidencia del taller: computadora y cuaderno del Congreso NEXT UTXJ.',
      conclusion: 'El tema del taller me ayudó a reconocer que no basta con que una aplicación parezca funcionar: también es importante probarla y poder observar qué sucede cuando algo falla. Me llevo la relación entre las pruebas automatizadas y la observabilidad como herramientas para cuidar la calidad de un proyecto. Esto se conecta con mi formación porque desarrollar aplicaciones implica detectar problemas de forma ordenada y ofrecer una experiencia confiable.',
      interests: ['El uso de pruebas automatizadas para revisar una aplicación real.', 'La observabilidad como apoyo para entender lo que ocurre dentro de un sistema.', 'El caso OrbitaKids como contexto práctico del taller.'],
      challenge: 'Quiero fortalecer mi habilidad para probar y monitorear las aplicaciones que desarrollo. En mi próximo proyecto escolar, definiré algunos casos de prueba, documentaré los errores que encuentre y agregaré registros que me ayuden a entender su comportamiento. Mi objetivo es entregar una aplicación más confiable y explicar cómo comprobé su funcionamiento.'
    },
    {
      id: 'conferencia-ventaja', type: 'Conferencia', sortTime: 900, date: 'Jueves 26 de noviembre de 2026', time: '9:00 a. m.',
      title: 'Construyendo tu ventaja desde cero', subtitle: '', speaker: 'Adolfo Lazzari',
      theme: 'El programa identifica la conferencia magistral con este título. En la evidencia fotográfica se alcanza a leer la idea “Busca problemas, no ideas millonarias”.',
      image: 'Evidencias/Adolfo Lazzari.jpeg', imageAlt: 'Conferencia magistral con la diapositiva Busca problemas, no ideas millonarias',
      imageCaption: 'Evidencia de la conferencia: diapositiva “Busca problemas, no ideas millonarias”.',
      conclusion: 'La idea visible en la diapositiva me dejó pensando en que una propuesta puede empezar por observar necesidades y problemas concretos. Me parece importante porque una solución tecnológica tiene más sentido cuando responde a una situación real. Como estudiante, puedo relacionar esta perspectiva con mis proyectos: antes de elegir una herramienta o empezar a programar, necesito entender para quién y para qué estoy creando una solución.',
      interests: ['La idea de observar problemas antes de perseguir una solución llamativa.', 'La relación entre una necesidad concreta y la creación de una propuesta.', 'El enfoque práctico que sugiere la diapositiva de la conferencia.'],
      challenge: 'Quiero mejorar mi capacidad para identificar necesidades antes de plantear un proyecto. En mi siguiente trabajo escolar, conversaré con posibles usuarios, anotaré los problemas que mencionen y compararé esas necesidades con la solución que proponga. Mi objetivo es justificar cada proyecto a partir de un problema concreto.'
    }
  ],
  gallery: [
    { activityId: 'conferencia-ventaja', activity: 'Construyendo tu ventaja desde cero', file: 'Evidencias/Adolfo Lazzari.jpeg', alt: 'Conferencia magistral con la diapositiva Busca problemas, no ideas millonarias', caption: 'Conferencia · diapositiva visible durante la ponencia' },
    { activityId: 'taller-bug', activity: 'Houston, tenemos un bug', file: 'Evidencias/Taller Houston tenemos un bug.jpeg', alt: 'Computadora y cuaderno durante el taller', caption: 'Taller · evidencia de trabajo' }
  ]
};
