import { SupportedLanguage } from '../../i18n';

export interface GuideItem {
  id: string;
  tier: 'free';
  category: 'first_aid' | 'checklist';
  title: Record<SupportedLanguage, string>;
  summary: Record<SupportedLanguage, string>;
  sections: Array<{
    heading: Record<SupportedLanguage, string>;
    body: Record<SupportedLanguage, string>;
  }>;
}

export interface ChecklistItem {
  id: string;
  label: Record<SupportedLanguage, string>;
  category: 'water' | 'shelter' | 'medical' | 'tools' | 'navigation';
}

export const FREE_GUIDES: GuideItem[] = [
  {
    id: 'first-aid-basic',
    tier: 'free',
    category: 'first_aid',
    title: {
      es: 'Primeros Auxilios Básicos',
      en: 'Basic First Aid',
      pt: 'Primeiros Socorros Básicos',
      fr: 'Premiers Secours de Base',
    },
    summary: {
      es: 'Protocolos esenciales: evaluación inicial, control de hemorragias, quemaduras e hipotermia.',
      en: 'Essential protocols: initial assessment, bleeding control, burns, and hypothermia.',
      pt: 'Protocolos essenciais: avaliação inicial, controle de hemorragias, queimaduras e hipotermia.',
      fr: 'Protocoles essentiels : évaluation initiale, contrôle des hémorragies, brûlures et hypothermie.',
    },
    sections: [
      {
        heading: {
          es: '1. Control de hemorragias',
          en: '1. Bleeding Control',
          pt: '1. Controle de hemorragias',
          fr: '1. Contrôle des hémorragies',
        },
        body: {
          es: 'Aplica presión directa y firme sobre la herida con una gasa o tela limpia. Eleva la extremidad si no hay sospecha de fractura. (Espacio listo para protocolo ampliado).',
          en: 'Apply firm direct pressure on the wound using clean gauze or cloth. Elevate the limb if no fracture is suspected. (Ready for expanded protocol).',
          pt: 'Aplique pressão direta e firme sobre o ferimento com gaze ou pano limpo. Eleve o membro se não houver suspeita de fratura. (Espaço pronto para protocolo completo).',
          fr: 'Appliquez une pression directe et ferme sur la plaie avec une compresse propre. Surélevez le membre en absence de fracture. (Prêt pour protocole détaillé).',
        },
      },
      {
        heading: {
          es: '2. Hipotermia y golpe de calor',
          en: '2. Hypothermia & Heat Stroke',
          pt: '2. Hipotermia e insolação',
          fr: '2. Hypothermie et coup de chaleur',
        },
        body: {
          es: 'Aísla a la persona del suelo húmedo o del sol directo según el caso. Rehidrata en pequeños sorbos si está consciente. (Espacio listo para protocolo ampliado).',
          en: 'Insulate the person from wet ground or direct sun as appropriate. Rehydrate in small sips if conscious. (Ready for expanded protocol).',
          pt: 'Isole a pessoa do solo úmido ou do sol direto conforme o caso. Hidrate em pequenos goles se estiver consciente. (Espaço pronto para protocolo completo).',
          fr: 'Isolez la personne du sol humide ou du soleil direct selon le cas. Réhydratez par petites gorgées si consciente. (Prêt pour protocole détaillé).',
        },
      },
    ],
  },
];

export const EMERGENCY_CHECKLIST: ChecklistItem[] = [
  {
    id: 'water-3l',
    category: 'water',
    label: {
      es: 'Agua potable (mínimo 3 L por persona)',
      en: 'Drinking water (at least 3 L / 1 gal per person)',
      pt: 'Água potável (mínimo 3 L por pessoa)',
      fr: 'Eau potable (au moins 3 L par personne)',
    },
  },
  {
    id: 'water-filter',
    category: 'water',
    label: {
      es: 'Filtro portátil o pastillas potabilizadoras',
      en: 'Portable water filter or purification tablets',
      pt: 'Filtro portátil ou pastilhas purificadoras',
      fr: 'Filtre portable ou pastilles purificatrices',
    },
  },
  {
    id: 'thermal-blanket',
    category: 'shelter',
    label: {
      es: 'Manta térmica de emergencia',
      en: 'Emergency thermal blanket',
      pt: 'Manta térmica de emergência',
      fr: 'Couverture de survie thermique',
    },
  },
  {
    id: 'first-aid-kit',
    category: 'medical',
    label: {
      es: 'Botiquín compacto (gasas, antiséptico, vendas)',
      en: 'Compact first aid kit (gauze, antiseptic, bandages)',
      pt: 'Kit de primeiros socorros compacto',
      fr: 'Trousse de premiers secours compacte',
    },
  },
  {
    id: 'knife-multitool',
    category: 'tools',
    label: {
      es: 'Navaja o multiherramienta y cuerda paracord',
      en: 'Knife or multitool and paracord',
      pt: 'Canivete ou multiferramenta e corda paracord',
      fr: 'Couteau ou outil multifonction et paracorde',
    },
  },
  {
    id: 'fire-starter',
    category: 'tools',
    label: {
      es: 'Encendedor impermeable / ferrocerio',
      en: 'Waterproof lighter / ferro rod',
      pt: 'Isqueiro à prova de água / pederneira',
      fr: 'Briquet étanche / pierre à feu',
    },
  },
  {
    id: 'whistle-light',
    category: 'navigation',
    label: {
      es: 'Linterna frontal, silbato físico y batería externa',
      en: 'Headlamp, physical whistle, and power bank',
      pt: 'Lanterna de cabeça, apito físico e bateria externa',
      fr: 'Lampe frontale, sifflet physique et batterie externe',
    },
  },
];
