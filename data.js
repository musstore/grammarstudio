/**
 * GRAMMAR STUDIO — At Darul Muttaqien
 * Curriculum Data, Tenses Matrix, Reading/Listening Quiz Pools, and Refreshment Game Bank
 */

const GRAMMAR_DATA = {
  // =========================================================================
  // ARC CARD DECK MATERIALS (9 INTERACTIVE LEARNING CARDS)
  // Color Themes:
  //   - "blue"   -> Royal Blue (#4361EE), white text  (Basic / Past)
  //   - "coral"  -> Coral Orange (#F46A38), dark text (Intermediate / Future)
  //   - "maroon" -> Burgundy (#8E1B3A), white text    (Advanced / Present)
  // =========================================================================
  deckCards: [
    {
      id: "card-pos",
      badge: "NOUNS · BASIC",
      theme: "blue",
      title: "Eight Parts of Speech",
      shortDesc: "8 jenis kelas kata dan perannya dalam membentuk kalimat bahasa Inggris yang utuh.",
      formula: "Noun · Pronoun · Verb · Adjective · Adverb · Preposition · Conjunction · Interjection",
      summary: "Every word in English belongs to one of eight grammatical categories based on its job in a sentence. Mastering all 8 parts makes reading comprehension and sentence writing effortless.",
      keyPoints: [
        "Noun & Pronoun name people, places, things, or replace them to avoid repetition.",
        "Verb expresses the action or state of being — the engine of every sentence.",
        "Adjective describes nouns/pronouns; Adverb modifies verbs, adjectives, or other adverbs.",
        "Preposition shows time/place/direction; Conjunction links words/clauses; Interjection shows sudden emotion."
      ],
      examples: [
        { en: "Siti (Noun) reads (Verb) quietly (Adverb) in (Preposition) the library (Noun).", note: "Core curriculum breakdown sentence" },
        { en: "\"Wow! (Interjection) This story is wonderful (Adjective),\" she (Pronoun) says happily.", note: "From Siti's English Reading Time" }
      ],
      interactiveType: "pos-explorer"
    },
    {
      id: "card-proper",
      badge: "NOUNS · BASIC",
      theme: "blue",
      title: "Proper Nouns",
      shortDesc: "Nama spesifik orang, tempat, sekolah, hari, dan bulan — selalu diawali huruf kapital.",
      formula: "Capitalized Specific Name + Singular Verb Agreement",
      summary: "A Proper Noun names a specific, unique person, place, organization, day of the week, or month. It is ALWAYS capitalized regardless of where it appears in a sentence.",
      keyPoints: [
        "Always capitalize the first letter of every major word in a proper noun.",
        "Includes people (Siti, Ms. Lina, Mr. Hasan, Hasan Abunawi) and institutions (At Darul Muttaqien Islamic Boarding School).",
        "Includes places (Indonesia, Riyadh, Saudi Arabia) and calendar names (Monday, Friday, March)."
      ],
      examples: [
        { en: "On Monday, Siti visits At Darul Muttaqien Islamic Boarding School.", note: "Day + Person + Institution" },
        { en: "In March, Hasan Abunawi traveled from Indonesia to Riyadh, Saudi Arabia.", note: "Month + Person + Countries & City" }
      ],
      chips: ["Siti", "Indonesia", "Monday", "At Darul Muttaqien Islamic Boarding School", "Riyadh", "Saudi Arabia", "Hasan Abunawi", "March"]
    },
    {
      id: "card-common",
      badge: "NOUNS · BASIC",
      theme: "blue",
      title: "Common Nouns",
      shortDesc: "Nama umum untuk orang, benda, tempat, atau makhluk sejenis — huruf kecil di tengah kalimat.",
      formula: "Lowercase General Noun (Singular / Plural)",
      summary: "A Common Noun is a general, non-specific name shared by any person, place, animal, or thing of the same kind. Write it in lowercase unless it starts a sentence.",
      keyPoints: [
        "Refers to general categories: student, school, teacher, library, flower, country, book, woman.",
        "Can be singular (a notebook, a garden) or plural (notebooks, flowers, leaves).",
        "Contrast: 'school' (Common) vs. 'At Darul Muttaqien' (Proper); 'teacher' (Common) vs. 'Ms. Lina' (Proper)."
      ],
      examples: [
        { en: "Every student brings a small notebook and a storybook to the library.", note: "4 common nouns in one sentence" },
        { en: "They plant small flowers under the trees in the school garden.", note: "Common nouns from the Listening story" }
      ],
      chips: ["student", "school", "teacher", "library", "flower", "country", "book", "woman", "notebook", "garden"]
    },
    {
      id: "card-collective",
      badge: "GRAMMAR · INTERMEDIATE",
      theme: "coral",
      title: "Collective Nouns",
      shortDesc: "Kata benda kelompok yang dianggap satu kesatuan utuh seperti class, team, flock, dan swarm.",
      formula: "Collective Noun = Group Considered as One Unit",
      summary: "A Collective Noun refers to a group or collection of people, animals, or things treated as a single whole unit — and can also be pluralized when referring to multiple groups.",
      keyPoints: [
        "People groups: class, team, group, family, audience, crew, staff, regiment, committee.",
        "Animal groups: flock (birds/sheep), herd (cattle), swarm (bees/insects), pack (wolves).",
        "Object collections: bunch (grapes/keys), bundle (sticks/papers), library (books)."
      ],
      examples: [
        { en: "Her English teacher gives the class a short task, and her friends work in a group.", note: "'class' & 'group' as unified collections" },
        { en: "A flock of birds flew above the regiment while the audience watched.", note: "Multiple collective nouns in action" }
      ],
      chips: ["class", "team", "group", "family", "audience", "flock", "herd", "swarm", "crew", "pack", "bunch", "bundle", "regiment", "staff", "library"]
    },
    {
      id: "card-agreement",
      badge: "GRAMMAR · INTERMEDIATE",
      theme: "coral",
      title: "Subject-Verb Agreement",
      shortDesc: "Aturan kata kerja tunggal vs. jamak untuk Collective Noun dan perubahan bentuk jamaknya.",
      formula: "One Unit → Singular Verb (is/plays)  |  Individuals → Plural Verb (are/have)",
      summary: "Collective nouns follow a crucial grammar rule: choose a singular verb when the group acts together as one unit, or a plural verb when individual members act separately.",
      keyPoints: [
        "Acting as ONE UNIT → Singular Verb: 'The football team is playing well.' / 'The group writes new words.'",
        "Acting INDIVIDUALLY → Plural Verb: 'The committee have disagreed among themselves.'",
        "Pluralizing Collective Nouns: library → libraries, team → teams, class → classes, family → families."
      ],
      examples: [
        { en: "The football team is playing well.", note: "Singular verb 'is' — acting together as one unit" },
        { en: "The committee have disagreed among themselves.", note: "Plural verb 'have' — members acting individually" },
        { en: "Three school libraries opened in Jakarta this March.", note: "Pluralized collective noun (library → libraries)" }
      ]
    },
    {
      id: "card-present",
      badge: "PRESENT · ADVANCED",
      theme: "maroon",
      title: "Simple Present & Continuous",
      shortDesc: "Menghubungkan Noun dengan rutinitas harian (studies/study) dan aksi sedang berlangsung (is/are -ing).",
      formula: "Present: S + V1(-s/-es)   |   Continuous: S + is/are + V-ing",
      summary: "Simple Present describes daily routines, facts, and schedules, while Present Continuous captures actions happening right at this moment. Always match verb endings to your noun subject.",
      keyPoints: [
        "Proper / Singular Common / Unit Collective → Verb + -s/-es (Siti studies, The team plays) & 'is + V-ing'.",
        "Plural Common / Individual Collective → Base Verb (The students study) & 'are + V-ing'.",
        "Time markers: every Monday, always (Simple Present) vs. right now, at the moment (Present Continuous)."
      ],
      examples: [
        { en: "Siti studies English grammar every Monday.", note: "Proper Noun Singular → adds -ies" },
        { en: "The students are studying English grammar right now.", note: "Common Noun Plural → are + V-ing" },
        { en: "The group finishes the work before lunch.", note: "Collective Noun Unit → singular verb 'finishes'" }
      ]
    },
    {
      id: "card-past",
      badge: "PAST · BASIC",
      theme: "blue",
      title: "Simple Past Tense",
      shortDesc: "Menceritakan kejadian selesai di masa lampau dengan Verb-2 untuk semua jenis subjek Noun.",
      formula: "Subject (Singular / Plural / Collective) + Verb-2 (Past Form)",
      summary: "Simple Past expresses completed actions at a definite time in the past (yesterday, last Friday). Good news: regular and irregular Verb-2 forms stay identical for singular, plural, and collective nouns!",
      keyPoints: [
        "Regular verbs add -ed / -ied: visit → visited, study → studied, prepare → prepared.",
        "Irregular verbs change form: write → wrote, read → read (/rɛd/), go → went.",
        "Common past time markers: yesterday, last Friday, last night, two days ago."
      ],
      examples: [
        { en: "Siti visited the school library last Friday.", note: "Proper Noun + Regular Verb-2" },
        { en: "The class wrote new vocabulary in notebooks yesterday afternoon.", note: "Collective Noun + Irregular Verb-2" }
      ]
    },
    {
      id: "card-future",
      badge: "FUTURE · INTERMEDIATE",
      theme: "coral",
      title: "Simple Future Tense",
      shortDesc: "Menyatakan rencana, keputusan, dan prediksi masa depan dengan 'will + Base Verb'.",
      formula: "Subject (Any Noun Type) + will + Base Verb (V1)",
      summary: "Simple Future uses the modal auxiliary 'will' followed directly by the base verb (V1) without '-s' or '-ed', making it uniform across Proper, Common, and Collective noun subjects.",
      keyPoints: [
        "Never add '-s' after 'will': 'Siti will visit' (NOT 'Siti will visits').",
        "Works identically for Proper (Mr. Hasan will visit), Plural Common (The students will study), and Collective (The team will prepare).",
        "Time markers: tomorrow, next Monday, next week, soon."
      ],
      examples: [
        { en: "Mr. Hasan will visit the school garden next Monday.", note: "Proper Noun + will + Base Verb" },
        { en: "The team will prepare the reading task carefully next week.", note: "Collective Noun + will + Base Verb" }
      ]
    },
    {
      id: "card-exam-prep",
      badge: "PRESENT · ADVANCED",
      theme: "maroon",
      title: "Reading & Listening Mastery",
      shortDesc: "Strategi menaklukkan 10 soal acak Reading & Listening berbasis teks Darul Muttaqien.",
      formula: "5 Reading MCQs + 5 Audio Listening MCQs = 10 Personalized Questions",
      summary: "Prepare for the Grammar Studio assessment! Each login session generates a unique shuffled set of 5 Reading questions from 'Siti's English Reading Time' and 5 Listening questions from a hidden audio story.",
      keyPoints: [
        "Part 1 (Reading): Identify pronouns, adverbs (-ly), proper vs. common nouns, interjections, and collective nouns inside the passage.",
        "Part 2 (Listening): Use 0.85× Slow or 1.0× Normal audio playback (up to 3 exam listens) to catch names, prepositions, and adverbs without seeing the script.",
        "Instant feedback & unlocked listening transcript help you master weak topics right away."
      ],
      examples: [
        { en: "Tip: Listen closely for '-ly' adverbs (quietly, happily, carefully) and sudden exclamations (Wow!, Oh!).", note: "High-frequency exam patterns" },
        { en: "Tip: Always check whether a noun is capitalized (Proper) or names a unified group (Collective).", note: "Key distinction in Quiz" }
      ]
    }
  ],

  // =========================================================================
  // MODULE 01: THE EIGHT PARTS OF SPEECH
  // =========================================================================
  partsOfSpeech: [
    {
      id: "noun",
      number: "01",
      name: "Noun",
      job: "Names a person, place, animal, thing, or idea.",
      examples: ["student", "mosque", "book", "Siti", "library", "knowledge"],
      sampleSentence: "The diligent student reads a book inside the mosque.",
      highlightWords: ["student", "book", "mosque"],
      tip: "Ask 'Who?' or 'What?' to locate nouns in a sentence. Nouns can be Proper, Common, or Collective."
    },
    {
      id: "pronoun",
      number: "02",
      name: "Pronoun",
      job: "Takes the place of a noun to avoid repetition.",
      examples: ["she", "he", "they", "it", "we", "her", "their"],
      sampleSentence: "Siti loves reading; she visits the library every Monday.",
      highlightWords: ["she"],
      tip: "Pronouns must agree in number and gender with the noun (antecedent) they replace."
    },
    {
      id: "verb",
      number: "03",
      name: "Verb",
      job: "Expresses an action, occurrence, or state of being.",
      examples: ["study", "pray", "is", "reads", "writes", "work"],
      sampleSentence: "The students pray together and study English grammar.",
      highlightWords: ["pray", "study"],
      tip: "Every complete English sentence requires at least one main verb matching its subject."
    },
    {
      id: "adjective",
      number: "04",
      name: "Adjective",
      job: "Describes, qualifies, or modifies a noun or pronoun.",
      examples: ["small", "beautiful", "diligent", "interesting", "short", "useful"],
      sampleSentence: "She brings a small notebook and an interesting storybook.",
      highlightWords: ["small", "interesting"],
      tip: "Adjectives answer 'What kind?', 'Which one?', or 'How many?' and usually precede the noun."
    },
    {
      id: "adverb",
      number: "05",
      name: "Adverb",
      job: "Modifies a verb, an adjective, or another adverb.",
      examples: ["happily", "carefully", "very", "quietly", "together"],
      sampleSentence: "Siti reads quietly and waters the plants carefully.",
      highlightWords: ["quietly", "carefully"],
      tip: "Many adverbs of manner end in '-ly' and answer 'How?', 'When?', 'Where?', or 'To what extent?'."
    },
    {
      id: "preposition",
      number: "06",
      name: "Preposition",
      job: "Shows relationship of place, time, or direction before a noun.",
      examples: ["in", "under", "at", "before", "on", "with"],
      sampleSentence: "They plant small flowers under the trees before lunch.",
      highlightWords: ["under", "before"],
      tip: "A preposition is always followed by a noun or pronoun (its object) to form a prepositional phrase."
    },
    {
      id: "conjunction",
      number: "07",
      name: "Conjunction",
      job: "Connects words, phrases, or independent/dependent clauses.",
      examples: ["and", "but", "because", "or", "so", "although"],
      sampleSentence: "They are proud because they learn useful vocabulary and practice daily.",
      highlightWords: ["because", "and"],
      tip: "Coordinating conjunctions (and, but, or) join equal parts; subordinating ones (because) show cause."
    },
    {
      id: "interjection",
      number: "08",
      name: "Interjection",
      job: "Expresses a sudden feeling, emotion, or exclamation.",
      examples: ["Wow!", "Oh!", "Ouch!", "Alhamdulillah!", "Bravo!"],
      sampleSentence: "Wow! This story is wonderful.",
      highlightWords: ["Wow!"],
      tip: "Interjections stand grammatically independent and are usually punctuated with an exclamation mark."
    }
  ],

  sentenceBreakdown: [
    {
      word: "Siti",
      pos: "Noun (Proper)",
      category: "noun",
      explanation: "Specific name of a person — acts as the singular subject of the sentence."
    },
    {
      word: "reads",
      pos: "Verb",
      category: "verb",
      explanation: "Action verb in Simple Present tense, taking '-s' to agree with singular subject 'Siti'."
    },
    {
      word: "quietly",
      pos: "Adverb",
      category: "adverb",
      explanation: "Adverb of manner explaining HOW Siti reads."
    },
    {
      word: "in",
      pos: "Preposition",
      category: "preposition",
      explanation: "Preposition of place connecting the action to the location."
    },
    {
      word: "the",
      pos: "Article (Determiner)",
      category: "adjective",
      explanation: "Definite article specifying a particular library known to the reader."
    },
    {
      word: "library.",
      pos: "Noun (Common)",
      category: "noun",
      explanation: "General name for a place where books are kept — object of the preposition 'in'."
    }
  ],

  // =========================================================================
  // MODULE 02: NOUNS & THREE CORE CLASSIFICATIONS
  // =========================================================================
  nounClassifications: [
    {
      id: "proper",
      tag: "CLASSIFICATION A",
      title: "Proper Noun",
      rule: "Always capitalized, regardless of position in a sentence.",
      definition: "A specific, unique name of a particular person, place, organization, day, month, or institution.",
      examples: [
        "Siti",
        "Indonesia",
        "Monday",
        "At Darul Muttaqien Islamic Boarding School",
        "Riyadh",
        "Saudi Arabia",
        "Hasan Abunawi",
        "March"
      ],
      sentence: "In March, Hasan Abunawi traveled from Indonesia to Riyadh, Saudi Arabia."
    },
    {
      id: "common",
      tag: "CLASSIFICATION B",
      title: "Common Noun",
      rule: "Lowercase unless it begins a sentence.",
      definition: "A general, non-specific name shared by any person, place, animal, or thing of the same kind.",
      examples: [
        "student",
        "school",
        "teacher",
        "library",
        "flower",
        "country",
        "book",
        "woman"
      ],
      sentence: "Every student in the school borrows a book from the teacher at the library."
    },
    {
      id: "collective",
      tag: "CLASSIFICATION C",
      title: "Collective Noun",
      rule: "Names a group considered as one single whole unit (and can also be pluralized).",
      definition: "Refers to a collection or group of people, animals, or things treated as a unified entity.",
      examples: [
        "class",
        "team",
        "group",
        "family",
        "audience",
        "flock",
        "herd",
        "swarm",
        "crew",
        "pack",
        "bunch",
        "bundle",
        "regiment",
        "staff",
        "library"
      ],
      sentence: "The audience applauded while the football team celebrated together."
    }
  ],

  // =========================================================================
  // TENSES: NOUN & SUBJECT-VERB AGREEMENT BUILDER
  // =========================================================================
  tenseBuilder: {
    subjects: [
      {
        id: "proper-siti",
        label: "Siti",
        nounType: "Proper Noun (Singular)",
        category: "proper",
        number: "singular",
        note: "Proper singular subjects take singular verbs (adds -s/-es in Simple Present; uses 'is' in Present Continuous)."
      },
      {
        id: "proper-hasan",
        label: "Mr. Hasan",
        nounType: "Proper Noun (Singular)",
        category: "proper",
        number: "singular",
        note: "Specific person name — always capitalized and paired with singular verb forms."
      },
      {
        id: "common-singular",
        label: "The student",
        nounType: "Common Noun (Singular)",
        category: "common",
        number: "singular",
        note: "A singular common noun requires a third-person singular verb form."
      },
      {
        id: "common-plural",
        label: "The students",
        nounType: "Common Noun (Plural)",
        category: "common",
        number: "plural",
        note: "A plural common noun uses the base verb in Simple Present and 'are' in Present Continuous."
      },
      {
        id: "collective-unit",
        label: "The team",
        nounType: "Collective Noun (Acting as One Unit)",
        category: "collective",
        number: "singular",
        note: "When a collective noun acts together as a single whole unit, it takes a SINGULAR verb (is / studies / visits)."
      },
      {
        id: "collective-group",
        label: "The class",
        nounType: "Collective Noun (Acting as One Unit)",
        category: "collective",
        number: "singular",
        note: "Treated as one unified group in standard academic English — takes singular agreement."
      },
      {
        id: "collective-individuals",
        label: "The committee",
        nounType: "Collective Noun (Acting Individually)",
        category: "collective",
        number: "plural",
        note: "When members of a collective noun act separately or disagree among themselves, a PLURAL verb is used (are / have / disagree)."
      }
    ],
    verbs: [
      {
        id: "study",
        label: "study English grammar",
        presentSingular: "studies",
        presentPlural: "study",
        continuous: "studying",
        past: "studied",
        future: "study",
        object: "English grammar",
        timeMarkers: {
          present: "every Monday",
          continuous: "right now",
          past: "yesterday",
          future: "tomorrow morning"
        }
      },
      {
        id: "visit",
        label: "visit the school library",
        presentSingular: "visits",
        presentPlural: "visit",
        continuous: "visiting",
        past: "visited",
        future: "visit",
        object: "the school library",
        timeMarkers: {
          present: "every week",
          continuous: "at this moment",
          past: "last Friday",
          future: "next Monday"
        }
      },
      {
        id: "write",
        label: "write new vocabulary",
        presentSingular: "writes",
        presentPlural: "write",
        continuous: "writing",
        past: "wrote",
        future: "write",
        object: "new vocabulary in notebooks",
        timeMarkers: {
          present: "every morning",
          continuous: "right now",
          past: "yesterday afternoon",
          future: "tomorrow"
        }
      },
      {
        id: "prepare",
        label: "prepare the reading task",
        presentSingular: "prepares",
        presentPlural: "prepare",
        continuous: "preparing",
        past: "prepared",
        future: "prepare",
        object: "the reading task carefully",
        timeMarkers: {
          present: "before class",
          continuous: "at the moment",
          past: "last night",
          future: "next week"
        }
      }
    ],
    tenses: [
      {
        id: "present",
        name: "Simple Present",
        formulaSingular: "Subject (Singular) + Verb(-s/-es)",
        formulaPlural: "Subject (Plural) + Base Verb",
        usage: "Habits, routines, scheduled events, and general truths."
      },
      {
        id: "continuous",
        name: "Present Continuous",
        formulaSingular: "Subject (Singular) + is + Verb-ing",
        formulaPlural: "Subject (Plural) + are + Verb-ing",
        usage: "Actions happening right now or temporary ongoing activities."
      },
      {
        id: "past",
        name: "Simple Past",
        formulaSingular: "Subject + Verb-2 (Past Form)",
        formulaPlural: "Subject + Verb-2 (Past Form)",
        usage: "Completed actions at a specific time in the past (same form for singular & plural)."
      },
      {
        id: "future",
        name: "Simple Future",
        formulaSingular: "Subject + will + Base Verb",
        formulaPlural: "Subject + will + Base Verb",
        usage: "Future plans, decisions, and predictions (uses 'will' + base verb for all subjects)."
      }
    ]
  },

  // =========================================================================
  // QUIZ PART 1: READING PASSAGE & 15-QUESTION POOL
  // =========================================================================
  readingPassage: {
    title: "Siti's English Reading Time",
    text: `On Monday, Siti goes to the library at At Darul Muttaqien Islamic Boarding School. She brings a small notebook and an interesting storybook. Her English teacher, Ms. Lina, gives the class a short task. "Wow! This story is wonderful," Siti says happily. She reads quietly in the library, and her friends work together in a group. The group writes new words in their notebooks. After that, Siti shares her answers with the team. They are proud because they learn useful vocabulary.`
  },

  readingPool: [
    {
      id: "R01",
      category: "Parts of Speech",
      question: "Which word is a pronoun in the passage?",
      options: ["Siti", "She", "notebook", "library"],
      answer: "She",
      explanation: "'She' is a pronoun that replaces the proper noun 'Siti' to avoid repeating her name."
    },
    {
      id: "R02",
      category: "Parts of Speech",
      question: "What is the part of speech of \"happily\" in \"Siti says happily\"?",
      options: ["Noun", "Adjective", "Adverb", "Preposition"],
      answer: "Adverb",
      explanation: "'Happily' is an adverb of manner because it modifies the verb 'says' and tells how Siti speaks."
    },
    {
      id: "R03",
      category: "Proper Nouns",
      question: "Which is a proper noun from the passage?",
      options: ["teacher", "storybook", "Ms. Lina", "library"],
      answer: "Ms. Lina",
      explanation: "'Ms. Lina' is the specific name of a person and is capitalized, making it a proper noun."
    },
    {
      id: "R04",
      category: "Common Nouns",
      question: "Which word is a common noun?",
      options: ["Monday", "Siti", "Ms. Lina", "notebook"],
      answer: "notebook",
      explanation: "'Notebook' is a general name for a thing and is not capitalized, so it is a common noun."
    },
    {
      id: "R05",
      category: "Collective Nouns",
      question: "Which word is a collective noun in the passage?",
      options: ["group", "friends", "words", "answers"],
      answer: "group",
      explanation: "'Group' refers to a collection of friends acting as one unit, which defines a collective noun."
    },
    {
      id: "R06",
      category: "Parts of Speech",
      question: "What part of speech is \"Wow!\" in \"Wow! This story is wonderful\"?",
      options: ["Conjunction", "Interjection", "Adverb", "Preposition"],
      answer: "Interjection",
      explanation: "'Wow!' expresses sudden excitement or admiration and stands apart with an exclamation mark."
    },
    {
      id: "R07",
      category: "Proper Nouns",
      question: "Which word in the opening sentence is a proper noun referring to a day?",
      options: ["Monday", "library", "task", "story"],
      answer: "Monday",
      explanation: "Days of the week like 'Monday' are specific names and are always capitalized as proper nouns."
    },
    {
      id: "R08",
      category: "Collective Nouns",
      question: "Besides \"group\" and \"class\", which other word in the passage is a collective noun?",
      options: ["team", "vocabulary", "storybook", "teacher"],
      answer: "team",
      explanation: "'Team' names a collection of individuals working together as one unit."
    },
    {
      id: "R09",
      category: "Parts of Speech",
      question: "What is the part of speech of \"small\" in \"a small notebook\"?",
      options: ["Adverb", "Noun", "Adjective", "Verb"],
      answer: "Adjective",
      explanation: "'Small' describes the size of the noun 'notebook', so it functions as an adjective."
    },
    {
      id: "R10",
      category: "Parts of Speech",
      question: "In the phrase \"reads quietly in the library\", what part of speech is \"in\"?",
      options: ["Preposition", "Conjunction", "Pronoun", "Interjection"],
      answer: "Preposition",
      explanation: "'In' is a preposition of place showing where Siti is reading."
    },
    {
      id: "R11",
      category: "Parts of Speech",
      question: "What is the role of \"and\" in \"a small notebook and an interesting storybook\"?",
      options: ["Preposition", "Conjunction", "Adverb", "Pronoun"],
      answer: "Conjunction",
      explanation: "'And' is a coordinating conjunction connecting two noun phrases together."
    },
    {
      id: "R12",
      category: "Parts of Speech",
      question: "What part of speech is \"reads\" in \"She reads quietly in the library\"?",
      options: ["Noun", "Adjective", "Verb", "Adverb"],
      answer: "Verb",
      explanation: "'Reads' is an action verb showing what the subject 'She' does."
    },
    {
      id: "R13",
      category: "Collective Nouns",
      question: "In \"The group writes new words\", why does \"writes\" use a singular verb form?",
      options: [
        "Because 'group' is acting together as one single unit",
        "Because 'group' is an adjective",
        "Because 'writes' is a past tense verb",
        "Because 'words' is singular"
      ],
      answer: "Because 'group' is acting together as one single unit",
      explanation: "A collective noun takes a singular verb ('writes') when its members act together as one whole unit."
    },
    {
      id: "R14",
      category: "Proper Nouns",
      question: "Which phrase from the passage is a Proper Noun naming an institution?",
      options: [
        "At Darul Muttaqien Islamic Boarding School",
        "an interesting storybook",
        "a short task",
        "useful vocabulary"
      ],
      answer: "At Darul Muttaqien Islamic Boarding School",
      explanation: "The full official name of a specific school is a proper noun and each major word is capitalized."
    },
    {
      id: "R15",
      category: "Common Nouns",
      question: "Which pair consists ONLY of common nouns from the passage?",
      options: [
        "teacher & library",
        "Monday & Siti",
        "Ms. Lina & notebook",
        "Siti & storybook"
      ],
      answer: "teacher & library",
      explanation: "Both 'teacher' and 'library' are general, non-specific names written in lowercase."
    }
  ],

  // =========================================================================
  // QUIZ PART 2: HIDDEN LISTENING SCRIPT & 15-QUESTION POOL
  // =========================================================================
  listeningScript: {
    title: "Maryam and the School Garden",
    text: `Maryam and the School Garden. On Friday, Maryam and her classmates visit the garden at At Darul Muttaqien Islamic Boarding School. Mr. Hasan asks them to work in one group. "Oh! The garden looks beautiful," Maryam says. They plant small flowers under the trees, but they also clean the dry leaves. Maryam waters the plants carefully. Her friends help her, and the group finishes the work before lunch. Mr. Hasan is happy because the students work together.`
  },

  listeningPool: [
    {
      id: "L01",
      category: "Proper Nouns",
      question: "Which word is a proper noun in the audio story?",
      options: ["garden", "Maryam", "flowers", "leaves"],
      answer: "Maryam",
      explanation: "'Maryam' is the specific name of a person, making it a proper noun."
    },
    {
      id: "L02",
      category: "Parts of Speech",
      question: "What is the part of speech of \"They\" in \"They plant small flowers\"?",
      options: ["Noun", "Verb", "Pronoun", "Adjective"],
      answer: "Pronoun",
      explanation: "'They' is a plural pronoun replacing 'Maryam and her classmates'."
    },
    {
      id: "L03",
      category: "Common Nouns",
      question: "Which word from the story is a common noun?",
      options: ["Mr. Hasan", "Friday", "garden", "Maryam"],
      answer: "garden",
      explanation: "'Garden' is a general place name written in lowercase, so it is a common noun."
    },
    {
      id: "L04",
      category: "Collective Nouns",
      question: "Which word is a collective noun in the story?",
      options: ["group", "plants", "flowers", "trees"],
      answer: "group",
      explanation: "'Group' names a collection of students working together as a single unit."
    },
    {
      id: "L05",
      category: "Parts of Speech",
      question: "What is the part of speech of \"carefully\" in \"Maryam waters the plants carefully\"?",
      options: ["Adjective", "Adverb", "Preposition", "Conjunction"],
      answer: "Adverb",
      explanation: "'Carefully' is an adverb modifying the verb 'waters' by describing how she waters the plants."
    },
    {
      id: "L06",
      category: "Proper Nouns",
      question: "Which day mentioned in the audio is a proper noun?",
      options: ["Friday", "lunch", "garden", "trees"],
      answer: "Friday",
      explanation: "'Friday' is the specific name of a day of the week and is always capitalized."
    },
    {
      id: "L07",
      category: "Proper Nouns",
      question: "Who asks the students to work in one group (a Proper Noun)?",
      options: ["Mr. Hasan", "the garden", "the classmates", "the trees"],
      answer: "Mr. Hasan",
      explanation: "'Mr. Hasan' is the specific name of the teacher in the story."
    },
    {
      id: "L08",
      category: "Parts of Speech",
      question: "What part of speech is \"Oh!\" in \"Oh! The garden looks beautiful\"?",
      options: ["Preposition", "Interjection", "Verb", "Noun"],
      answer: "Interjection",
      explanation: "'Oh!' is an interjection expressing Maryam's sudden feeling of admiration."
    },
    {
      id: "L09",
      category: "Parts of Speech",
      question: "In \"plant small flowers under the trees\", what part of speech is \"under\"?",
      options: ["Adverb", "Conjunction", "Preposition", "Pronoun"],
      answer: "Preposition",
      explanation: "'Under' is a preposition showing the spatial position of the flowers relative to the trees."
    },
    {
      id: "L10",
      category: "Parts of Speech",
      question: "What part of speech is \"but\" in \"They plant small flowers..., but they also clean the dry leaves\"?",
      options: ["Conjunction", "Interjection", "Preposition", "Adjective"],
      answer: "Conjunction",
      explanation: "'But' is a conjunction linking two clauses together."
    },
    {
      id: "L11",
      category: "Parts of Speech",
      question: "What is the part of speech of \"beautiful\" in \"The garden looks beautiful\"?",
      options: ["Noun", "Verb", "Adjective", "Adverb"],
      answer: "Adjective",
      explanation: "'Beautiful' is an adjective describing the noun 'garden'."
    },
    {
      id: "L12",
      category: "Common Nouns",
      question: "Which word heard in the story is a plural common noun?",
      options: ["flowers", "Friday", "Maryam", "Mr. Hasan"],
      answer: "flowers",
      explanation: "'Flowers' is a general, lowercase plural common noun."
    },
    {
      id: "L13",
      category: "Parts of Speech",
      question: "In \"Mr. Hasan is happy because the students work together\", what part of speech is \"because\"?",
      options: ["Conjunction", "Preposition", "Adjective", "Pronoun"],
      answer: "Conjunction",
      explanation: "'Because' is a subordinating conjunction connecting the result to its reason."
    },
    {
      id: "L14",
      category: "Collective Nouns",
      question: "In the audio, why do we hear \"the group finishes the work\" instead of \"the group finish\"?",
      options: [
        "The collective noun 'group' acts as one single unit",
        "'Group' is a proper noun",
        "'Finishes' is an adverb",
        "Because it happened on Friday"
      ],
      answer: "The collective noun 'group' acts as one single unit",
      explanation: "Collective nouns acting as one cohesive unit take singular verbs like 'finishes'."
    },
    {
      id: "L15",
      category: "Parts of Speech",
      question: "In \"before lunch\", what part of speech is \"before\"?",
      options: ["Preposition", "Verb", "Interjection", "Adjective"],
      answer: "Preposition",
      explanation: "'Before' is a preposition of time placed before the noun 'lunch'."
    }
  ],

  // =========================================================================
  // REFRESHMENT MINI-GAME: NOUN SORTER & COLLECTIVE MATCH
  // =========================================================================
  gameWords: [
    // Proper Nouns
    { word: "Jakarta", type: "proper", hint: "Capital city of Indonesia (always capitalized)" },
    { word: "Monday", type: "proper", hint: "Specific day of the week" },
    { word: "Riyadh", type: "proper", hint: "Specific city in Saudi Arabia" },
    { word: "Indonesia", type: "proper", hint: "Specific country name" },
    { word: "Siti", type: "proper", hint: "Specific person's name" },
    { word: "Saudi Arabia", type: "proper", hint: "Specific country name" },
    { word: "March", type: "proper", hint: "Specific month of the year" },
    { word: "Friday", type: "proper", hint: "Specific day of the week" },
    { word: "Hasan Abunawi", type: "proper", hint: "Specific full name of a person" },
    { word: "Darul Muttaqien", type: "proper", hint: "Specific Islamic boarding school name" },
    { word: "Ms. Lina", type: "proper", hint: "Specific teacher's title and name" },
    { word: "Maryam", type: "proper", hint: "Specific person's name" },
    { word: "Bandung", type: "proper", hint: "Specific city name" },
    { word: "Ramadan", type: "proper", hint: "Specific Islamic calendar month" },
    { word: "English", type: "proper", hint: "Specific language name" },

    // Common Nouns
    { word: "teacher", type: "common", hint: "General name for an educator" },
    { word: "magazine", type: "common", hint: "General name for a publication" },
    { word: "student", type: "common", hint: "General name for a learner" },
    { word: "school", type: "common", hint: "General place of learning" },
    { word: "flower", type: "common", hint: "General plant part" },
    { word: "country", type: "common", hint: "General geographic nation" },
    { word: "book", type: "common", hint: "General object for reading" },
    { word: "woman", type: "common", hint: "General person noun" },
    { word: "notebook", type: "common", hint: "General stationery item" },
    { word: "garden", type: "common", hint: "General outdoor place" },
    { word: "mosque", type: "common", hint: "General house of worship" },
    { word: "storybook", type: "common", hint: "General type of book" },
    { word: "pencil", type: "common", hint: "General writing tool" },
    { word: "leaves", type: "common", hint: "General plural plant noun" },
    { word: "tree", type: "common", hint: "General plant noun" },

    // Collective Nouns
    { word: "flock", type: "collective", hint: "A group of birds or sheep" },
    { word: "crew", type: "collective", hint: "A group working on a ship or aircraft" },
    { word: "swarm", type: "collective", hint: "A dense group of bees or insects" },
    { word: "class", type: "collective", hint: "A group of students taught together" },
    { word: "team", type: "collective", hint: "A group of players or collaborators" },
    { word: "group", type: "collective", hint: "A collection of individuals together" },
    { word: "family", type: "collective", hint: "A unit of parents and children" },
    { word: "audience", type: "collective", hint: "A gathering of listeners or spectators" },
    { word: "herd", type: "collective", hint: "A group of cattle or elephants" },
    { word: "pack", type: "collective", hint: "A group of wolves or playing cards" },
    { word: "bunch", type: "collective", hint: "A cluster of grapes or keys" },
    { word: "bundle", type: "collective", hint: "A tied collection of sticks or papers" },
    { word: "regiment", type: "collective", hint: "A permanent military unit of soldiers" },
    { word: "staff", type: "collective", hint: "A body of employees in an organization" },
    { word: "committee", type: "collective", hint: "A group appointed for a specific task" }
  ],

  collectiveMatches: [
    { collective: "flock", match: "birds / sheep", distractors: ["bees", "wolves", "soldiers"] },
    { collective: "swarm", match: "bees / insects", distractors: ["cattle", "keys", "sailors"] },
    { collective: "herd", match: "cattle / elephants", distractors: ["birds", "grapes", "students"] },
    { collective: "pack", match: "wolves / cards", distractors: ["ships", "teachers", "flowers"] },
    { collective: "crew", match: "sailors / flight attendants", distractors: ["sheep", "books", "trees"] },
    { collective: "bunch", match: "grapes / keys", distractors: ["soldiers", "bees", "listeners"] },
    { collective: "bundle", match: "sticks / papers", distractors: ["wolves", "birds", "players"] },
    { collective: "regiment", match: "soldiers", distractors: ["grapes", "insects", "cattle"] },
    { collective: "audience", match: "listeners / spectators", distractors: ["sticks", "cards", "trees"] },
    { collective: "staff", match: "employees / teachers", distractors: ["elephants", "bees", "ships"] },
    { collective: "library", match: "books", distractors: ["wolves", "soldiers", "sailors"] },
    { collective: "team", match: "players", distractors: ["keys", "sticks", "sheep"] }
  ]
};
