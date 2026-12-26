/**
 * Every string the user reads lives here, from the first commit.
 *
 * Pulling texts out of components later means touching every screen, and this
 * project has translation on the roadmap (feature 0009), so it would have to
 * happen anyway.
 */
export const copy = {
  appName: 'CV Match',
  tagline: 'Matcheá tu CV con el puesto, el mercado y quien lo va a leer.',

  start: {
    title: 'Armemos tu CV',
    subtitle: 'Dos preguntas antes de empezar. Podés cambiarlas cuando quieras.',
    marketQuestion: '¿A dónde vas a mandar el CV?',
    atsQuestion: '¿Tiene que pasar un filtro automático?',
    atsExplainer:
      'Muchas empresas grandes usan un programa que lee los CV y descarta antes de que los vea una persona. Ese programa no entiende columnas, iconos ni texto adentro de imágenes.',
    atsYes: 'Sí, va por un formulario web',
    atsYesHint: 'Empresas grandes, multinacionales, tecnología. Usa la plantilla Harvard.',
    atsNo: 'No, lo manda por mail o lo entrega en mano',
    atsNoHint: 'PyMEs, comercios, contactos directos. Podés usar una plantilla con diseño.',
    begin: 'Empezar',
    haveOne: '¿Ya tenés un CV?',
    importFile: 'Importar mi CV (PDF o Word)',
    privacy:
      'Todo pasa en tu navegador. El CV no se sube a ningún servidor, no hay cuenta que crear y nadie más lo ve.',
    keepACopy:
      'Por eso mismo, si borrás los datos del navegador se borra el CV. Cuando termines, guardá una copia (.json): con ella lo recuperás acá o en otra computadora.',
    resume: 'Seguir con el CV guardado',
    savedTitle: 'Tus CV en este navegador',
    unnamed: 'Sin nombre todavía',
    versionCount: (versions: number) =>
      versions === 0 ? 'Sin versiones' : versions === 1 ? '1 versión' : `${versions} versiones`,
    open: 'Abrir',
    openLabel: (name: string) => `Abrir el CV de ${name || 'sin nombre'}`,
    deleteLabel: (name: string) => `Borrar el CV de ${name || 'sin nombre'}`,
    newInstead: 'O respondé estas dos preguntas para empezar otro. Los que ya tenés quedan como están.',
    beginNew: 'Empezar uno nuevo',
    deleteTitle: 'Borrar el CV',
    deleteBody: (name: string, versions: number) =>
      `Se borra de este navegador el CV${name ? ` de ${name}` : ''}${versions > 0 ? ` y ${versions === 1 ? 'su versión' : `sus ${versions} versiones`}` : ''}, con sus cartas. No se puede deshacer, salvo que bajes una copia antes.`,
    backupAndDelete: 'Bajar copia y borrar',
    deleteWithoutBackup: 'Borrar sin copia',
    cancel: 'Cancelar',
  },

  editor: {
    personal: 'Tus datos',
    summary: 'Perfil profesional',
    summaryHint: 'Tres o cuatro líneas: qué hacés, cuánta experiencia tenés y qué buscás.',
    experience: 'Experiencia laboral',
    education: 'Educación',
    courses: 'Cursos y certificaciones',
    coursesHint:
      'Va aparte de Educación a propósito: mezclarlos hace ver el secundario como relleno y entierra la capacitación reciente, que suele ser lo que te diferencia.',
    skills: 'Habilidades',
    languages: 'Idiomas',
    preview: 'Vista previa',
    myCvs: 'Mis CV',
    zoom: 'Ampliar',
    skipToForm: 'Saltar al formulario',
    openPage: (page: number, total: number) =>
      total > 1 ? `Ver la página ${page} de ${total} en grande` : 'Ver el CV en grande',
    pageCount: (total: number) => (total === 1 ? '1 página' : `${total} páginas`),
    download: 'Descargar PDF',
    exportJson: 'Guardar copia (.json)',
    importJson: 'Cargar copia (.json)',
    building: 'Armando el PDF...',
    addExperience: 'Agregar puesto',
    addEducation: 'Agregar formación',
    addCourse: 'Agregar curso',
    addLanguage: 'Agregar idioma',
    languageAbilities: 'Qué hacés con soltura (opcional)',
    languageAbilitiesHint:
      'Un nivel solo promete las cuatro cosas. Si leés bien pero hablás poco, marcá lectura y comprensión: es más creíble y dice lo que sí sabés hacer.',
    languagePreview: 'En el CV sale:',
    remove: 'Quitar',
    removeLabel: (name: string) => `Quitar ${name}`,
    removed: (name: string) => `Quitaste ${name}.`,
    undo: 'Deshacer',
    close: 'Cerrar',
    template: 'Plantilla',
    templateModern: 'Moderna (la lee una persona)',
    templateHarvard: 'Harvard (pasa filtros automáticos)',
    atsMode: 'Filtro automático',
    movedTo: (name: string, position: number, total: number) => `${name}: lugar ${position} de ${total}.`,
    unnamed: { job: 'el puesto', study: 'el estudio', course: 'el curso', language: 'el idioma' },
    orderHint: 'El más reciente va primero: el CV sale en este orden.',
    startMissing: 'Falta completarla: mes y año, por ejemplo 03/2021.',
    dateInvalid: (example: string) => `Todavía no se guarda: usá el formato ${example}.`,
    currentJob: 'Trabajo acá actualmente',
    personalData: 'Datos personales (opcionales)',
    personalDataHint:
      'Ninguno hace falta para postularse. Cargalos solo si el aviso los pide; el panel de la derecha te dice qué conviene en cada mercado.',
    personalDataNotExported:
      'En este mercado estos datos no se exportan. Los dejamos acá para que puedas borrarlos si querés.',
  },

  /** What each field of the forms is called. */
  fields: {
    fullName: 'Nombre y apellido',
    headlineHint: 'En qué trabajás, en tres o cuatro palabras.',
    title: 'Título',
    email: 'Correo electrónico',
    phone: 'Teléfono',
    city: 'Ciudad',
    linkedin: 'LinkedIn',
    website: 'Sitio o portfolio',
    photoAlt: 'Tu foto de perfil',
    summary: 'Perfil',
    role: 'Puesto',
    company: 'Empresa',
    since: 'Desde (mes y año)',
    until: 'Hasta (mes y año)',
    untilPlaceholder: 'Vacío = actualidad',
    sinceExample: '03/2021 o 2021-03',
    untilExample: '11/2023 o 2023-11, o vacío si seguís ahí',
    bullets: 'Qué hiciste (una línea por punto)',
    bulletsHint: 'Empezá con un verbo y sumá números: cuántos, cuánto tiempo, cuánto mejoraste.',
    institution: 'Institución',
    finished: 'Terminó (mes y año)',
    finishedExample: '12/2019 o 2019-12',
    status: 'Estado',
    course: 'Curso o certificación',
    courseInstitution: 'Dónde lo hiciste',
    courseFinished: 'Terminó',
    courseFinishedHint: 'El año solo alcanza: 2025. Si te acordás el mes, 03/2025.',
    courseFinishedExample: '2025 o 03/2025',
    courseDetail: 'Detalle (opcional)',
    courseDetailHint: 'Horas, o número de certificado.',
    skills: 'Habilidades (una por línea)',
    skillsHint: 'Sumá herramientas y sistemas concretos, no solo cualidades personales.',
    language: 'Idioma',
    level: 'Nivel',
    levelPlaceholder: 'Nativo, B2, Intermedio',
    companyPlaceholder: 'Banco Columbia',
    rolePlaceholder: 'Oficial de atención',
    letterRecipient: 'A quién va dirigida (opcional)',
    letterRole: 'Puesto al que te postulás',
    letterCompanyPlaceholder: 'Banco Credicoop',
    letterOwn: 'El párrafo que escribís vos',
    importHeader: 'Nombre y título',
    importContact: 'Contacto',
    importSummary: 'Perfil profesional',
    province: 'Provincia',
    country: 'País',
    done: 'Terminado',
    inProgress: 'En curso',
  },

  crash: {
    title: 'Se rompió algo',
    explanation:
      'La aplicación se cortó por un error nuestro, no por algo que hayas hecho mal. Tu CV sigue guardado en este navegador.',
    advice: 'Bajate una copia antes de recargar: es la forma segura de no perder nada.',
    download: 'Bajar una copia de mi CV',
    reload: 'Recargar',
  },

  notFound: {
    title: 'Esta página no existe',
    body: 'Puede que el link esté mal escrito. Tu CV sigue guardado en este navegador.',
    back: 'Ir al inicio',
  },

  loadCopy: {
    loaded: (count: number) =>
      count === 1
        ? 'Copia cargada como un CV aparte. El que tenías abierto sigue en "Mis CV".'
        : `Se cargaron ${count} CV. El que tenías abierto sigue en "Mis CV".`,
  },

  otherTab: {
    changed:
      'Este CV se modificó en otra pestaña. Dejamos de guardar acá para no pisar esos cambios: recargá para seguir con la versión más nueva.',
    reload: 'Recargar',
  },

  recovery: {
    unreadable:
      'Había un CV guardado en este navegador y no lo pudimos leer, así que la app arrancó en blanco. Bajate el archivo antes de seguir editando: es la única copia que queda.',
    download: 'Bajar el archivo',
    dismiss: 'Descartarlo',
    fileName: 'cv-match-ilegible.json',
  },

  review: {
    title: 'Qué revisar',
    empty: 'No encontramos nada para corregir. El CV está listo para mandar.',
    emptyErrors: 'No hay errores. Lo que queda abajo son mejoras opcionales.',
    counts: (errors: number, warnings: number, suggestions: number) =>
      `${errors} ${errors === 1 ? 'error' : 'errores'} · ${warnings} ${warnings === 1 ? 'advertencia' : 'advertencias'} · ${suggestions} ${suggestions === 1 ? 'sugerencia' : 'sugerencias'}`,
  },

  versions: {
    selectorLabel: 'Qué CV estás viendo',
    base: 'CV base',
    forCompany: (company: string) => `Para ${company}`,
    create: 'Nueva versión para un aviso',
    remove: 'Borrar esta versión',
    newTitle: 'Nueva versión para un aviso',
    newSubtitle:
      'Tu CV base no se toca. En la versión cambiás cómo lo contás para este puesto: título, perfil, orden de habilidades y qué mostrar.',
    company: 'Empresa',
    role: 'Puesto',
    posting: 'Texto o link del aviso (opcional)',
    postingHint: 'Guardalo acá para tenerlo a mano mientras adaptás el CV.',
    createButton: 'Crear versión',
    cancel: 'Cancelar',
    removeTitle: 'Borrar la versión',
    removeBody: (company: string) =>
      `Se borra la versión para ${company}: el título y el perfil que escribiste para ese aviso, el orden de las habilidades, lo que ocultaste y su carta de presentación. Tus experiencias, estudios y datos siguen en el CV base.`,
    removeConfirm: 'Borrar versión',
    rule:
      'Una versión cambia cómo contás tu CV, no lo que dice. Puestos, fechas, números y datos de contacto se editan en el CV base, y el cambio llega a todas las versiones.',
    postingSection: 'El aviso',
    changed: 'Cambiado en esta versión',
    backToBase: 'Volver al CV base',
    sameAsBase: 'Igual que el CV base',
    headline: 'Título',
    summary: 'Perfil profesional',
    skills: 'Habilidades',
    skillsHint: 'Ordenalas para que lo que pide el aviso aparezca primero. Destildá las que no suman acá.',
    moveUp: (skill: string) => `Subir ${skill}`,
    moveDown: (skill: string) => `Bajar ${skill}`,
    show: 'Mostrar en esta versión',
    facts: 'Lo que el CV cuenta',
    factsHint: 'Elegí qué mostrar en esta versión. Para cambiar un dato, editalo en el CV base.',
    editBase: 'Editar en el CV base',
    rewriteBullets: 'Reescribir para este aviso',
    bulletsLabel: 'Qué hiciste, contado para este aviso (una línea por punto)',
    bulletsHint:
      'Podés cambiar las palabras, el orden y sacar puntos. Los números tienen que ser los mismos del CV base.',
    bulletsBlocked: (added: string[]) =>
      `No se usa todavía: ${added.length === 1 ? `el ${added[0]} no está` : `${added.join(', ')} no están`} en el CV base, y una versión no puede cambiar números. Mientras tanto se exportan las viñetas del CV base.`,
    empty: 'No cargaste nada en esta sección del CV base.',
  },

  posting: {
    empty: 'Pegá el texto del aviso y te mostramos qué palabras pide que tu CV no menciona.',
    nothing: 'No encontramos palabras para comparar en este texto.',
    summary: (covered: number, total: number) =>
      `Tu CV ya menciona ${covered} de las ${total} palabras que usa el aviso.`,
    missing: 'El aviso nombra y tu CV no:',
    missingHint:
      'Sumalas solo si es verdad. Usá las palabras del aviso para contar lo que ya hiciste, en el perfil o el título de esta versión.',
    allCovered: 'Tu CV menciona todas las palabras que usa el aviso.',
    covered: 'Ya lo menciona:',
    limit:
      'Comparamos palabras, no significados: si el aviso dice una cosa con otra palabra, puede aparecer como faltante.',
  },

  letter: {
    open: 'Carta de presentación',
    title: 'Carta de presentación',
    subtitle: 'La estructura y tus datos los ponemos nosotros. El párrafo del medio lo escribís vos.',
    autoLabel: 'Apertura (se arma sola con tus datos)',
    closingLabel: 'Cierre',
    bodyHint:
      'Por qué querés ESTE puesto en ESTA empresa, y qué de lo que hiciste le sirve. Dos o tres oraciones.',
    unwritten: 'Falta el párrafo del medio. Es el único que no podemos escribir por vos, y es el que se lee.',
    download: 'Descargar carta',
    inEnglish:
      'Esta carta sale en inglés, como el CV: la apertura y el cierre se arman con el CV traducido. El párrafo del medio escribilo en inglés. La carta en español queda guardada aparte.',
    recipientHint: (fallback: string) => `Si sabés el nombre, ponelo. Si no, queda '${fallback}'.`,
    building: 'Armando la carta...',
    noModel:
      'No usamos inteligencia artificial para escribir por vos. Una carta que suena bien pero no la escribiste se nota en la entrevista.',
  },

  import: {
    open: 'Importar CV existente',
    title: 'Importar tu CV actual',
    subtitle: 'Leemos el archivo acá, en tu navegador. No se sube a ningún lado.',
    pick: 'Elegí tu CV',
    formats: 'Formatos: .pdf y .docx',
    reading: 'Leyendo el archivo...',
    reviewHint:
      'Esto es lo que pudimos leer. Un CV no guarda su estructura por dentro, así que revisá antes de aplicar: destildá lo que esté mal y después corregí lo que haga falta en el formulario.',
    notFound: 'no lo encontramos',
    leftovers: 'Esto no supimos dónde ponerlo. Copialo a mano donde corresponda:',
    replaces:
      'Este CV ya tiene datos: lo que dejes tildado reemplaza lo que había en esa sección. Destildá lo que quieras conservar.',
    apply: 'Aplicar al CV',
    another: 'Probar con otro archivo',
    tryAnother: 'Elegir otro archivo',
    byHand: 'Cargar a mano',
    invalid:
      'Leímos algo de este archivo que no se puede guardar, así que no cambiamos nada de tu CV. Probá con otro archivo o cargá los datos a mano.',
  },

  translation: {
    languageLabel: 'Idioma del CV',
    spanish: 'Español',
    english: 'English',
    title: 'Traducción al inglés',
    textsTitle: 'Textos en inglés',
    subtitle:
      'Los datos (fechas, empresas, contacto) salen del CV en español. Acá solo se traduce lo que está escrito en palabras.',
    onDevice:
      'La traducción la hace tu navegador, en tu computadora. El CV no se manda a ningún lado.',
    draft:
      'Es un borrador: los puestos, habilidades e idiomas salen de un glosario y el resto lo traduce el navegador. Leelo entero antes de mandarlo.',
    checking: 'Fijándonos si tu navegador puede traducir...',
    unsupported:
      'Tu navegador no trae traductor. Funciona en Chrome o Edge de computadora (no en el celular). Igual podés escribir el inglés a mano en cada campo.',
    unavailable:
      'Tu navegador no puede traducir de español a inglés en esta computadora. Podés escribir el inglés a mano en cada campo.',
    translate: 'Traducir al inglés',
    translateRest: (count: number) => `Traducir lo que falta (${count})`,
    downloading: (percent: number) => `Tu navegador está bajando el traductor: ${percent}%`,
    running: (done: number, total: number) => `Traduciendo ${done} de ${total}...`,
    failed:
      'No se pudo traducir. Probá de nuevo; si sigue fallando, podés escribir el inglés a mano en cada campo.',
    progress: (translated: number, total: number) => `Traducido: ${translated} de ${total}.`,
    toReview: (count: number) => (count === 1 ? '1 para revisar.' : `${count} para revisar.`),
    allDone: 'Todo traducido.',
    suggestMarket:
      'Un CV en inglés suele ir afuera: en el mercado Internacional el CV sale sin foto ni datos personales.',
    useInternational: 'Usar mercado Internacional',
    onlyPending: 'Mostrar solo lo que falta o hay que revisar',
    nothingPending: 'No queda nada pendiente ni para revisar.',
    empty: 'Todavía no escribiste nada en el CV en español.',
    inSpanish: 'En español:',
    englishLabel: (field: string) => `${field} en inglés`,
    state: {
      missing: 'Sin traducir: se imprime en español.',
      changed: 'El español cambió desde que se tradujo: se imprime en español hasta que revises el inglés.',
    },
    review: {
      'title-not-in-glossary':
        'Este puesto no está en nuestro glosario: fijate que sea el nombre que se usa en inglés.',
      'numbers-changed': 'Los números no coinciden con el español.',
      'protected-term-lost': 'Puede que se haya traducido un nombre propio.',
    },
    field: {
      headline: 'Título',
      summary: 'Perfil profesional',
      role: (company: string) => (company ? `Puesto en ${company}` : 'Puesto'),
      bullet: (company: string) => (company ? `Punto de ${company}` : 'Punto'),
      education: 'Título de estudio',
      courseTitle: 'Curso',
      courseDetail: (title: string) => (title ? `Detalle de ${title}` : 'Detalle del curso'),
      skill: 'Habilidad',
      languageName: 'Idioma',
      languageLevel: (name: string) => (name ? `Nivel de ${name}` : 'Nivel'),
    },
    editSpanish: 'Editar el CV en español',
  },

  photo: {
    label: 'Foto',
    add: 'Subir foto',
    remove: 'Quitar foto',
    frameTitle: 'Encuadrá tu foto',
    frameHint: 'Movela arrastrando, con las flechas del teclado o con los botones, y usá la barra para acercar.',
    frame: 'Encuadre: movelo con las flechas',
    frameNote:
      'Buscá que la cara ocupe buena parte del círculo y quede un poco de aire arriba de la cabeza.',
    moveLeft: 'Mover la foto a la izquierda',
    moveUp: 'Mover la foto hacia arriba',
    moveDown: 'Mover la foto hacia abajo',
    moveRight: 'Mover la foto a la derecha',
    zoom: 'Acercar',
    use: 'Usar esta foto',
    saving: 'Guardando...',
    blockedByMarket: 'En este mercado el CV va sin foto, así que la carga está deshabilitada.',
    blockedByAts:
      'Con el filtro automático prendido la foto no se exporta: ningún lector la procesa.',
    keptNotExported:
      'Tu foto sigue guardada. Simplemente no entra en esta versión del CV; si volvés a Argentina, vuelve.',
  },
} as const
