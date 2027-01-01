/*
  Seed the MNS public content with the supplied program, local media paths,
  default news cards, and the known party representative.
*/

ALTER TABLE program_domains
  ADD COLUMN IF NOT EXISTS proposals text[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS representatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  description text NOT NULL,
  image_url text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE representatives ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON representatives TO anon, authenticated;

DROP POLICY IF EXISTS "representatives_public_read" ON representatives;
CREATE POLICY "representatives_public_read" ON representatives
FOR SELECT TO anon, authenticated USING (true);

DELETE FROM news
WHERE title IN (
  'Grand meeting national à Dakar : le changement est en marche',
  'Plan d''urgence pour l''emploi des jeunes : 500 000 opportunités',
  'Tournée agricole dans la vallée : soutenir ceux qui nourrissent le pays',
  'Convention sur la santé publique : un dispensaire dans chaque quartier'
);

DELETE FROM program_domains
WHERE title IN (
  'Éducation',
  'Emploi des jeunes',
  'Agriculture et souveraineté alimentaire',
  'Énergie solaire',
  'Santé pour tous',
  'Femmes et famille',
  'Commerce et économie locale',
  'Finances publiques et bonne gouvernance'
);

INSERT INTO program_domains (title, description, image_url, display_order, proposals)
SELECT seed.title, seed.description, seed.image_url, seed.display_order, seed.proposals
FROM (VALUES
  (
    'Immigration et frontières',
    'Le programme propose de renforcer le suivi des séjours et du travail, de traiter les demandes d’asile et d’organiser les entrées sur le territoire.',
    '/images/program/immigration.png',
    1,
    ARRAY[
      'Renforcer le suivi des titres de séjour et des autorisations de travail.',
      'Examiner les demandes de droit d’asile et les motifs d’entrée sur le territoire.',
      'Définir un cadre annuel pour l’entrée de ressortissants étrangers.'
    ]::text[]
  ),
  (
    'Sécurité intérieure',
    'Le MNS met en avant la fiabilité de l’état civil, la prévention de la fraude documentaire et la sécurité routière.',
    '/images/program/securite_interieur.png',
    2,
    ARRAY[
      'Auditer l’état civil et mieux sécuriser la délivrance des documents d’identité.',
      'Identifier les fraudes documentaires et en sanctionner les responsables.',
      'Recenser les zones accidentogènes et planifier leur aménagement.'
    ]::text[]
  ),
  (
    'Finances publiques',
    'Les propositions portent sur la transparence des ressources publiques, l’accès aux services bancaires et le soutien aux entreprises locales.',
    '/images/program/finance_publique.png',
    3,
    ARRAY[
      'Mieux relier la gestion des ressources naturelles au Trésor public.',
      'Auditer les assurances et améliorer l’accès aux services bancaires.',
      'Associer les marchés publics à des projets utiles aux communautés.'
    ]::text[]
  ),
  (
    'Emploi et activité économique',
    'Le programme entend favoriser l’accès des Sénégalais à l’emploi et mieux organiser les activités commerciales et les services.',
    '/images/program/emploi.png',
    4,
    ARRAY[
      'Développer une priorité nationale d’accès aux stages et à l’emploi.',
      'Accompagner les commerçants ambulants par des espaces de proximité aménagés.',
      'Structurer les activités de lavage automobile et soutenir les entreprises locales.'
    ]::text[]
  ),
  (
    'Protection de l’emploi',
    'Le MNS propose de renforcer les garanties au travail, l’accès équitable aux opportunités et la reconnaissance des métiers.',
    '/images/program/securite_emploi.png',
    5,
    ARRAY[
      'Formaliser les contrats de travail et améliorer la traçabilité des rémunérations.',
      'Renforcer l’accès à l’emploi des femmes et des personnes à mobilité réduite.',
      'Mieux encadrer les conditions de travail dans les secteurs portuaires et de service.'
    ]::text[]
  ),
  (
    'Logement et foncier',
    'Les propositions visent à mieux connaître la détention foncière, faciliter l’accès au logement et améliorer les conditions de vie des agents publics.',
    '/images/program/logement_foncier.png',
    6,
    ARRAY[
      'Réaliser un audit général du foncier et clarifier les règles d’occupation.',
      'Développer des logements sociaux et faciliter l’accès à la location.',
      'Améliorer les logements et les transports des personnels en uniforme.'
    ]::text[]
  ),
  (
    'Énergie et solaire',
    'Le programme défend plus de transparence dans le secteur électrique et une place accrue pour les énergies renouvelables.',
    '/images/program/ingenieurs_solaires.png',
    7,
    ARRAY[
      'Auditer la SENELEC et la facturation Woyofal.',
      'Rendre publics les éléments qui expliquent les ajustements tarifaires.',
      'Faciliter le recours à l’énergie solaire.'
    ]::text[]
  ),
  (
    'Politique familiale',
    'Les propositions portent sur la protection de la santé familiale, les congés de maternité et un meilleur accompagnement des parents.',
    '/images/program/politique_familiale.png',
    8,
    ARRAY[
      'Adapter les congés de maternité aux situations médicales et aux grossesses multiples.',
      'Faciliter les démarches administratives liées à la séparation.',
      'Prévoir des garanties adaptées à la santé des parents et des enfants.'
    ]::text[]
  ),
  (
    'Justice et réparation',
    'Le MNS propose de traiter les préjudices subis, d’auditer certaines décisions d’état civil et de développer des parcours de réinsertion.',
    '/images/program/palais_justice.png',
    9,
    ARRAY[
      'Créer un dispositif de réparation des injustices signalées entre 2000 et 2024.',
      'Auditer les jugements relatifs à l’état civil et à l’identité.',
      'Associer des coopératives communales à des projets agricoles de réinsertion.'
    ]::text[]
  ),
  (
    'Santé',
    'Les priorités annoncées sont le renforcement des équipes soignantes, la qualité des services et une meilleure réponse aux urgences.',
    '/images/program/sante.png',
    10,
    ARRAY[
      'Recruter et valoriser les professionnels de santé.',
      'Renforcer les pharmacies hospitalières et les services d’urgence.',
      'Auditer les établissements et vérifier les qualifications professionnelles.'
    ]::text[]
  ),
  (
    'Éducation et formation',
    'Le programme souhaite renforcer le système éducatif, valoriser les langues et développer les compétences des jeunes.',
    '/images/program/enfants_en_classe.png',
    11,
    ARRAY[
      'Mieux intégrer les langues nationales dans l’éducation.',
      'Accompagner l’intégration des daaras dans le système éducatif.',
      'Repérer les talents du numérique et améliorer l’encadrement des crèches.'
    ]::text[]
  ),
  (
    'Politique extérieure',
    'Les propositions visent à améliorer l’accompagnement consulaire et l’assistance aux Sénégalais établis à l’étranger.',
    '/images/program/politique_etrangere.png',
    12,
    ARRAY[
      'Créer des dispositifs d’assistance juridique dans les ambassades.',
      'Mettre en place un fonds de solidarité pour les situations d’urgence.',
      'Réorganiser les services diplomatiques et consulaires.'
    ]::text[]
  )
) AS seed(title, description, image_url, display_order, proposals)
WHERE NOT EXISTS (
  SELECT 1 FROM program_domains existing WHERE existing.title = seed.title
);

INSERT INTO program_domains (title, description, image_url, display_order, proposals)
SELECT
  'Agriculture et réinsertion',
  'Le programme propose de relier les centres pénitentiaires et les coopératives communales à des activités agricoles durables et inclusives.',
  '/images/program/agriculture.png',
  13,
  ARRAY[
    'Intégrer des coopératives communales aux projets agricoles en milieu pénitentiaire.',
    'Faire de ces activités un levier d’agriculture durable et de réinsertion.'
  ]::text[]
WHERE NOT EXISTS (
  SELECT 1 FROM program_domains WHERE title = 'Agriculture et réinsertion'
);

INSERT INTO news (title, description, image_url, video_url, published_at)
SELECT seed.title, seed.description, seed.image_url, seed.video_url, seed.published_at
FROM (VALUES
  (
    'Le MNS sur le terrain',
    'Une séquence de proximité du mouvement, à la rencontre des habitants et de leurs préoccupations.',
    '/images/program/tahirou_sarr-president.png',
    '/images/actuality/ratisement_sur_le_terrain.mp4',
    now()
  ),
  (
    'Les priorités du programme nationaliste',
    'Découvrez les propositions du MNS sur l’emploi, l’éducation, la santé, l’énergie et la souveraineté.',
    '/images/program/education.png',
    NULL,
    now() - interval '1 day'
  ),
  (
    'Faire de l’énergie solaire un levier de souveraineté',
    'Le programme propose davantage de transparence dans le secteur énergétique et le développement du solaire.',
    '/images/program/ingenieurs_solaires.png',
    NULL,
    now() - interval '2 days'
  )
) AS seed(title, description, image_url, video_url, published_at)
WHERE NOT EXISTS (
  SELECT 1 FROM news existing WHERE existing.title = seed.title
);

INSERT INTO representatives (name, role, description, image_url, display_order)
SELECT
  'Tahirou Sarr',
  'Fondateur et président du Mouvement Nationaliste Sénégalais',
  'Le mouvement, fondé et dirigé par Tahirou Sarr, place les intérêts nationaux et la souveraineté du Sénégal au cœur de son projet.',
  '/images/program/tahirou_sarr-president.png',
  1
WHERE NOT EXISTS (
  SELECT 1 FROM representatives existing WHERE existing.name = 'Tahirou Sarr'
);

INSERT INTO representatives (name, role, description, image_url, display_order)
SELECT
  'Eveline Diop',
  'Vice-présidente du Mouvement Nationaliste Sénégalais',
  'Eveline Diop, vice-présidente du MNS, est engagée dans la promotion de l’éducation et de l’égalité des chances pour tous les Sénégalais.',
  '/images/program/eveline_diop-vice_presidente.png',
  2
WHERE NOT EXISTS (
  SELECT 1 FROM representatives existing WHERE existing.name = 'Eveline Diop'
);

INSERT INTO representatives (name, role, description, image_url, display_order)
SELECT
  'Mamadou Ndiaye',
  'Secrétaire général du Mouvement Nationaliste Sénégalais',
  'Mamadou Ndiaye, secrétaire général du MNS, est responsable de la coordination des activités du mouvement et de la mise en œuvre des propositions du programme.',
  '/images/program/mamadou_ndiaye-secretaire_general.png',
  3
WHERE NOT EXISTS (
  SELECT 1 FROM representatives existing WHERE existing.name = 'Mamadou Ndiaye'
);