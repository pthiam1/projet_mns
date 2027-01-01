import type { NewsItem, ProgramDomain, Representative } from '@/lib/supabase';

const now = Date.now();

export const LEGACY_SAMPLE_NEWS_TITLES = [
  'Grand meeting national à Dakar : le changement est en marche',
  "Plan d'urgence pour l'emploi des jeunes : 500 000 opportunités",
  'Tournée agricole dans la vallée : soutenir ceux qui nourrissent le pays',
  'Convention sur la santé publique : un dispensaire dans chaque quartier',
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'default-news-terrain',
    title: 'Le MNS sur le terrain',
    description:
      'Une séquence de proximité du mouvement, à la rencontre des habitants et de leurs préoccupations.',
    image_url: '/images/program/tahirou_sarr-president.png',
    video_url: '/images/actuality/ratisement_sur_le_terrain.mp4',
    published_at: new Date(now).toISOString(),
  },
  {
    id: 'default-news-programme',
    title: 'Les priorités du programme nationaliste',
    description:
      'Découvrez les propositions du MNS sur l’emploi, l’éducation, la santé, l’énergie et la souveraineté.',
    image_url: '/images/program/education.png',
    video_url: null,
    published_at: new Date(now - 86_400_000).toISOString(),
  },
  {
    id: 'default-news-energie',
    title: 'Faire de l’énergie solaire un levier de souveraineté',
    description:
      'Le programme propose davantage de transparence dans le secteur énergétique et le développement du solaire.',
    image_url: '/images/program/ingenieurs_solaires.png',
    video_url: null,
    published_at: new Date(now - 172_800_000).toISOString(),
  },
];

export const DEFAULT_PROGRAM_DOMAINS: ProgramDomain[] = [
  {
    id: 'default-immigration',
    title: 'Immigration et frontières',
    description:
      'Le programme propose de renforcer le suivi des séjours et du travail, de traiter les demandes d’asile et d’organiser les entrées sur le territoire.',
    image_url: '/images/program/immigration.png',
    display_order: 1,
    proposals: [
      'Renforcer le suivi des titres de séjour et des autorisations de travail.',
      'Examiner les demandes de droit d’asile et les motifs d’entrée sur le territoire.',
      'Définir un cadre annuel pour l’entrée de ressortissants étrangers.',
    ],
  },
  {
    id: 'default-securite',
    title: 'Sécurité intérieure',
    description:
      'Le MNS met en avant la fiabilité de l’état civil, la prévention de la fraude documentaire et la sécurité routière.',
    image_url: '/images/program/securite_interieur.png',
    display_order: 2,
    proposals: [
      'Auditer l’état civil et mieux sécuriser la délivrance des documents d’identité.',
      'Identifier les fraudes documentaires et en sanctionner les responsables.',
      'Recenser les zones accidentogènes et planifier leur aménagement.',
    ],
  },
  {
    id: 'default-finances',
    title: 'Finances publiques',
    description:
      'Les propositions portent sur la transparence des ressources publiques, l’accès aux services bancaires et le soutien aux entreprises locales.',
    image_url: '/images/program/finance_publique.png',
    display_order: 3,
    proposals: [
      'Mieux relier la gestion des ressources naturelles au Trésor public.',
      'Auditer les assurances et améliorer l’accès aux services bancaires.',
      'Associer les marchés publics à des projets utiles aux communautés.',
    ],
  },
  {
    id: 'default-emploi',
    title: 'Emploi et activité économique',
    description:
      'Le programme entend favoriser l’accès des Sénégalais à l’emploi et mieux organiser les activités commerciales et les services.',
    image_url: '/images/program/emploi.png',
    display_order: 4,
    proposals: [
      'Développer une priorité nationale d’accès aux stages et à l’emploi.',
      'Accompagner les commerçants ambulants par des espaces de proximité aménagés.',
      'Structurer les activités de lavage automobile et soutenir les entreprises locales.',
    ],
  },
  {
    id: 'default-securite-emploi',
    title: 'Protection de l’emploi',
    description:
      'Le MNS propose de renforcer les garanties au travail, l’accès équitable aux opportunités et la reconnaissance des métiers.',
    image_url: '/images/program/securite_emploi.png',
    display_order: 5,
    proposals: [
      'Formaliser les contrats de travail et améliorer la traçabilité des rémunérations.',
      'Renforcer l’accès à l’emploi des femmes et des personnes à mobilité réduite.',
      'Mieux encadrer les conditions de travail dans les secteurs portuaires et de service.',
    ],
  },
  {
    id: 'default-logement',
    title: 'Logement et foncier',
    description:
      'Les propositions visent à mieux connaître la détention foncière, faciliter l’accès au logement et améliorer les conditions de vie des agents publics.',
    image_url: '/images/program/logement_foncier.png',
    display_order: 6,
    proposals: [
      'Réaliser un audit général du foncier et clarifier les règles d’occupation.',
      'Développer des logements sociaux et faciliter l’accès à la location.',
      'Améliorer les logements et les transports des personnels en uniforme.',
    ],
  },
  {
    id: 'default-energie',
    title: 'Énergie et solaire',
    description:
      'Le programme défend plus de transparence dans le secteur électrique et une place accrue pour les énergies renouvelables.',
    image_url: '/images/program/ingenieurs_solaires.png',
    display_order: 7,
    proposals: [
      'Auditer la SENELEC et la facturation Woyofal.',
      'Rendre publics les éléments qui expliquent les ajustements tarifaires.',
      'Faciliter le recours à l’énergie solaire.',
    ],
  },
  {
    id: 'default-famille',
    title: 'Politique familiale',
    description:
      'Les propositions portent sur la protection de la santé familiale, les congés de maternité et un meilleur accompagnement des parents.',
    image_url: '/images/program/politique_familiale.png',
    display_order: 8,
    proposals: [
      'Adapter les congés de maternité aux situations médicales et aux grossesses multiples.',
      'Faciliter les démarches administratives liées à la séparation.',
      'Prévoir des garanties adaptées à la santé des parents et des enfants.',
    ],
  },
  {
    id: 'default-justice',
    title: 'Justice et réparation',
    description:
      'Le MNS propose de traiter les préjudices subis, d’auditer certaines décisions d’état civil et de développer des parcours de réinsertion.',
    image_url: '/images/program/palais_justice.png',
    display_order: 9,
    proposals: [
      'Créer un dispositif de réparation des injustices signalées entre 2000 et 2024.',
      'Auditer les jugements relatifs à l’état civil et à l’identité.',
      'Associer des coopératives communales à des projets agricoles de réinsertion.',
    ],
  },
  {
    id: 'default-sante',
    title: 'Santé',
    description:
      'Les priorités annoncées sont le renforcement des équipes soignantes, la qualité des services et une meilleure réponse aux urgences.',
    image_url: '/images/program/sante.png',
    display_order: 10,
    proposals: [
      'Recruter et valoriser les professionnels de santé.',
      'Renforcer les pharmacies hospitalières et les services d’urgence.',
      'Auditer les établissements et vérifier les qualifications professionnelles.',
    ],
  },
  {
    id: 'default-education',
    title: 'Éducation et formation',
    description:
      'Le programme souhaite renforcer le système éducatif, valoriser les langues et développer les compétences des jeunes.',
    image_url: '/images/program/enfants_en_classe.png',
    display_order: 11,
    proposals: [
      'Mieux intégrer les langues nationales dans l’éducation.',
      'Accompagner l’intégration des daaras dans le système éducatif.',
      'Repérer les talents du numérique et améliorer l’encadrement des crèches.',
    ],
  },
  {
    id: 'default-diplomatie',
    title: 'Politique extérieure',
    description:
      'Les propositions visent à améliorer l’accompagnement consulaire et l’assistance aux Sénégalais établis à l’étranger.',
    image_url: '/images/program/politique_etrangere.png',
    display_order: 12,
    proposals: [
      'Créer des dispositifs d’assistance juridique dans les ambassades.',
      'Mettre en place un fonds de solidarité pour les situations d’urgence.',
      'Réorganiser les services diplomatiques et consulaires.',
    ],
  },
  {
    id: 'default-agriculture',
    title: 'Agriculture et réinsertion',
    description:
      'Le programme propose de relier les centres pénitentiaires et les coopératives communales à des activités agricoles durables et inclusives.',
    image_url: '/images/program/agriculture.png',
    display_order: 13,
    proposals: [
      'Intégrer des coopératives communales aux projets agricoles en milieu pénitentiaire.',
      'Faire de ces activités un levier d’agriculture durable et de réinsertion.',
    ],
  },
];

export const DEFAULT_REPRESENTATIVES: Representative[] = [
  {
    id: 'default-president',
    name: 'Tahirou Sarr',
    role: 'Fondateur et président du Mouvement Nationaliste Sénégalais',
    description:
      'Le mouvement, fondé et dirigé par Tahirou Sarr, place les intérêts nationaux et la souveraineté du Sénégal au cœur de son projet.',
    image_url: '/images/program/tahirou_sarr-president.png',
    display_order: 1,
  },
];
