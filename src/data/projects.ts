// Single source of truth for every project, in both languages.
// Order matters: PRISM first, ISOTHERM second (see docs/content-notes.md).
// Only facts that could be checked are written here. Open questions live in docs/content-notes.md.
import type { Locale } from '../i18n/ui';

export type T = { en: string; es: string };
export type Group = 'product' | 'design' | 'web';
export type LinkType = 'live-product' | 'live-site' | 'figma' | 'prototype';

export interface Shot {
  /** base name in public/shots, without width suffix */
  src: string;
  alt: T;
  caption?: T;
  mobile?: boolean;
}

export interface Project {
  slug: string;
  name: string;
  group: Group;
  /** visual weight in grids */
  size: 'xl' | 'l' | 'm';
  /** the grid tile scrolls through the full page on hover (only a few, on purpose) */
  scroll?: boolean;
  type: T;
  context: T;
  role: T;
  year?: string;
  tools: string[];
  /** public link; left out for work whose source must stay private */
  link?: { url: string; type: LinkType };
  repo?: string;
  summary: T;
  cover?: Shot;
  overview: T[];
  problem?: T[];
  audience?: T[];
  features?: T[];
  contributions?: T[];
  decisions?: T[];
  limits?: T[];
  process?: T[];
  noScreens?: T;
  gallery?: Shot[];
  /** visual-first case study: each chapter is a short text and one large exported composition,
   *  or a screen recording (public/video/<video>.mp4|webm|jpg) with the screens it goes through */
  story?: { id: string; title: T; text: T; shot?: Shot; video?: string; screens?: Shot[] }[];
  /** phone screen recording used as the cover (public/video/<video>.*) */
  video?: string;
  teaser?: string;
  /** extra public links shown next to the main one */
  links?: { url: string; label: T }[];
  /** kept in the data but not shown on the site for now */
  hidden?: boolean;
  credit?: T;
  captured?: string;
}

const t = (en: string, es: string): T => ({ en, es });

const all: Project[] = [
  {
    slug: 'prism',
    name: 'PRISM',
    group: 'product',
    size: 'xl',
    type: t('Independent product · AI model comparison platform', 'Producto independiente · plataforma de comparación de modelos de IA'),
    context: t('Self-initiated SENVAIS lab project', 'Proyecto propio del lab de SENVAIS'),
    role: t('Product Strategy · UX/UI Design · Data Visualization · AI-Assisted Development · Quality Assurance', 'Estrategia de producto · Diseño UX/UI · Visualización de datos · Desarrollo asistido por IA · Control de calidad'),
    year: '2026',
    tools: ['React', 'TypeScript', 'Vite', 'd3-scale', 'SVG', 'Vitest', 'Playwright', 'Claude Code'],
    link: { url: 'https://sophiagiraudo.github.io/prism-ai-intelligence/', type: 'live-product' },
    repo: 'https://github.com/sophiagiraudo/prism-ai-intelligence',
    summary: t(
      'Compare AI models by price, lab benchmarks and blind votes from people, and see where the evidence is too close to call.',
      'Compará modelos de IA por precio, benchmarks de laboratorio y votos a ciegas de personas, y mirá dónde la evidencia está demasiado pareja para elegir.',
    ),
    cover: { src: 'prism-overview', alt: t('PRISM home screen: “Pick an AI model with the evidence in view”, next to an iridescent portrait with three key figures.', 'Pantalla de inicio de PRISM: “Elegí un modelo de IA con la evidencia a la vista”, junto a un retrato iridiscente con tres datos clave.') },
    overview: [
      t(
        'PRISM puts official prices, lab benchmark scores and blind human votes side by side for 11 AI models. It is built to help someone choose a model for a task and a budget, not to crown a single winner.',
        'PRISM pone lado a lado precios oficiales, puntajes de benchmarks de laboratorio y votos humanos a ciegas para 11 modelos de IA. Está hecho para ayudar a elegir un modelo para una tarea y un presupuesto, no para coronar a un ganador.',
      ),
      t(
        'The data is a dated snapshot (9 December 2026). The date is shown on every screen, and every value links back to its public source.',
        'Los datos son una foto fechada (9 de diciembre de 2026). La fecha aparece en cada pantalla y cada valor remite a su fuente pública.',
      ),
      t(
        'The value is in matching a model to your own priorities instead of trusting a universal ranking. PRISM brings existing public data together and makes it comparable; it does not produce its own evaluations or benchmarks.',
        'El valor está en elegir un modelo según tus prioridades en lugar de confiar en un ranking universal. PRISM reúne datos públicos existentes y los vuelve comparables; no produce evaluaciones ni benchmarks propios.',
      ),
    ],
    problem: [
      t(
        'Choosing a model means reading three kinds of pages that don’t talk to each other: provider price lists, each with its own units and tiers; lab benchmarks that compress many tasks into one index; and human-preference leaderboards whose strict rankings hide overlapping margins of error.',
        'Elegir un modelo implica leer tres tipos de páginas que no se hablan entre sí: listas de precios de cada proveedor, con sus propias unidades y escalas; benchmarks que resumen muchas tareas en un solo índice; y rankings de preferencia humana cuyo orden estricto esconde márgenes de error que se superponen.',
      ),
      t(
        'The result: people pay for “the top model” when a cheaper one is statistically tied with it, or compare numbers that were never meant to be compared.',
        'El resultado: se paga por “el mejor modelo” cuando uno más barato está estadísticamente empatado, o se comparan números que nunca fueron pensados para compararse.',
      ),
    ],
    audience: [
      t('A product lead who needs a defensible shortlist and a monthly cost range.', 'Una líder de producto que necesita una lista corta defendible y un rango de costo mensual.'),
      t('A cost-sensitive developer comparing context limits, price tiers and upcoming price changes.', 'Un desarrollador atento al costo que compara límites de contexto, escalas de precio y cambios futuros.'),
      t('These are design hypotheses: no users were interviewed or tested.', 'Son hipótesis de diseño: no se entrevistó ni testeó con usuarios.'),
    ],
    features: [
      t('Overview: pick a task and see people’s ratings for it, grouped into “statistically tied” tiers.', 'Resumen: elegí una tarea y mirá cómo la califica la gente, agrupado en niveles “estadísticamente empatados”.'),
      t('Explore: plot any quality measure against price, filter by provider, read it as an accessible table and export CSV.', 'Explorar: cruzá cualquier medida de calidad con el precio, filtrá por proveedor, leelo como tabla accesible y exportá CSV.'),
      t('Compare: two or three models side by side: prices, limits, benchmarks and ratings, each tagged “tied” or “clearly ahead”.', 'Comparar: dos o tres modelos lado a lado: precios, límites, benchmarks y calificaciones, marcados “empatado” o “claramente adelante”.'),
      t('Decision lab: weight what matters to you and get a ranked shortlist, with the formula and data coverage visible.', 'Laboratorio de decisión: ponderá lo que te importa y obtené una lista ordenada, con la fórmula y la cobertura de datos a la vista.'),
      t('Cost calculator: a monthly bill at list price, with real price tiers applied and exclusions listed.', 'Calculadora de costos: una factura mensual a precio de lista, con escalas reales aplicadas y exclusiones listadas.'),
      t('Methodology: sources, definitions, the tie rule, coverage per measure and limitations. English and Spanish throughout.', 'Metodología: fuentes, definiciones, la regla de empate, cobertura por medida y limitaciones. Todo en inglés y español.'),
    ],
    contributions: [
      t('Product vision and scope: who PRISM is for and which decision it should help with.', 'Visión y alcance del producto: para quién es PRISM y qué decisión tiene que ayudar a tomar.'),
      t('Information architecture: six views organised around one question, “What do you need it for?”.', 'Arquitectura de información: seis vistas organizadas alrededor de una pregunta, “¿Para qué lo necesitás?”.'),
      t('Data visualization: ratings drawn as ranges, statistically tied tiers and quality plotted against price.', 'Visualización de datos: calificaciones dibujadas como rangos, niveles estadísticamente empatados y calidad contra precio.'),
      t('Visual direction and interaction design, in English and Spanish.', 'Dirección visual y diseño de interacción, en inglés y español.'),
      t('Direction of every iteration and review of usability, functionality and technical quality, including the automated tests.', 'Dirección de cada iteración y revisión de usabilidad, funcionamiento y calidad técnica, incluidos los tests automáticos.'),
    ],
    decisions: [
      t('Ties stay ties. Ratings are drawn as ranges, not points. A model joins the leader’s group if its range reaches the leader’s, so “#2” is not shown as worse when the data can’t tell them apart.', 'Los empates son empates. Las calificaciones se dibujan como rangos, no como puntos. Un modelo entra al grupo del líder si su rango alcanza el del líder: así el “#2” no aparece peor cuando los datos no los distinguen.'),
      t('Sources never blend. Benchmarks, votes and prices sit side by side. The only place they are combined is the Decision lab, where you set the weights, the formula is shown and the result is labelled a personal shortlist.', 'Las fuentes no se mezclan. Benchmarks, votos y precios van lado a lado. Solo se combinan en el laboratorio de decisión, donde vos ponés los pesos, se muestra la fórmula y el resultado se llama lista personal.'),
      t('Missing means missing. “No data” is written out, left off the chart and left out of the math. The Decision lab warns when a score rests on less than 70% of your weighting.', 'Lo que falta, falta. “Sin datos” se escribe, se saca del gráfico y del cálculo. El laboratorio de decisión avisa cuando un puntaje se apoya en menos del 70% de tu ponderación.'),
      t('Task first. Instead of a leaderboard, the first question is “What do you need it for?”.', 'Primero la tarea. En vez de un ranking, la primera pregunta es “¿Para qué lo necesitás?”.'),
    ],
    limits: [
      t('Benchmark scores and votes describe published performance. They are not a real-world fit test for a specific product, and PRISM does not evaluate model safety, run its own tests or train models.', 'Los benchmarks y los votos describen rendimiento publicado. No prueban si un modelo sirve para un producto concreto, y PRISM no evalúa la seguridad de los modelos, no corre pruebas propias ni entrena modelos.'),
      t('It is a snapshot of 11 models, not live data. Some cells read “No data” on purpose.', 'Es una foto de 11 modelos, no datos en vivo. Algunas celdas dicen “Sin datos” a propósito.'),
      t('The tie rule is a conservative heuristic, not a formal statistical test. The calculator excludes caching, batch pricing, tools, long-context surcharges, tokenizer differences and thinking tokens.', 'La regla de empate es una heurística conservadora, no una prueba estadística formal. La calculadora no incluye caché, precios por lote, herramientas, recargos por contexto largo, diferencias de tokenizador ni tokens de razonamiento.'),
      t('Sources: official provider price pages; Artificial Analysis Intelligence Index v5.0.2 (with attribution); LMArena leaderboard dataset (CC BY 4.0).', 'Fuentes: páginas oficiales de precios; Artificial Analysis Intelligence Index v5.0.2 (con atribución); dataset del leaderboard de LMArena (CC BY 4.0).'),
    ],
    process: [
      t('I defined the product vision, information architecture, visual direction and interaction design, using an AI-assisted development workflow (Claude Code) to accelerate research, prototyping and implementation. Throughout the project, I directed iterations, evaluated design decisions and reviewed the product’s usability, functionality and technical quality.', 'Definí la visión del producto, la arquitectura de información, la dirección visual y el diseño de interacción, con un flujo de desarrollo asistido por IA (Claude Code) para acelerar la investigación, el prototipado y la implementación. Durante todo el proyecto dirigí las iteraciones, evalué las decisiones de diseño y revisé la usabilidad, el funcionamiento y la calidad técnica del producto.'),
      t('The build includes a data pipeline that validates every source, 17 unit tests and 10 browser journeys. The case study in the repository separates confirmed decisions from proposals still under review.', 'Incluye un proceso de datos que valida cada fuente, 17 tests unitarios y 10 recorridos de navegador. El caso de estudio en el repositorio separa las decisiones confirmadas de las propuestas que siguen en revisión.'),
    ],
    gallery: [
      { src: 'prism-explore', alt: t('Explore view: a scatter plot of quality against price, with provider filters.', 'Vista Explorar: gráfico de dispersión de calidad contra precio, con filtros por proveedor.'), caption: t('Explore: quality against price, one dot per model.', 'Explorar: calidad contra precio, un punto por modelo.') },
      { src: 'prism-compare', alt: t('Compare view with three models side by side, their strengths, gaps and prices.', 'Vista Comparar con tres modelos lado a lado, sus fortalezas, huecos y precios.'), caption: t('Compare: strengths and gaps in plain words.', 'Comparar: fortalezas y huecos en palabras simples.') },
      { src: 'prism-decide', alt: t('Decision lab: sliders on the left, a ranked list of models with score bars on the right.', 'Laboratorio de decisión: controles deslizantes a la izquierda, lista ordenada de modelos con barras a la derecha.'), caption: t('Decision lab: your weights, your shortlist.', 'Laboratorio de decisión: tus pesos, tu lista.') },
      { src: 'prism-costs', alt: t('Cost calculator with request size inputs and an estimated monthly bill per model.', 'Calculadora de costos con tamaño de pedido y factura mensual estimada por modelo.'), caption: t('Cost calculator: tiers applied, exclusions listed.', 'Calculadora: escalas aplicadas, exclusiones listadas.') },
      { src: 'prism-method', alt: t('Methodology page describing lab benchmarks, people’s preference data and how ties are found.', 'Página de metodología que describe los benchmarks, los datos de preferencia y cómo se detectan empates.'), caption: t('Methodology: where every number comes from.', 'Metodología: de dónde sale cada número.') },
      { src: 'prism-mobile', mobile: true, alt: t('PRISM home on a phone.', 'Inicio de PRISM en un teléfono.'), caption: t('Home on mobile.', 'Inicio en móvil.') },
      { src: 'prism-compare-mobile', mobile: true, alt: t('PRISM compare view on a phone.', 'Vista Comparar de PRISM en un teléfono.'), caption: t('Compare on mobile.', 'Comparar en móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'isotherm',
    name: 'ISOTHERM',
    group: 'product',
    size: 'xl',
    type: t('Independent product concept · climate resilience and decision support', 'Concepto de producto independiente · resiliencia climática y apoyo a decisiones'),
    context: t('Self-initiated SENVAIS lab project · simulated data', 'Proyecto propio del lab de SENVAIS · datos simulados'),
    role: t('Product Strategy · UX/UI Design · Data Visualization · AI-Assisted Development · Quality Assurance', 'Estrategia de producto · Diseño UX/UI · Visualización de datos · Desarrollo asistido por IA · Control de calidad'),
    year: '2026',
    tools: ['React', 'TypeScript', 'Vite', 'Zustand', 'Radix UI', 'd3', 'Vitest', 'Playwright', 'Claude Code'],
    link: { url: 'https://sophiagiraudo.github.io/isotherm-heat-response/', type: 'live-product' },
    repo: 'https://github.com/sophiagiraudo/isotherm-heat-response',
    summary: t(
      'A climate resilience and decision-support prototype that helps a city’s heat-response team anticipate heatwave risk, see which residents are left without cooling and simulate response strategies before acting.',
      'Un prototipo de resiliencia climática y apoyo a decisiones que ayuda al equipo de respuesta al calor de una ciudad a anticipar el riesgo de una ola de calor, ver qué vecinos quedan sin un lugar fresco y simular estrategias antes de actuar.',
    ),
    cover: { src: 'isotherm-today', alt: t('ISOTHERM “Today” screen: “Friday will be the hottest day” with 3,700 people with nowhere cool to go.', 'Pantalla “Hoy” de ISOTHERM: “El viernes será el día más caluroso”, con 3.700 personas sin un lugar fresco.') },
    overview: [
      t(
        'ISOTHERM is a working web prototype for the team that runs a city’s heatwave response. It shows where and when at-risk residents are left without cooling, and lets the team try a plan (longer cooling-centre hours, standby sites, outreach teams) and see its effect before committing.',
        'ISOTHERM es un prototipo web funcional para el equipo que coordina la respuesta a olas de calor de una ciudad. Muestra dónde y cuándo las personas en riesgo quedan sin un lugar fresco, y permite probar un plan (más horas en los centros de enfriamiento, sitios de reserva, equipos de calle) y ver su efecto antes de decidir.',
      ),
      t(
        'All data is simulated for a fictional city, Port Calder. Nothing here has been deployed in a real city.',
        'Todos los datos son simulados para una ciudad ficticia, Port Calder. No se usó en ninguna ciudad real.',
      ),
    ],
    problem: [
      t(
        'Public sources reviewed for the project note that cooling centres are often under-used because they are far from the people at risk or close too early. Forecast tools describe how hot it will be and where, but not whether the city can respond.',
        'Las fuentes públicas revisadas para el proyecto señalan que los centros de enfriamiento muchas veces se usan poco porque quedan lejos de las personas en riesgo o cierran temprano. Las herramientas de pronóstico dicen cuánto calor hará y dónde, pero no si la ciudad puede responder.',
      ),
      t(
        'The design hypothesis: coordinators plan with a forecast page, spreadsheets and phone calls, and hot nights, the most dangerous for people without air conditioning, get the least planning.',
        'La hipótesis de diseño: los coordinadores planifican con una página de pronóstico, planillas y llamadas, y las noches calurosas, las más peligrosas para quien no tiene aire acondicionado, son las menos planificadas.',
      ),
    ],
    audience: [
      t('Hypothetical users: a heat-response coordinator, an outreach supervisor and the manager of a library used as a cooling centre. Residents benefit indirectly; they are not the users of this tool.', 'Usuarios hipotéticos: una coordinadora de respuesta al calor, un supervisor de equipos de calle y la responsable de una biblioteca usada como centro de enfriamiento. Los vecinos se benefician de forma indirecta; no son usuarios de esta herramienta.'),
    ],
    features: [
      t('Today: the week in one sentence and the key number: people with nowhere cool to go at the worst moment.', 'Hoy: la semana en una frase y el número clave: personas sin un lugar fresco en el peor momento.'),
      t('Map: a custom-drawn map of 24 neighbourhoods with temperature lines, four layers and a 168-hour time slider.', 'Mapa: un mapa dibujado a medida de 24 barrios con líneas de temperatura, cuatro capas y una línea de tiempo de 168 horas.'),
      t('Plan: set each centre’s hours per day and assign outreach teams; every number updates instantly against “no plan”.', 'Plan: definí el horario de cada centro por día y asigná equipos de calle; cada número se actualiza al instante contra “sin plan”.'),
      t('Centres: search, filter, sort and edit cooling centres, with undo. Decisions: a record of what was activated, exportable.', 'Centros: buscá, filtrá, ordená y editá centros, con deshacer. Decisiones: un registro de lo activado, exportable.'),
      t('Keyboard search (Ctrl/⌘ K), light and dark themes, English and Spanish.', 'Búsqueda con teclado (Ctrl/⌘ K), modo claro y oscuro, inglés y español.'),
    ],
    contributions: [
      t('Problem framing from public sources, and a design hypothesis written down before any screen.', 'Planteo del problema a partir de fuentes públicas, y una hipótesis de diseño escrita antes de cualquier pantalla.'),
      t('Information hierarchy: one headline number in everyday words, then the map, the plan and the details.', 'Jerarquía de información: un número principal en palabras simples, después el mapa, el plan y los detalles.'),
      t('Data visualization and the scenario tool: every plan compared with doing nothing.', 'Visualización de datos y la herramienta de escenarios: cada plan comparado con no hacer nada.'),
      t('Visual direction, bilingual copy and review of usability, accessibility basics and technical quality.', 'Dirección visual, textos bilingües y revisión de usabilidad, accesibilidad básica y calidad técnica.'),
    ],
    decisions: [
      t('Lead with people, not abstractions. The headline number is “people with nowhere cool to go”, written in everyday words.', 'Primero las personas, no las abstracciones. El número principal es “personas sin un lugar fresco”, dicho con palabras de todos los días.'),
      t('Colour always means temperature; a single teal is reserved for protection.', 'El color siempre significa temperatura; un único verde azulado se reserva para la protección.'),
      t('Open on the hottest hour, not on “now”, so the first screen shows what matters.', 'Se abre en la hora más calurosa, no en “ahora”, para que la primera pantalla muestre lo importante.'),
      t('Every plan is compared with doing nothing, so the effect of a decision is visible.', 'Cada plan se compara con no hacer nada, para que el efecto de una decisión se vea.'),
    ],
    limits: [
      t('Simulated weather, population and centres for a fictional city. There are no real-world outcomes or user metrics.', 'Clima, población y centros simulados para una ciudad ficticia. No hay resultados reales ni métricas de uso.'),
      t('Reach is measured in straight lines, not travel time. There is no backend or multi-user support.', 'El alcance se mide en línea recta, no en tiempo de viaje. No hay backend ni uso multiusuario.'),
      t('Keyboard paths, focus states and reduced motion are in place; a full screen-reader audit is still pending.', 'Hay recorridos con teclado, estados de foco y movimiento reducido; falta una auditoría completa con lector de pantalla.'),
    ],
    process: [
      t('A product design and technical exploration of how to make complex information actionable. Built with an AI coding assistant (Claude Code) from my written brief. My review decisions shaped it: I rejected the first version as too technical and hard to understand, asked for plain language and a Spanish version, and kept the scope to the staff-facing tool.', 'Una exploración de diseño de producto y técnica sobre cómo volver accionable información compleja. Hecho con un asistente de programación con IA (Claude Code) a partir de mi brief. Mis decisiones de revisión le dieron forma: rechacé la primera versión por ser demasiado técnica y difícil de entender, pedí lenguaje simple y una versión en español, y mantuve el alcance en la herramienta para el equipo.'),
    ],
    gallery: [
      { src: 'isotherm-map', alt: t('Map view: neighbourhoods coloured by heat, with a side panel listing the areas with most people without cooling.', 'Vista Mapa: barrios coloreados por calor, con un panel que lista las zonas con más personas sin un lugar fresco.'), caption: t('Map: where and when the heat hits.', 'Mapa: dónde y cuándo golpea el calor.') },
      { src: 'isotherm-plan', alt: t('Plan view: a chart of people without cooling hour by hour and a grid of centres by day.', 'Vista Plan: un gráfico de personas sin un lugar fresco hora por hora y una grilla de centros por día.'), caption: t('Plan: test a response before acting.', 'Plan: probá una respuesta antes de actuar.') },
      { src: 'isotherm-centres', alt: t('Centres view: a searchable table of cooling centres with hours, capacity and status.', 'Vista Centros: tabla de centros con búsqueda, horarios, capacidad y estado.'), caption: t('Centres: hours and how full each one gets.', 'Centros: horarios y qué tan lleno se pone cada uno.') },
      { src: 'isotherm-dark', alt: t('The map in the dark theme.', 'El mapa en el tema oscuro.'), caption: t('Dark theme.', 'Tema oscuro.') },
      { src: 'isotherm-mobile', mobile: true, alt: t('ISOTHERM home on a phone.', 'Inicio de ISOTHERM en un teléfono.'), caption: t('Today on mobile.', 'Hoy en móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'creacion-urbana',
    name: 'Creación Urbana',
    group: 'web',
    size: 'xl',
    type: t('Website · real estate', 'Sitio web · desarrollos inmobiliarios'),
    context: t('Portfolio project', 'Proyecto de portfolio'),
    role: t('Web design and frontend development', 'Diseño web y desarrollo frontend'),
    tools: ['TypeScript', 'HTML', 'CSS', 'GitHub Pages'],
    link: { url: 'https://sophiagiraudo.github.io/creacion-urbana/', type: 'live-site' },
    repo: 'https://github.com/sophiagiraudo/creacion-urbana',
    summary: t('An architectural, editorial website for a real-estate developer in Santa Rosa, La Pampa.', 'Un sitio editorial y arquitectónico para una desarrolladora inmobiliaria de Santa Rosa, La Pampa.'),
    cover: { src: 'creacion-urbana', alt: t('Creación Urbana home: serif headline on the left, a lit storefront photo over a floor-plan drawing on the right.', 'Inicio de Creación Urbana: título con serif a la izquierda y la foto de un local iluminado sobre un plano a la derecha.') },
    overview: [
      t('Creación Urbana buys, remodels, builds and sells properties. The site presents its projects and process with an architectural language: floor-plan lines, measured spacing and a serif headline.', 'Creación Urbana compra, remodela, construye y vende propiedades. El sitio presenta sus proyectos y su proceso con un lenguaje arquitectónico: líneas de plano, espacios medidos y un título con serif.'),
    ],
    features: [
      t('A hero where a photograph sits on top of a technical floor plan.', 'Una portada donde la fotografía se apoya sobre un plano técnico.'),
      t('A project slider and a three-step process: idea, transformation, delivery.', 'Un carrusel de proyectos y un proceso en tres pasos: idea, transformación, entrega.'),
    ],
    gallery: [
      { src: 'creacion-urbana-2', alt: t('Creación Urbana process section on a dark background with three steps.', 'Sección de proceso de Creación Urbana sobre fondo oscuro con tres pasos.'), caption: t('Process: idea, transformation, delivery.', 'Proceso: idea, transformación, entrega.') },
      { src: 'creacion-urbana-mobile', mobile: true, alt: t('Creación Urbana home on a phone.', 'Inicio de Creación Urbana en un teléfono.'), caption: t('Mobile.', 'Móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'sahade',
    name: 'Sahade Hotel',
    group: 'web',
    size: 'l',
    type: t('Landing site · hospitality supplier', 'Sitio landing · proveedor hotelero'),
    context: t('Professional work at Grupo EON', 'Trabajo profesional en Grupo EON'),
    role: t('Web design and development', 'Diseño y desarrollo web'),
    tools: ['WordPress', 'CSS', 'JavaScript'],
    link: { url: 'https://sahade-hotel.eon.ar/', type: 'live-site' },
    summary: t('A warm, calm website for a textile supplier that has served hotels, clinics and care homes since 1911.', 'Un sitio cálido y sereno para un proveedor textil que atiende hoteles, clínicas y geriátricos desde 1911.'),
    cover: { src: 'sahade', alt: t('Sahade home: a dim hotel bedroom with white bedding and the headline “Conocemos la hotelería desde adentro.”', 'Inicio de Sahade: una habitación de hotel en penumbra con sábanas blancas y el título “Conocemos la hotelería desde adentro.”') },
    overview: [
      t('Sahade & Cía is an institutional textile supplier for hotels, clinics and care homes. This site speaks to the hotel sector, built around one idea: they know hospitality from the inside.', 'Sahade & Cía es un proveedor textil institucional para hoteles, clínicas y geriátricos. Este sitio le habla al sector hotelero, alrededor de una idea: conocen la hotelería desde adentro.'),
    ],
    features: [
      t('A quiet hero photograph and a single headline: “Conocemos la hotelería desde adentro.”', 'Una foto de portada serena y un solo título: “Conocemos la hotelería desde adentro.”'),
      t('Proof up front: over 60 years running their own hotel in Córdoba.', 'La prueba primero: más de 60 años operando su propio hotel en Córdoba.'),
      t('A direct path to a human advisor, and a numbered list of reasons to choose them.', 'Un camino directo a un asesor y una lista numerada de motivos para elegirlos.'),
    ],
    gallery: [
      { src: 'sahade-2', alt: t('Sahade section with a numbered list of reasons and a photo of hotel staff.', 'Sección de Sahade con una lista numerada de motivos y una foto de personal de hotel.'), caption: t('Why Sahade: four numbered reasons.', 'Por qué Sahade: cuatro motivos numerados.') },
      { src: 'sahade-mobile', mobile: true, alt: t('Sahade home on a phone.', 'Inicio de Sahade en un teléfono.'), caption: t('Mobile.', 'Móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'kairos',
    scroll: true,
    name: 'Kairos Estrategia',
    group: 'web',
    size: 'm',
    type: t('Website · consultancy', 'Sitio web · consultora'),
    context: t('Professional work at Grupo EON · shown on a review (staging) server', 'Trabajo profesional en Grupo EON · publicado en un servidor de revisión'),
    role: t('Web design and WordPress development', 'Diseño web y desarrollo en WordPress'),
    tools: ['WordPress', 'Elementor'],
    link: { url: 'https://kairos.instawp.xyz/', type: 'live-site' },
    summary: t('A refined website for a boutique consultancy in institutional relations and sustainability.', 'Un sitio cuidado para una consultora boutique de vínculos institucionales y sostenibilidad.'),
    cover: { src: 'kairos', alt: t('Kairos home: serif headline “El posicionamiento institucional puede abrirte nuevas puertas” next to a photo of two people high-fiving.', 'Inicio de Kairos: título con serif “El posicionamiento institucional puede abrirte nuevas puertas” junto a una foto de dos personas chocando las manos.') },
    overview: [
      t('Kairos helps companies professionalise their institutional relations and bring sustainability into management. The site pairs an elegant serif with warm accents to feel boutique rather than corporate.', 'Kairos ayuda a las empresas a profesionalizar sus vínculos institucionales e integrar la sostenibilidad a la gestión. El sitio combina una serif elegante con acentos cálidos para sentirse boutique y no corporativo.'),
    ],
    features: [
      t('Sections for services, process, cases and frequently asked questions.', 'Secciones de servicios, proceso, casos y preguntas frecuentes.'),
    ],
    limits: [
      t('The link points to a review server, where the site may still change.', 'El enlace lleva a un servidor de revisión, donde el sitio todavía puede cambiar.'),
    ],
    gallery: [
      { src: 'kairos-2', alt: t('Kairos section “Una consultora que llega a tu empresa justo a tiempo” on a dark blue background.', 'Sección de Kairos “Una consultora que llega a tu empresa justo a tiempo” sobre fondo azul oscuro.'), caption: t('Why Kairos.', 'Por qué Kairos.') },
      { src: 'kairos-mobile', mobile: true, alt: t('Kairos home on a phone.', 'Inicio de Kairos en un teléfono.'), caption: t('Mobile.', 'Móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'congenia',
    scroll: true,
    name: 'Congenia Ingeniería',
    group: 'web',
    size: 'm',
    type: t('Corporate website', 'Sitio web corporativo'),
    context: t('Professional work at Grupo EON', 'Trabajo profesional en Grupo EON'),
    role: t('Web design and WordPress development', 'Diseño web y desarrollo en WordPress'),
    tools: ['WordPress', 'Elementor', 'CSS', 'JavaScript'],
    link: { url: 'https://congeniaingenieria.com.ar/', type: 'live-site' },
    summary: t('A bold, industrial website for an engineering and electromechanical works company in Córdoba.', 'Un sitio audaz e industrial para una empresa de ingeniería y obras electromecánicas de Córdoba.'),
    cover: { src: 'congenia', alt: t('Congenia home: a full-screen electrical substation photo with a giant CONGENIA wordmark along the bottom.', 'Inicio de Congenia: foto a pantalla completa de una subestación eléctrica con un enorme logotipo CONGENIA abajo.') },
    overview: [
      t('Congenia provides engineering services and electromechanical, civil and solar-energy works. The website presents the company to clients in industry and infrastructure.', 'Congenia brinda servicios de ingeniería y obras electromecánicas, civiles y de energía solar. El sitio presenta la empresa a clientes de la industria y la infraestructura.'),
    ],
    features: [
      t('A full-screen industrial photograph and an oversized wordmark set the tone from the first second.', 'Una fotografía industrial a pantalla completa y un logotipo enorme marcan el tono desde el primer segundo.'),
      t('A live local-time readout for Córdoba and a numbered navigation ([01] to [06]) give it a technical, precise feel.', 'Un reloj con la hora local de Córdoba y una navegación numerada ([01] a [06]) le dan un aire técnico y preciso.'),
      t('Sections for company, services, expertise, culture, trust and contact.', 'Secciones de empresa, servicios, especialidades, cultura, confianza y contacto.'),
    ],
    gallery: [
      { src: 'congenia-2', alt: t('Congenia services section with a large statement about handling whole projects.', 'Sección de servicios de Congenia con una frase grande sobre ocuparse del proyecto completo.'), caption: t('Services: one clear statement.', 'Servicios: una frase clara.') },
      { src: 'congenia-mobile', mobile: true, alt: t('Congenia home on a phone.', 'Inicio de Congenia en un teléfono.'), caption: t('Mobile.', 'Móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'searchmas',
    name: 'SearchMAS AI',
    group: 'web',
    size: 'm',
    type: t('Website · AI software for local businesses', 'Sitio web · software con IA para negocios locales'),
    context: t('Professional work at Grupo EON', 'Trabajo profesional en Grupo EON'),
    role: t('Web design and development', 'Diseño y desarrollo web'),
    tools: ['WordPress'],
    link: { url: 'https://searchmas.ai/', type: 'live-site' },
    summary: t('The website of a company that uses AI agents to help businesses with many locations get found on maps.', 'El sitio de una empresa que usa agentes de IA para que negocios con muchas sucursales aparezcan en los mapas.'),
    cover: { src: 'searchmas', alt: t('SearchMAS home: “Tu negocio en el mapa, tus clientes en la puerta.” over a light map pattern.', 'Inicio de SearchMAS: “Tu negocio en el mapa, tus clientes en la puerta.” sobre un patrón de mapa claro.') },
    overview: [
      t('SearchMAS sells software and AI agents that turn local search visibility into visits for brands with many branches. The site explains a technical product in one line: your business on the map, your customers at the door.', 'SearchMAS vende software y agentes de IA que convierten la visibilidad en búsquedas locales en visitas, para marcas con muchas sucursales. El sitio explica un producto técnico en una línea: tu negocio en el mapa, tus clientes en la puerta.'),
    ],
    features: [
      t('A short, confident headline with a single call to action: book a demo.', 'Un título corto y seguro con una sola acción: agendar una demo.'),
      t('Client logos and results sections on a contrasting dark band; Spanish and English versions.', 'Logos de clientes y resultados sobre una franja oscura de contraste; versiones en español e inglés.'),
    ],
    gallery: [
      { src: 'searchmas-2', alt: t('SearchMAS section with client logos and a dark band below.', 'Sección de SearchMAS con logos de clientes y una franja oscura debajo.'), caption: t('Trust and results.', 'Confianza y resultados.') },
      { src: 'searchmas-mobile', mobile: true, alt: t('SearchMAS home on a phone.', 'Inicio de SearchMAS en un teléfono.'), caption: t('Mobile.', 'Móvil.') },
    ],
    captured: '2026-12-10',
  },
  {
    slug: 'forma',
    name: 'FORMA',
    group: 'design',
    size: 'l',
    type: t('Product design · mobile personal wealth concept', 'Diseño de producto · concepto mobile de finanzas personales'),
    context: t('Independent product design concept · example data', 'Concepto de diseño de producto independiente · datos de ejemplo'),
    role: t('Product design · Mobile UX/UI · Visual direction · Design system · Prototype', 'Diseño de producto · UX/UI mobile · Dirección visual · Sistema de diseño · Prototipo'),
    year: '2026',
    tools: ['Figma', 'Claude Code'],
    link: { url: 'https://www.figma.com/proto/YQAov1gDAVQSAN8jTDwh94/FORMA-%E2%80%94-Personal-Wealth-%7C-Product-Design?node-id=1-2792&starting-point-node-id=1%3A2792&scaling=scale-down&content-scaling=fixed&show-proto-sidebar=1', type: 'prototype' },
    links: [{ url: 'https://www.figma.com/proto/YQAov1gDAVQSAN8jTDwh94/FORMA-%E2%80%94-Personal-Wealth-%7C-Product-Design?node-id=1-4281&scaling=scale-down-width&content-scaling=fixed&page-id=1%3A16', label: t('See the presentation', 'Ver la presentación') }],
    video: 'forma-onboarding',
    teaser: 'forma-teaser',
    summary: t(
      'Financial wellbeing, reimagined: a mobile-first personal wealth concept that makes money feel clearer, calmer and more human.',
      'El bienestar financiero, repensado: un concepto mobile de finanzas personales para que el dinero se sienta más claro, más sereno y más humano.',
    ),
    cover: { src: 'forma-hero', alt: t('FORMA on a forest-green background: the headline “Make wealth feel simple.” next to three phones showing net worth, a savings goal and the future simulator.', 'FORMA sobre fondo verde bosque: el título “Make wealth feel simple.” junto a tres teléfonos con el patrimonio, un objetivo de ahorro y el simulador.') },
    overview: [
      t(
        'What if managing your money felt less like managing a spreadsheet and more like taking care of your future? FORMA explores a calmer, more human approach to personal finance through clear wealth visualization, meaningful savings goals and transparent future scenarios.',
        '¿Y si ocuparte de tu dinero se pareciera menos a llenar una planilla y más a cuidar tu futuro? FORMA explora una forma más serena y humana de manejar las finanzas personales: el patrimonio explicado con claridad, objetivos de ahorro con sentido y escenarios futuros transparentes.',
      ),
      t(
        'It is a financial wellbeing companion, not a wallet, a broker or an advisor. Every figure is example data, entered by hand; there is no bank connection.',
        'Es un acompañante de bienestar financiero, no una billetera, un broker ni un asesor. Todas las cifras son datos de ejemplo, cargados a mano; no hay conexión con bancos.',
      ),
    ],
    problem: [
      t(
        'Financial interfaces can feel overwhelming: balances live in different places, jargon gets in the way and projections feel abstract. People with modest savings and a first investment are often left unsure about their money.',
        'Las interfaces financieras pueden abrumar: los saldos están en lugares distintos, la jerga estorba y las proyecciones se sienten abstractas. Quien tiene ahorros modestos y una primera inversión muchas veces queda con dudas sobre su dinero.',
      ),
      t(
        'The design intention: borrow the warmth and editorial restraint of wellness and lifestyle design so planning feels approachable, while exact numbers, units and periods keep it trustworthy. It is a hypothesis to test, not a validated result.',
        'La intención de diseño: tomar la calidez y la sobriedad editorial del diseño de bienestar y estilo de vida para que planificar se sienta accesible, mientras los números exactos, las unidades y los períodos le dan confianza. Es una hipótesis para probar, no un resultado validado.',
      ),
    ],
    story: [
      {
        id: 'onboarding',
        title: t('Onboarding', 'Bienvenida'),
        text: t('Three short steps: what brings you here, how you want things explained, and straight into your money. Nothing is asked that the app does not use.', 'Tres pasos cortos: qué te trae, cómo querés que te expliquen las cosas y directo a tu dinero. No se pide nada que la app no use.'),
        video: 'forma-onboarding',
        screens: [
          { src: 'forma-a01', mobile: true, alt: t('Welcome screen: “Make wealth feel simple.”', 'Pantalla de bienvenida: “Make wealth feel simple.”') },
          { src: 'forma-a01b', mobile: true, alt: t('Choosing what brings you to FORMA.', 'Elegir qué te trae a FORMA.') },
          { src: 'forma-a01c', mobile: true, alt: t('Choosing how things are explained: simple or detailed.', 'Elegir cómo se explican las cosas: simple o con detalle.') },
        ],
      },
      {
        id: 'home',
        title: t('Home and portfolio', 'Inicio y cartera'),
        text: t('Net worth in one number, how it moved and where it sits. The portfolio breaks investments into plain parts, and Insights answers questions in everyday words.', 'El patrimonio en un número, cómo se movió y dónde está. La cartera divide las inversiones en partes simples, y Novedades responde preguntas con palabras de todos los días.'),
        video: 'forma-home',
        screens: [
          { src: 'forma-a02', mobile: true, alt: t('Home: net worth of $42,850 with a one-year chart.', 'Inicio: patrimonio de USD 42.850 con un gráfico de un año.') },
          { src: 'forma-a03', mobile: true, alt: t('Portfolio: $25,000 split into ETFs, bonds and stocks.', 'Cartera: USD 25.000 divididos en ETF, bonos y acciones.') },
          { src: 'forma-a03b', mobile: true, alt: t('Asset detail: individual stocks over twelve months.', 'Detalle de un activo: acciones individuales en doce meses.') },
          { src: 'forma-a06', mobile: true, alt: t('Insights: plain answers about your money.', 'Novedades: respuestas simples sobre tu dinero.') },
        ],
      },
      {
        id: 'goals',
        title: t('Financial goals', 'Objetivos financieros'),
        text: t('The signature screen. Goals are tied to real-life aspirations, like a place of your own, each with an original illustration, progress and a target date. Creating one takes a name, an amount and a date.', 'La pantalla insignia. Los objetivos se atan a deseos de la vida real, como un lugar propio, cada uno con una ilustración original, su avance y una fecha meta. Crear uno lleva un nombre, un monto y una fecha.'),
        video: 'forma-goals',
        screens: [
          { src: 'forma-a04', mobile: true, alt: t('Goals list: “Make room for what matters.”', 'Lista de objetivos: “Make room for what matters.”') },
          { src: 'forma-a04b', mobile: true, alt: t('Goal detail: A place of my own, $2,000 of $20,000.', 'Detalle del objetivo: un lugar propio, USD 2.000 de 20.000.') },
          { src: 'forma-a04c', mobile: true, alt: t('Creating a new goal: name, amount, date and illustration.', 'Crear un objetivo: nombre, monto, fecha e ilustración.') },
          { src: 'forma-a04d', mobile: true, alt: t('Confirmation: “Your goal is in place.”', 'Confirmación: “Your goal is in place.”') },
        ],
      },
      {
        id: 'simulator',
        title: t('Future simulator', 'Simulador de futuro'),
        text: t('The same plan under four hypothetical annual returns, from −2% to 6%, with every assumption written out. These are illustrative projections, not predictions or guarantees.', 'El mismo plan con cuatro rendimientos anuales hipotéticos, de −2% a 6%, con cada supuesto escrito. Son proyecciones ilustrativas, no pronósticos ni garantías.'),
        video: 'forma-simulator',
        screens: [
          { src: 'forma-a05', mobile: true, alt: t('Simulator at 6% a year: $67,358 in ten years.', 'Simulador al 6% anual: USD 67.358 en diez años.') },
          { src: 'forma-a05c', mobile: true, alt: t('Simulator at 0%: $46,000, only what you put in.', 'Simulador al 0%: USD 46.000, solo lo que aportaste.') },
          { src: 'forma-a05d', mobile: true, alt: t('Simulator at −2%: $40,839, an estimated loss.', 'Simulador al −2%: USD 40.839, una pérdida estimada.') },
        ],
      },
      {
        id: 'system',
        title: t('Design system', 'Sistema de diseño'),
        text: t('Quiet by default, precise when it counts: Instrument Serif for headlines, Inter for interface and numbers, a palette of ivory, sage, terracotta and forest green, original illustrations and reusable components, with text colour pairs designed for WCAG AA contrast.', 'Sereno por defecto, preciso cuando importa: Instrument Serif para títulos, Inter para interfaz y números, una paleta de marfil, salvia, terracota y verde bosque, ilustraciones originales y componentes reutilizables, con pares de color de texto pensados para contraste WCAG AA.'),
        shot: { src: 'forma-design-system', alt: t('Design system overview: colour palette, the two typefaces and a panel of buttons, chips, a slider, goal cards and the tab bar.', 'Resumen del sistema de diseño: paleta de colores, las dos tipografías y un panel con botones, chips, un deslizador, tarjetas de objetivos y la barra de pestañas.') },
      },
    ],
    limits: [
      t('An independent design concept, not a real product: no interviews, user testing, metrics, clients or launch are claimed.', 'Un concepto de diseño independiente, no un producto real: no se afirman entrevistas, pruebas con usuarios, métricas, clientes ni lanzamiento.'),
      t('All figures are fictional example data and not financial advice. The AI assistant shown in Insights is conceptual: its answers are simulated.', 'Todas las cifras son datos ficticios de ejemplo y no son asesoramiento financiero. El asistente con IA que aparece en Novedades es conceptual: sus respuestas son simuladas.'),
    ],
    process: [
      t('An AI-assisted design concept. I wrote the brief, defined the product positioning and art direction, and directed and reviewed every iteration; the Figma file, with its screens, components and prototype, was built with an AI assistant (Claude Code) working in Figma.', 'Un concepto de diseño asistido por IA. Escribí el brief, definí el posicionamiento del producto y la dirección de arte, y dirigí y revisé cada iteración; el archivo de Figma, con sus pantallas, componentes y prototipo, se construyó con un asistente de IA (Claude Code) trabajando en Figma.'),
    ],
    credit: t('Independent product design concept · 2026 · Sofía Giraudo / SENVAIS Studio', 'Concepto de diseño de producto independiente · 2026 · Sofía Giraudo / SENVAIS Studio'),
  },
  {
    slug: 'cruz-roja',
    name: 'Cruz Roja México',
    hidden: true,
    group: 'design',
    size: 'm',
    type: t('Product design · admin panel', 'Diseño de producto · panel de administración'),
    context: t('Freelance work', 'Trabajo freelance'),
    role: t('Interface design in Figma', 'Diseño de interfaz en Figma'),
    tools: ['Figma'],
    link: { url: 'https://www.figma.com/design/P7NV75xLjgbhDSlOsUYvqg/Cruz-Roja?t=8jF3qunwimd3QbM2-1', type: 'figma' },
    summary: t('Interface design for an administration panel for Cruz Roja México.', 'Diseño de interfaz para un panel de administración de Cruz Roja México.'),
    cover: { src: 'cruz-roja', alt: t('Cruz Roja México admin panel sign-in screen: a blue login form next to the Cruz Roja logo.', 'Pantalla de inicio de sesión del panel de Cruz Roja México: un formulario azul junto al logo de Cruz Roja.') },
    overview: [
      t('An admin panel: the internal side of a product, where staff manage information rather than the public browsing it. The design is documented in a Figma design file.', 'Un panel de administración: la parte interna de un producto, donde el personal gestiona información en lugar del público que la consulta. El diseño está documentado en un archivo de Figma.'),
    ],
    gallery: [
      { src: 'cruz-roja-emerg', alt: t('Emergencies list: a table of incoming emergencies with date and status.', 'Listado de emergencias: una tabla de emergencias entrantes con fecha y estado.'), caption: t('Emergencies list.', 'Listado de emergencias.') },
      { src: 'cruz-roja-amb', alt: t('Ambulances list with type, status and availability.', 'Listado de ambulancias con tipo, estado y disponibilidad.'), caption: t('Ambulances list.', 'Listado de ambulancias.') },
      { src: 'cruz-roja-detail', alt: t('Emergency form: reason, priority, injuries and location, with an incoming call banner.', 'Formulario de emergencia: motivo, prioridad, lesionados y ubicación, con un aviso de llamada entrante.'), caption: t('Emergency form during a call.', 'Formulario de emergencia durante una llamada.') },
    ],
    captured: '2026-12-10',
  },
];

export const projects = all.filter((p) => !p.hidden);

export const groups: Group[] = ['product', 'web', 'design'];

export const tr = (v: T, l: Locale) => v[l];

export function neighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { index: i, prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
}
