// ============================================================
// Content Data — Home Page
// All text content exactly from the Figma design
// ============================================================

const img = (name) => `${import.meta.env.BASE_URL}images/${name}`
const vid = (name) => `${import.meta.env.BASE_URL}video/${name}`

export const videos = {
  hero: vid('Banner-Hero-Desktop.mp4'),
}

export const images = {
  logoIcon: img('brand/icon.svg'),
  logoText: img('brand/leben.svg'),
  logoBest: img('brand/sello.png'),
  sello5: img('brand/sello-5.svg'),
  sello4: img('brand/sello4.png'),
  sello10: img('brand/logo-isotipo.webp'),
  sello11: img('brand/sello11.png'),
  avatarHerman: img('home/avatar-herman.jpg'),
  avatarFernanda: img('home/avatar-fernanda.jpg'),
  avatarMaximiliano: img('home/avatar-maximiliano.jpg'),
  ctaSection: img('home/Mesa de trabajo.jpg'),
  star: img('icons/star.svg'),
  starHalf: img('icons/star-half.svg'),
  share: img('icons/share.svg'),
  starSmall: img('icons/star-small.svg'),
  shareSmall: img('icons/share-small.svg'),
  starHalfSmall: img('icons/star-half-small.svg'),
  arrowRight: img('icons/arrow-right.svg'),
  line: img('icons/line.svg'),
  pareja: img('home/pareja.png'),
  bgLogo: img('home/hoja.png'),
  proyectosHero: img('proyectos/proyectos-hero.jpg'),
  proyectosCta: img('proyectos/proyectos-cta.jpg'),
  bgLogin: img('Fondo_cotizar.jpg'),
  user: img('icons/user.svg'),
  mapPin: img('icons/map-pin.svg'),
  building: img('icons/building.svg'),
}

export const heroContent = {
  title: 'Creando espacios donde lo cotidiano se vuelve extraordinario',
}

export const diferenciadores = [
  { image: 'sello5', text: 'Certificados <b>6 años consecutivos</b> como una de las mejores inmobiliarias para vivir.' },
  { image: 'sello4', text: '<b>Top-4 Chile y Top-9 Latinoamérica</b> 2025 en satisfacción y acompañamiento al cliente.' },
  { image: 'sello11', text: 'Certificados por la CChC con el <b>Sello PRO</b>, respaldando nuestros estándares de sostenibilidad.' },
  { image: 'sello10', text: 'Proyectos con <b>Certificación Energética</b> con beneficios crediticios y ahorro en energía.' },
]

export const searchFilters = {
  title1: 'Descubre',
  title2: ' nuestros proyectos',
}

export const testimonials = {
  title: 'Nuestros propios clientes nos avalan',
}

export const projectOfMonthContent = {
  title: 'María Gracia en ',
  titleHighlight: 'Leben',
  text: 'La creadora de contenido y conductora María Gracia Subercaseaux visitó junto a su marido Waldemar Méndez nuestro proyecto INN en Puerto Varas y quedó maravillada con sus espacios interiores, terminaciones, diseño y la calidez de los ambientes. Una visita muy especial que nos permite mostrar cómo este edificio no solo propone departamentos frente al lago, sino una nueva forma de disfrutar el sur con sofisticación. ',
  photo: img('inn/RAPC_EXT_Elevacioen-Tarde_Media16.jpg'),
  video: vid('maria gracia.mp4'),
  buttonText: 'Ver proyecto INN',
  buttonLink: '/proyectos/inn',
}

export const videosContent = {
  monthLabel: 'Proyecto destacado del mes',
  gallery: {
    title: 'Proyectos Leben',
    subtitle: 'Espacios que transforman la forma de vivir.',
    buttonText: 'Ver todos los proyectos',
  },
}

export const footerContent = {
  legal: 'La promoción se encuentra adscrita en las Bases de promoción protocolizadas con fecha 3 de diciembre de 2025 en la 45° Notaría de Santiago de don Juan Ignacio San Martín Schrüder, Repertorio N° 17917-2025. Las ilustraciones fueron elaboradas con fines ilustrativos y no constituyen necesariamente una representación exacta de la realidad. Su objetivo es mostrar una caracterización general del proyecto y las prestaciones de la departamento al momento de comprar. Ventas sujeto a confirmación con área de ventas. Esta información es virtud de lo señalado en la Ley 19.496 y según la resolución exenta N° 10.408 del 16 de julio de 2013.',
  address: {
    street: 'Dr. Manuel Barros Borgoño 386 ',
    city: 'Providencia, Santiago, Chile',
  },
  schedule: ['Lun a Vie: 09:00 a 14:00 hrs ', 'y 15:00 a 18:00 hrs'],
  phone: '+569 9129 7804',
  email: 'info@ileben.cl',
  social: ['facebook', 'instagram', 'linkedin'],
  socialLinks: {
    facebook: 'https://www.facebook.com/inmobiliarialeben',
    instagram: 'https://www.instagram.com/inmobiliarialeben',
    linkedin: 'https://www.linkedin.com/company/ileben/posts/?feedView=all',
  },
  copyright: '© 2024 Leben. Todos los derechos reservados.',
}

// ============================================================
// Proyectos Page Data
// ============================================================

export const proyectosHero = {
  eyebrow: 'EXCLUSIVIDAD & DISEÑO',
  title: 'ENCUENTRA TU NUEVO HOGAR',
  subtitle: 'Creando espacios donde lo cotidiano se vuelve extraordinario. Proyectos de alta gama integrados armónicamente en el sur y centro de Chile.',
  ctaText: 'Contactar Asesor',
}

export const valueProps = {
  eyebrow: 'El Respaldo de Elegir Leben',
  title: 'Comprometidos con los más altos estándares de calidad e innovación constructiva',
  items: [
    { num: '01', title: '6 años certificados', text: 'Lideramos en satisfacción con garantías extendidas y una postventa dedicada y personalizada para proteger tu inversión.' },
    { num: '02', title: '4tos en Chile por calidad', text: 'Reconocidos consistentemente dentro del top nacional gracias a estrictas auditorías técnicas y constructivas.' },
    { num: '03', title: 'Eficiencia Energética CEV MINVU', text: 'Diseños sustentables de última generación con calificación oficial para asegurar un consumo responsable y confort térmico superior.' },
  ],
}

export const proyectosCta = {
  eyebrow: 'Planifica tu Futuro',
  title: 'Agenda tu visita hoy mismo',
  subtitle: 'Déjanos tu correo electrónico y un asesor experto se pondrá en contacto contigo para coordinar una reunión exclusiva.',
  inputPlaceholder: 'ejemplo@correo.cl',
  buttonText: 'Enviar Solicitud',
}
