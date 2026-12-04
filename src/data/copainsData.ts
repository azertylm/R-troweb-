export interface CopainsHotspot {
  number: number;
  xPercent: number;
  yPercent: number;
  name: string;
  classLabel: string;
  year: number;
  bio: string;
  job2001: string;
}

export interface CopainsSchool {
  id: string;
  name: string;
  city: string;
  department: string;
  year: number;
  classLabel: string;
  teacher: string;
  photoTone: 'sepia' | 'warm' | 'cool' | 'vintage';
  hotspots: CopainsHotspot[];
}

export interface CopainsMemory {
  id: string;
  schoolId: string;
  author: string;
  seatNote: string;
  text: string;
  date: string;
}

export const COPAINS_CITIES = ['Lille', 'Roncq', 'Montpellier', 'Paris', 'Lyon'];

export const COPAINS_SCHOOLS: CopainsSchool[] = [
  {
    id: 'lille-1997',
    name: 'Collège Paul Verlaine',
    city: 'Lille',
    department: '59 — Nord',
    year: 1997,
    classLabel: '3ème B',
    teacher: 'M. Delacroix (Histoire-Géo)',
    photoTone: 'sepia',
    hotspots: [
      {
        number: 1,
        xPercent: 20,
        yPercent: 34,
        name: 'Kévin M.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Toujours au fond près du radiateur avec son baladeur CD anti-choc.',
        job2001: 'Étudiant en IUT Informatique à Villeneuve-d’Ascq',
      },
      {
        number: 2,
        xPercent: 40,
        yPercent: 32,
        name: 'Aurélie D.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Déléguée de classe et championne de handball inter-collèges.',
        job2001: 'En licence d’anglais à Lille 3',
      },
      {
        number: 3,
        xPercent: 60,
        yPercent: 34,
        name: 'Julien R.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Organisateur de tournois PlayStation le mercredi après-midi.',
        job2001: 'Technicien réseau chez Wanadoo Nord',
      },
      {
        number: 4,
        xPercent: 80,
        yPercent: 36,
        name: 'Mélanie L.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Fan inconditionnelle des Spice Girls et de la série Friends.',
        job2001: 'École d’infirmières au CHRU de Lille',
      },
      {
        number: 5,
        xPercent: 32,
        yPercent: 68,
        name: 'Thomas B.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Collectionneur de cartes Magic et dessinateur de BD dans les marges.',
        job2001: 'Graphiste multimédia (Photoshop 6)',
      },
      {
        number: 6,
        xPercent: 66,
        yPercent: 68,
        name: 'Céline V.',
        classLabel: '3ème B',
        year: 1997,
        bio: 'Meilleure moyenne en maths et grande lectrice de science-fiction.',
        job2001: 'Classe prépa scientifique au lycée Faidherbe',
      },
    ],
  },
  {
    id: 'roncq-1995',
    name: 'Collège Paul Éluard',
    city: 'Roncq',
    department: '59 — Nord',
    year: 1995,
    classLabel: '4ème A',
    teacher: 'Mme Vandamme (Français)',
    photoTone: 'warm',
    hotspots: [
      {
        number: 1,
        xPercent: 22,
        yPercent: 34,
        name: 'Sébastien P.',
        classLabel: '4ème A',
        year: 1995,
        bio: 'Venait au collège en VTT bleu turquoise même sous la pluie du Nord.',
        job2001: 'Commercial en télécommunications à Tourcoing',
      },
      {
        number: 2,
        xPercent: 48,
        yPercent: 32,
        name: 'Virginie H.',
        classLabel: '4ème A',
        year: 1995,
        bio: 'Première à avoir un Tamagotchi caché dans sa trousse en 1996.',
        job2001: 'Institutrice stagiaire dans la métropole lilloise',
      },
      {
        number: 3,
        xPercent: 74,
        yPercent: 34,
        name: 'David C.',
        classLabel: '4ème A',
        year: 1995,
        bio: 'Gardien de but imbattable dans la cour de récréation.',
        job2001: 'Éducateur sportif à Roncq',
      },
      {
        number: 4,
        xPercent: 36,
        yPercent: 68,
        name: 'Laetitia G.',
        classLabel: '4ème A',
        year: 1995,
        bio: 'Écrivait tous les poèmes du journal du collège.',
        job2001: 'Étudiante en journalisme à Lille',
      },
      {
        number: 5,
        xPercent: 64,
        yPercent: 68,
        name: 'Olivier W.',
        classLabel: '4ème A',
        year: 1995,
        bio: 'Champion du club informatique sur Thomson MO5 puis PC 486.',
        job2001: 'Développeur web HTML/PHP à Roubaix',
      },
    ],
  },
  {
    id: 'montpellier-1999',
    name: 'Lycée Joffre',
    city: 'Montpellier',
    department: '34 — Hérault',
    year: 1999,
    classLabel: 'Terminale S2',
    teacher: 'M. Vidal (Physique-Chimie)',
    photoTone: 'vintage',
    hotspots: [
      {
        number: 1,
        xPercent: 24,
        yPercent: 35,
        name: 'Nicolas T.',
        classLabel: 'Terminale S2',
        year: 1999,
        bio: 'Passait ses pauses à la Comédie avec sa guitare acoustique.',
        job2001: 'Fac de sciences à Montpellier',
      },
      {
        number: 2,
        xPercent: 50,
        yPercent: 33,
        name: 'Marion S.',
        classLabel: 'Terminale S2',
        year: 1999,
        bio: 'Toujours partante pour une sortie plage à Palavas après les épreuves.',
        job2001: 'Étudiante en médecine',
      },
      {
        number: 3,
        xPercent: 76,
        yPercent: 35,
        name: 'Romain F.',
        classLabel: 'Terminale S2',
        year: 1999,
        bio: 'A programmé un Tetris sur sa calculatrice TI-82 pendant les cours.',
        job2001: 'École d’ingénieurs informatique',
      },
      {
        number: 4,
        xPercent: 40,
        yPercent: 68,
        name: 'Chloé A.',
        classLabel: 'Terminale S2',
        year: 1999,
        bio: 'Photographe officielle du voyage scolaire en Italie.',
        job2001: 'BTS Communication visuelle',
      },
      {
        number: 5,
        xPercent: 66,
        yPercent: 68,
        name: 'Mathieu K.',
        classLabel: 'Terminale S2',
        year: 1999,
        bio: 'Incollable sur la Coupe du Monde 98 et les matchs du MHSC.',
        job2001: 'STAPS Montpellier',
      },
    ],
  },
  {
    id: 'lyon-1993',
    name: 'Lycée du Parc',
    city: 'Lyon',
    department: '69 — Rhône',
    year: 1993,
    classLabel: '1ère ES',
    teacher: 'Mme Blanc (Économie)',
    photoTone: 'cool',
    hotspots: [
      {
        number: 1,
        xPercent: 22,
        yPercent: 34,
        name: 'Franck M.',
        classLabel: '1ère ES',
        year: 1993,
        bio: 'Fan d’Alain Bashung et de bandes dessinées franco-belges.',
        job2001: 'Libraire à Lyon Croix-Rousse',
      },
      {
        number: 2,
        xPercent: 50,
        yPercent: 33,
        name: 'Sandrine E.',
        classLabel: '1ère ES',
        year: 1993,
        bio: 'Organisatrice de la fête de fin d’année au parc de la Tête d’Or.',
        job2001: 'Chargée de communication à Paris',
      },
      {
        number: 3,
        xPercent: 76,
        yPercent: 35,
        name: 'Christophe B.',
        classLabel: '1ère ES',
        year: 1993,
        bio: 'Toujours le premier à lancer un débat sur l’actualité économique.',
        job2001: 'Analyste financier à Lyon Part-Dieu',
      },
      {
        number: 4,
        xPercent: 48,
        yPercent: 68,
        name: 'Nathalie R.',
        classLabel: '1ère ES',
        year: 1993,
        bio: 'Avait toujours un appareil photo jetable Kodak dans son sac.',
        job2001: 'Architecte d’intérieur à Annecy',
      },
    ],
  },
];

export const INITIAL_COPAINS_MEMORIES: CopainsMemory[] = [
  {
    id: 'mem-1',
    schoolId: 'lille-1997',
    author: 'Kévin M.',
    seatNote: 'Rang du haut, 1er à gauche',
    text: 'Incroyable de revoir cette photo de 3ème B ! Quelqu’un se souvient de la sortie scolaire à Bruges ?',
    date: '12/10/2001',
  },
  {
    id: 'mem-2',
    schoolId: 'roncq-1995',
    author: 'Olivier W.',
    seatNote: 'Rang du bas, à droite',
    text: 'Salut la 4ème A de Paul Éluard ! Faites signe si vous passez sur Copains d’avant !',
    date: '19/10/2001',
  },
];
