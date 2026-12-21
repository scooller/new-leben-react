// ============================================================
// Invest Page Fallback Data — aligned with Figma "Invest" (node 2448:4)
// Overridden dynamically at runtime by GET /api/v1/pages/invest
// ============================================================

const img = (name) => `${import.meta.env.BASE_URL}images/invest/${name}`

export const investData = {
  // --- Hero Section ---
  hero: {
    title: 'Compra sin iva',
    titleItalic: 'depto de inversión sin pie*',
    subtitle:
      'Compra sin pie es solo para créditos con 90% de aprobación.\nEn Leben Invest tu inversión es segura.',
    ctaText: 'Quiero invertir',
    ctaHref: '#formulario',
    secondaryCtaText: 'Contáctenos para revisar los proyectos.',
    secondaryCtaHref: '#formulario',
    backgroundImage: img('hero-bg.jpg'),
  },

  // --- Stats Strip ---
  stats: [
    {
      eyebrow: 'OPCIONES DE INVERSIÓN',
      title: 'Te ayudamos con el Pie',
      footnote: null,
    },
    {
      eyebrow: 'UNIDADES DISPONIBLES',
      title: 'Proyectos entrega inmediata y futura',
      footnote: null,
    },
    {
      eyebrow: 'SELLO LEBEN',
      title: 'Asesoría personalizada',
      footnote: null,
    },
    {
      eyebrow: 'FINANCIAMIENTO',
      title: '60 Cuotas',
      footnote: 'Sin interés directo con Leben',
    },
  ],

  // --- Value Prop Section ---
  valueProp: {
    eyebrow: 'OPORTUNIDAD ÚNICA',
    title: 'Las <span class="text-danger fw-bold">mejores promociones</span> para hacer la inversión de tu vida',
    description:
      'Leben Invest es el área de Inversiones de Leben, con condiciones y beneficios exclusivos para inversionistas como tú.',
    prompt: '¿Por qué invertir con Leben Invest?',
    image: img('value-prop.gif'),
    items: [
      {
        title: 'Te ayudamos con el 10% de tu Pie.',
        footnote: null,
      },
      {
        title: 'El resto págalo hasta 60 cuotas sin interés.',
        footnote: null,
      },
      {
        title: 'Arriendo garantizado* hasta 36 meses.',
        footnote: '*Exclusivo para proyectos en la región metropolitana.',
      },
    ],
  },

  // --- Lead Form Section ---
  leadForm: {
    title: '¿Listo para invertir en un depto sin pie?',
    subtitle: 'Completa tus datos para comenzar a explorar opciones',
    rentOptions: [
      'Menos de $1.000.000',
      'Entre $1.000.000 y $1.800.000',
      'Entre $1.800.000 y $2.500.000',
      'Entre $2.500.000 y $3.500.000',
      'Sobre $3.500.000',
    ],
    submitText: 'Enviar',
  },

  // --- Expert Advisory Section ---
  advisory: {
    eyebrow: 'SOPORTE PROFESIONAL',
    title: 'Asesoría experta para decisiones inteligentes',
    description:
      'Invertir en propiedades no tiene que ser estresante. Nuestro equipo multidisciplinario evalúa constantemente las tendencias de mercado en Chile para entregarte alternativas sólidas y de bajo riesgo.',
    image: img('advisory.png'),
    cards: [
      {
        title: 'Expertos en Análisis Financiero',
        description:
          'Nuestro equipo no solo evalúa proyectos, sino que también optimiza las decisiones de inversión en función de tus objetivos.',
      },
      {
        title: 'Asesoramiento Integral',
        description:
          'Desde la selección del inmueble hasta la administración del arriendo, ofrecemos un servicio llave en mano que reduce tu carga operativa y maximiza tu retorno.',
      },
      {
        title: 'Acceso a Proyectos Exclusivos',
        description:
          'Trabajamos con desarrolladores que ofrecen propiedades con alta demanda de arriendo y excelente proyección de valorización.',
      },
      {
        title: 'Simplicidad y Eficiencia',
        description:
          'Nos encargamos de todos los detalles para que tu experiencia sea fluida, desde la compra hasta la generación de ingresos pasivos.',
      },
    ],
  },

  // --- Smart Section (Dark CTA Callout) ---
  smartBanner: {
    eyebrow: 'Tranquilidad Total',
    title: 'Tu nuevo depto con<br /><span class="text-danger">SIN PIE y ARRIENDO<br />GARANTIZADO*</span>',
    disclaimer:
      '* COMPRA SIN PIE ES SOLO PARA CRÉDITOS CON 90% DE APROBACIÓN. EXCLUSIVO PARA PROYECTOS EN LA REGIÓN METROPOLITANA.',
    description:
      'Invertir nunca fue tan fácil: deptos. con opción 0 pie y pago en 60 cuotas. Tú recibes el arriendo desde el primer día.',
    ctaText: 'QUIERO ASESORARME AHORA',
    image: img('smart-banner.jpg'),
  },

  // --- Investment Process Section (3 stacked cards) ---
  process: {
    title: 'Te ayudamos a invertir sin complicarte',
    subtitle: 'Nuestro proceso de inversión está diseñado para que cada paso sea eficiente y muy claro.',
    steps: [
      {
        title: 'Asesoría experta y personalizada',
        description:
          'Te acompañamos en cada etapa de tu inversión para que tomes decisiones informadas y estratégicas. Analizamos tu capacidad de ahorro y proyección financiera para definir cuánto capital necesitas y cuántas propiedades puedes adquirir según tus objetivos. Además, evaluamos indicadores clave de rentabilidad como el Cap Rate y te guiamos para optimizar aspectos tributarios fundamentales, incluyendo el IVA inmobiliario.',
        image: img('step-1.jpg'),
      },
      {
        title: 'Acceso a proyectos exclusivos',
        description:
          'Ponemos a tu disposición una selección de propiedades pensadas para maximizar tu patrimonio y rentabilidad a largo plazo. Accede a alternativas que cumplen con las características de vivienda DFL-2, permitiéndote aprovechar importantes beneficios tributarios mientras construyes o haces crecer tu cartera de inversión inmobiliaria con total respaldo.',
        image: img('step-2.jpg'),
      },
      {
        title: 'Gestión de crédito hipotecario',
        description:
          'Simplificamos el proceso de financiamiento para que inviertas con claridad y seguridad. Te orientamos desde el inicio, explicándote qué implica asumir un crédito hipotecario, cómo incide la tasa de interés y cuáles son los requisitos para calificar. Además, te ayudamos a estructurar tu financiamiento para aprovechar beneficios tributarios clave como el artículo 55 bis, optimizando así el costo real de tu inversión.',
        image: img('step-3.jpg'),
      },
    ],
  },
}
