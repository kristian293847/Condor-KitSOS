import { SupportedLanguage } from '../../i18n';

export type ProGuideCategory =
  | 'survival'
  | 'knots'
  | 'water'
  | 'shelter_fire'
  | 'flora_fauna'
  | 'translator';

export interface ProGuideModule {
  id: string;
  tier: 'pro';
  category: ProGuideCategory;
  regionAware?: boolean;
  title: Record<SupportedLanguage, string>;
  summary: Record<SupportedLanguage, string>;
  placeholderItems: Array<{
    heading: Record<SupportedLanguage, string>;
    detail: Record<SupportedLanguage, string>;
  }>;
}

/**
 * Contenido Pro aislado en src/data/pro/.
 * El acceso en UI se controla exclusivamente mediante useEntitlement().
 */
export const PRO_GUIDE_MODULES: ProGuideModule[] = [
  {
    id: 'pro-survival-complete',
    tier: 'pro',
    category: 'survival',
    title: {
      es: 'Guía Completa de Supervivencia',
      en: 'Complete Survival Manual',
      pt: 'Guia Completo de Sobrevivência',
      fr: 'Guide Complet de Survie',
    },
    summary: {
      es: 'Protocolos por ecosistema: montaña, selva, desierto y zonas costeras.',
      en: 'Protocols by ecosystem: mountain, jungle, desert, and coastal zones.',
      pt: 'Protocolos por ecossistema: montanha, selva, deserto e costa.',
      fr: 'Protocoles par écosystème : montagne, jungle, désert et littoral.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'Regla de los 3 y priorización',
          en: 'Rule of Threes & Prioritization',
          pt: 'Regra dos 3 e priorização',
          fr: 'Règle des 3 et priorisation',
        },
        detail: {
          es: 'Módulo listo para incorporar protocolos completos por entorno.',
          en: 'Module ready for full environment-specific protocols.',
          pt: 'Módulo pronto para protocolos completos por ambiente.',
          fr: 'Module prêt pour les protocoles complets par environnement.',
        },
      },
    ],
  },
  {
    id: 'pro-knots',
    tier: 'pro',
    category: 'knots',
    title: {
      es: 'Nudos y Amarres de Campo',
      en: 'Field Knots & Lashings',
      pt: 'Nós e Amarrações de Campo',
      fr: 'Nœuds et Brêlages de Terrain',
    },
    summary: {
      es: 'As de guía, ballestrinque, nudo ocho y amarres para refugio y carga.',
      en: 'Bowline, clove hitch, figure-eight, and shelter lashings.',
      pt: 'Lais de guia, volta do fiel, nó oito e amarrações de abrigo.',
      fr: 'Nœud de chaise, cabestan, huit et brêlages d’abri.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'As de guía y nudo de ocho',
          en: 'Bowline & Figure-Eight',
          pt: 'Lais de guia e nó de oito',
          fr: 'Nœud de chaise et nœud en huit',
        },
        detail: {
          es: 'Espacio listo para pasos ilustrados vectoriales offline.',
          en: 'Ready for offline vector step-by-step diagrams.',
          pt: 'Espaço pronto para diagramas vetoriais passo a passo.',
          fr: 'Prêt pour les schémas vectoriels étape par étape.',
        },
      },
    ],
  },
  {
    id: 'pro-water',
    tier: 'pro',
    category: 'water',
    title: {
      es: 'Purificación y Obtención de Agua',
      en: 'Water Purification & Sourcing',
      pt: 'Purificação e Obtenção de Água',
      fr: 'Purification et Collecte d’Eau',
    },
    summary: {
      es: 'Filtración por capas, hervido por altitud, SODIS y recolección de rocío.',
      en: 'Layered filtration, altitude boiling times, SODIS, and dew collection.',
      pt: 'Filtração por camadas, fervura por altitude, SODIS e coleta de orvalho.',
      fr: 'Filtration par couches, ébullition selon l’altitude, SODIS et rosée.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'Métodos térmicos y filtración',
          en: 'Thermal & Filtration Methods',
          pt: 'Métodos térmicos e filtração',
          fr: 'Méthodes thermiques et filtration',
        },
        detail: {
          es: 'Espacio listo para tablas de hervido y dosificación.',
          en: 'Ready for boiling tables and purification dosing.',
          pt: 'Espaço pronto para tabelas de fervura e dosagem.',
          fr: 'Prêt pour les tableaux d’ébullition et dosage.',
        },
      },
    ],
  },
  {
    id: 'pro-shelter-fire',
    tier: 'pro',
    category: 'shelter_fire',
    title: {
      es: 'Refugio y Fuego',
      en: 'Shelter & Firecraft',
      pt: 'Abrigo e Fogo',
      fr: 'Abri et Feu',
    },
    summary: {
      es: 'Aislamiento térmico del suelo, refugios de emergencia y encendido sin fósforos.',
      en: 'Ground insulation, emergency shelters, and ignition techniques.',
      pt: 'Isolamento térmico do solo, abrigos de emergência e técnicas de ignição.',
      fr: 'Isolation du sol, abris d’urgence et techniques d’allumage.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'Selección de terreno y yesca',
          en: 'Site Selection & Tinder',
          pt: 'Seleção de terreno e isca',
          fr: 'Choix du site et amadou',
        },
        detail: {
          es: 'Espacio listo para planos de refugios y estructuras de fuego.',
          en: 'Ready for shelter layouts and fire-lay guides.',
          pt: 'Espaço pronto para modelos de abrigos e fogueiras.',
          fr: 'Prêt pour les plans d’abris et montages de feu.',
        },
      },
    ],
  },
  {
    id: 'pro-flora-fauna',
    tier: 'pro',
    category: 'flora_fauna',
    regionAware: true,
    title: {
      es: 'Flora y Fauna Peligrosa',
      en: 'Dangerous Flora & Fauna',
      pt: 'Flora e Fauna Perigosa',
      fr: 'Flore et Faune Dangereuses',
    },
    summary: {
      es: 'Identificación y actuación ante especies venenosas filtradas por tu región en América.',
      en: 'Identification and response for venomous species filtered by your region in the Americas.',
      pt: 'Identificação e conduta para espécies peçonhentas filtradas pela sua região.',
      fr: 'Identification et conduite face aux espèces dangereuses filtrées par région.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'Filtro regional automático',
          en: 'Automatic Regional Filter',
          pt: 'Filtro regional automático',
          fr: 'Filtre régional automatique',
        },
        detail: {
          es: 'Vinculado a config_paises.json (Norte, Centro, Caribe y Sudamérica).',
          en: 'Linked to config_paises.json (North, Central, Caribbean, and South America).',
          pt: 'Vinculado a config_paises.json (América do Norte, Central, Caribe e Sul).',
          fr: 'Lié à config_paises.json (Amériques du Nord, Centrale, Caraïbes et Sud).',
        },
      },
    ],
  },
  {
    id: 'pro-translator',
    tier: 'pro',
    category: 'translator',
    regionAware: true,
    title: {
      es: 'Traductor de Emergencia Offline',
      en: 'Offline Emergency Translator',
      pt: 'Tradutor de Emergência Offline',
      fr: 'Traducteur d’Urgence Hors Ligne',
    },
    summary: {
      es: 'Frases críticas médicas y de rescate en ES, EN, PT y FR sin conexión.',
      en: 'Critical medical and rescue phrases in ES, EN, PT, and FR offline.',
      pt: 'Frases críticas médicas e de resgate em ES, EN, PT e FR sem internet.',
      fr: 'Phrases critiques médicales et de secours en ES, EN, PT et FR hors ligne.',
    },
    placeholderItems: [
      {
        heading: {
          es: 'Frases rápidas de auxilio',
          en: 'Quick Aid Phrases',
          pt: 'Frases rápidas de socorro',
          fr: 'Phrases rapides de secours',
        },
        detail: {
          es: 'ES: Necesito un médico | EN: I need a doctor | PT: Preciso de um médico | FR: J’ai besoin d’un médecin',
          en: 'EN: I need a doctor | ES: Necesito un médico | PT: Preciso de um médico | FR: J’ai besoin d’un médecin',
          pt: 'PT: Preciso de um médico | ES: Necesito un médico | EN: I need a doctor | FR: J’ai besoin d’un médecin',
          fr: 'FR: J’ai besoin d’un médecin | ES: Necesito un médico | EN: I need a doctor | PT: Preciso de um médico',
        },
      },
    ],
  },
];
