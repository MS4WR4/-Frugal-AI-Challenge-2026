import type { HostMuseumRecord, MuseumExhibition } from '../../modules/muse-ai';

/**
 * SAMPLE museum content used only by the independent demo and the tests.
 * It stands in for the real national museum data, which is developed separately.
 * - Entries up to 2026 describe real events and cite public institutional sources.
 * - Entries after 2026 are IMAGINED scenarios written for this demo; they are labelled
 *   `future-scenario` and cite no external source.
 * - Hassaniya (`mey`) texts are provisional and have not been validated by native speakers.
 */
export const SAMPLE_ACHIEVEMENTS: HostMuseumRecord[] = [
  {
    "id": "ach-2006-ipsc",
    "year": 2006,
    "category": "medicine",
    "status": "historical",
    "route": "/exhibition/medicine/ach-2006-ipsc",
    "title": {
      "fr": "Cellules souches pluripotentes induites (iPSC)",
      "en": "Induced Pluripotent Stem Cells (iPSC)",
      "ar": "الخلايا الجذعية المحفزة متعددة القدرات",
      "mey": "خلايا جذعية مبرمجة للطب الحديث"
    },
    "description": {
      "fr": "En 2006, Shinya Yamanaka et Kazutoshi Takahashi montrent qu'il est possible de reprogrammer des cellules adultes différenciées en cellules souches pluripotentes grâce à quatre facteurs de transcription. Cette découverte a ouvert la voie à la modélisation de maladies et à la médecine régénérative sans recourir aux embryons humains.",
      "en": "In 2006, Shinya Yamanaka and Kazutoshi Takahashi demonstrated that adult somatic cells can be reprogrammed into pluripotent stem cells using four transcription factors, transforming regenerative medicine and disease modeling.",
      "ar": "في عام 2006، أثبت شينيا ياماناكا وكازوتوشي تاكاهاشي إمكانية إعادة برمجة الخلايا البالغة إلى خلايا جذعية متعددة القدرات باستخدام أربعة عوامل نسخ، مما أحدث ثورة في الطب التجديدي.",
      "mey": "في عام 2006 اكتشفو طريقة ترجع الخلايا العادية خلايا أصلية تعالج الأمراض بلا مشاكل أخلاقية."
    },
    "simpleDescription": {
      "fr": "Des chercheurs ont réussi en 2006 à rajeunir des cellules adultes pour leur redonner la capacité de former presque tous les tissus du corps.",
      "en": "In 2006, scientists learned how to turn ordinary adult cells back into flexible stem cells capable of becoming many body tissues.",
      "ar": "تمكن العلماء عام 2006 من إعادة برمجة خلايا بالغة لتصبح قادرة على التحول إلى أنسجة مختلفة في الجسم.",
      "mey": "العلماء قدرو يرجعو الخلايا الكبيرة شابة باش تصلح أي عضو في الجسم."
    },
    "childDescription": {
      "fr": "Imagine une cellule de peau à qui on redonne la mémoire pour devenir une cellule de cœur ou de muscle : c’est l’exploit de 2006.",
      "en": "Imagine teaching a skin cell to remember how to become a heart or muscle cell — that is the 2006 breakthrough.",
      "ar": "تخيل أن خلية جلد تتعلم من جديد كيف تصبح خلية قلب أو عضلة، هذا ما حدث في 2006.",
      "mey": "تخيل خلية من الجلد تتعلم تولي خلية قلب، هذا اكتشاف زين من 2006."
    },
    "advancedNotes": {
      "fr": "Les facteurs Oct3/4, Sox2, Klf4 et c-Myc (facteurs de Yamanaka) ont été récompensés par le prix Nobel de physiologie ou médecine en 2012.",
      "en": "The four Yamanaka factors (Oct3/4, Sox2, Klf4, c-Myc) earned Shinya Yamanaka the 2012 Nobel Prize in Physiology or Medicine.",
      "ar": "عوامل ياماناكا الأربعة (Oct3/4 وSox2 وKlf4 وc-Myc) نالت جائزة نوبل في الطب عام 2012.",
      "mey": "هاذو أربعة مفاتيح بيولوجية ربحو جائزة نوبل للطب في 2012."
    },
    "socialImpact": {
      "fr": "Tests de médicaments sur tissus humains personnalisés et thérapies cellulaires ciblées.",
      "en": "Personalized human tissue disease modeling and targeted regenerative therapies.",
      "ar": "اختبار الأدوية على أنسجة بشرية مخصصة وتطوير علاجات خلوية.",
      "mey": "عاونت الأطباء يجربو الدواء بسرعة وبأمان."
    },
    "keywords": {
      "fr": [
        "cellules souches",
        "iPSC",
        "Yamanaka",
        "médecine régénérative",
        "2006"
      ],
      "en": [
        "stem cells",
        "iPSC",
        "Yamanaka",
        "regenerative medicine",
        "2006"
      ],
      "ar": [
        "خلايا جذعية",
        "ياماناكا",
        "الطب التجديدي",
        "2006"
      ],
      "mey": [
        "خلايا",
        "طب",
        "علاج",
        "2006"
      ]
    },
    "sources": [
      {
        "id": "ach-2006-ipsc-src-1",
        "label": "The Nobel Prize in Physiology or Medicine 2012 — Shinya Yamanaka",
        "organization": "The Nobel Foundation",
        "year": 2012,
        "type": "institutional",
        "url": "https://www.nobelprize.org/prizes/medicine/2012/yamanaka/facts/"
      }
    ],
    "relatedIds": [
      "ach-2012-crispr",
      "ach-2020-mrna"
    ]
  },
  {
    "id": "ach-2007-crpd",
    "year": 2007,
    "category": "human-rights",
    "status": "historical",
    "route": "/exhibition/human-rights/ach-2007-crpd",
    "title": {
      "fr": "Convention internationale pour les droits des personnes handicapées",
      "en": "UN Convention on the Rights of Persons with Disabilities",
      "ar": "اتفاقية الأمم المتحدة لحقوق الأشخاص ذوي الإعاقة",
      "mey": "اتفاقية دولية تحمي حقوق ذوي الاحتياجات الخاصة"
    },
    "description": {
      "fr": "Ouverte à la signature en 2007, la CDPH consacre l'accessibilité numérique, physique et éducative comme un droit humain fondamental à l'échelle mondiale, imposant la conception universelle des technologies et des espaces publics.",
      "en": "Opened for signature in 2007, the UN CRPD established physical, educational, and digital accessibility as fundamental human rights worldwide, advancing universal design.",
      "ar": "فُتحت للتوقيع عام 2007 ورسّخت إمكانية الوصول الرقمي والمادي والتعليمي كحق أساسي من حقوق الإنسان عالمياً.",
      "mey": "بدات في 2007 باش تضمن للناس كاملين حقهم في القراية والتنقل والولوج الرقمي."
    },
    "simpleDescription": {
      "fr": "Depuis 2007, un traité mondial reconnaît que rendre les lieux, les écoles et les outils numériques accessibles est un droit humain.",
      "en": "Since 2007, a global treaty recognizes making schools, places, and digital tools accessible as a human right.",
      "ar": "منذ 2007، تعترف معاهدة دولية بأن إتاحة المدارس والأماكن والأدوات الرقمية حق إنساني.",
      "mey": "من 2007 ولا حق كل إنسان يدخل للمدرسة والإنترنت بلا عوائق."
    },
    "childDescription": {
      "fr": "En 2007, les pays du monde entier ont promis que personne ne serait laissé de côté à l’école, dans les musées ou sur Internet.",
      "en": "In 2007, countries promised that no one should be left out at school, in museums, or online.",
      "ar": "في 2007، اتفقت الدول على ألا يُترك أحد خارج المدرسة أو المتحف أو الإنترنت.",
      "mey": "في 2007 تعاهدو الدول ما يخلو حد خارج القراية ولا المتحف."
    },
    "advancedNotes": {
      "fr": "L'article 9 de la Convention définit l'obligation d'accessibilité aux systèmes et technologies de l'information et de la communication.",
      "en": "Article 9 explicitly mandates accessibility to information and communications technologies and systems.",
      "ar": "تنص المادة 9 من الاتفاقية صراحةً على إتاحة تكنولوجيا المعلومات والاتصالات.",
      "mey": "المادة 9 تفرض الولوج الساهل للتكنولوجيا والمعلومات."
    },
    "socialImpact": {
      "fr": "Adoption mondiale des standards WCAG et des normes d'inclusion dans les services publics.",
      "en": "Worldwide adoption of digital accessibility standards and inclusive public infrastructure.",
      "ar": "انتشار معايير الإتاحة الرقمية والبنى التحتية الشاملة.",
      "mey": "خلات المواقع والأماكن العمومية ساهلة للجميع."
    },
    "keywords": {
      "fr": [
        "accessibilité",
        "handicap",
        "droits humains",
        "ONU",
        "inclusion",
        "2007"
      ],
      "en": [
        "accessibility",
        "disability rights",
        "UN CRPD",
        "inclusion",
        "2007"
      ],
      "ar": [
        "إتاحة",
        "حقوق الإنسان",
        "ذوي الإعاقة",
        "شمول",
        "2007"
      ],
      "mey": [
        "إعاقة",
        "حقوق",
        "ولج",
        "2007"
      ]
    },
    "sources": [
      {
        "id": "ach-2007-crpd-src-1",
        "label": "Convention on the Rights of Persons with Disabilities (CRPD)",
        "organization": "United Nations DESA",
        "year": 2007,
        "type": "institutional",
        "url": "https://social.desa.un.org/issues/disability/crpd/convention-on-the-rights-of-persons-with-disabilities-crpd"
      }
    ],
    "relatedIds": [
      "ach-2015-sdgs",
      "ach-2025-frugal-ai"
    ]
  },
  {
    "id": "ach-2008-lhc",
    "year": 2008,
    "category": "science",
    "status": "historical",
    "route": "/exhibition/science/ach-2008-lhc",
    "title": {
      "fr": "Mise en service du Grand collisionneur de hadrons (LHC)",
      "en": "Large Hadron Collider (LHC) First Beam",
      "ar": "بدء تشغيل مصادم الهادرونات الكبير",
      "mey": "انطلاق أكبر مسرع ذرات في العالم"
    },
    "description": {
      "fr": "Inauguré en 2008 au CERN près de Genève, l'anneau supraconducteur de 27 km a permis d'explorer la physique fondamentale et de confirmer l'existence du boson de Higgs en 2012 grâce à une coopération scientifique de plus de 100 pays.",
      "en": "Launched in 2008 at CERN, the 27 km superconducting accelerator enabled fundamental particle physics experiments and led to the 2012 confirmation of the Higgs boson through global scientific collaboration.",
      "ar": "بدأ تشغيل المسرع الفائق التوصيل بطول 27 كم في سيرن عام 2008، وأدى إلى اكتشاف بوزون هيغز عام 2012 بتعاون أكثر من 100 دولة.",
      "mey": "في 2008 خدمو أكبر نفق علمي تحت الأرض باش يفهمو أصل المادة والكون."
    },
    "simpleDescription": {
      "fr": "En 2008, des milliers de scientifiques ont lancé le plus grand accélérateur de particules du monde pour comprendre les briques de la matière.",
      "en": "In 2008, thousands of scientists started the largest particle accelerator ever built to study the building blocks of matter.",
      "ar": "في 2008 بدأ آلاف العلماء تشغيل أكبر مسرع جسيمات لفهم مكونات المادة.",
      "mey": "في 2008 العلماء بداو تجربة كبيرة باش يفهمو كيفاش تبنات المادة."
    },
    "childDescription": {
      "fr": "Un immense anneau souterrain de 27 kilomètres fait voyager des particules minuscules presque à la vitesse de la lumière pour percer les secrets de l’univers.",
      "en": "A 27 km underground ring races tiny particles near light speed to uncover how the universe works.",
      "ar": "حلقة عملاقة تحت الأرض بطول 27 كيلومتراً تسرّع جسيمات صغيرة جداً لاكتشاف أسرار الكون.",
      "mey": "دائرة كبيرة تحت الأرض تجري فيها ذرات صغار باش نعرفو أسرار الكون."
    },
    "advancedNotes": {
      "fr": "Détecteurs ATLAS et CMS, refroidissement à 1,9 K par hélium superfluide, grille de calcul distribuée mondiale.",
      "en": "Operated with ATLAS and CMS detectors cooled to 1.9 K via superfluid helium and backed by the Worldwide LHC Computing Grid.",
      "ar": "يعمل بكاشفات ATLAS وCMS وتبريد بالهيليوم الفائق عند 1.9 كلفن وشبكة حوسبة عالمية.",
      "mey": "يبرد بالهيليوم ويعاونو آلاف الحواسيب في العالم كامل."
    },
    "socialImpact": {
      "fr": "Modèle mondial de diplomatie scientifique ouverte et d'innovation en imagerie médicale et supraconductivité.",
      "en": "Benchmark for open scientific diplomacy and spin-offs in medical imaging and cryogenics.",
      "ar": "نموذج عالمي للتعاون العلمي المفتوح وتطبيقات التصوير الطبي.",
      "mey": "بين أن تعاون العلماء من كل البلدان يجيب نتائج كبيرة."
    },
    "keywords": {
      "fr": [
        "CERN",
        "LHC",
        "boson de Higgs",
        "physique",
        "2008"
      ],
      "en": [
        "CERN",
        "LHC",
        "Higgs boson",
        "particle physics",
        "2008"
      ],
      "ar": [
        "سيرن",
        "مصادم الهادرونات",
        "هيغز",
        "فيزياء",
        "2008"
      ],
      "mey": [
        "سيرن",
        "فيزياء",
        "مادة",
        "2008"
      ]
    },
    "sources": [
      {
        "id": "ach-2008-lhc-src-1",
        "label": "The Large Hadron Collider",
        "organization": "CERN",
        "year": 2008,
        "type": "scientific",
        "url": "https://home.cern/science/accelerators/large-hadron-collider"
      }
    ],
    "relatedIds": [
      "ach-2015-ligo",
      "ach-2019-eht"
    ]
  },
  {
    "id": "ach-2009-solar-pv",
    "year": 2009,
    "category": "energy",
    "status": "historical",
    "route": "/exhibition/energy/ach-2009-solar-pv",
    "title": {
      "fr": "Effondrement du coût du solaire photovoltaïque",
      "en": "Solar Photovoltaics Cost Revolution",
      "ar": "ثورة انخفاض تكلفة الطاقة الشمسية الكهروضوئية",
      "mey": "رخص ألواح الطاقة الشمسية في العالم"
    },
    "description": {
      "fr": "À partir de 2009–2010, l'industrialisation mondiale des cellules au silicium cristallin et les politiques de transition ont déclenché une baisse de près de 90 % du coût de l'électricité solaire en une décennie, rendant le solaire compétitif même dans les régions isolées.",
      "en": "Beginning around 2009–2010, global manufacturing scale-up drove nearly a 90% drop in utility solar PV electricity costs over the following decade, making clean energy accessible in off-grid regions.",
      "ar": "ابتداءً من 2009–2010، أدى التوسع الصناعي في ألواح السيليكون إلى خفض تكلفة الكهرباء الشمسية بنحو 90% خلال عقد واحد.",
      "mey": "من 2009 بدات الألواح الشمسية ترخص بسرعة وولات تعطي الضو للمناطق البعيدة."
    },
    "simpleDescription": {
      "fr": "À partir de 2009, les panneaux solaires sont devenus beaucoup moins chers et plus efficaces, permettant d'électrifier des millions de foyers.",
      "en": "From 2009 onward, solar panels became dramatically cheaper and more efficient, powering millions of homes.",
      "ar": "منذ 2009 أصبحت الألواح الشمسية أرخص وأكثر كفاءة مما أوصل الكهرباء لملايين المنازل.",
      "mey": "من 2009 ولات الطاقة الشمسية رخيصة وقادرة تضوي ديار بزاف."
    },
    "childDescription": {
      "fr": "Transformer la lumière du soleil en électricité coûte désormais bien moins cher, même pour les villages loin des grands réseaux.",
      "en": "Turning sunlight into electricity became far more affordable, even for remote villages.",
      "ar": "تحويل ضوء الشمس إلى كهرباء أصبح أرخص بكثير حتى للقرى البعيدة.",
      "mey": "تحويل شمس النهار لضو رخيص ولا ساهل حتى للقرى البعيدة."
    },
    "advancedNotes": {
      "fr": "L'Agence internationale de l'énergie (IEA) et l'IRENA documentent la courbe d'apprentissage historique du photovoltaïque dès la fin des années 2000.",
      "en": "IEA and IRENA reports document the steep photovoltaic learning curve accelerating from 2009 onward.",
      "ar": "وثقت وكالة الطاقة الدولية وإيرينا منحنى التعلم المتسارع للطاقة الشمسية منذ أواخر العقد الأول من الألفية.",
      "mey": "تقارير الطاقة الدولية بينت كيفاش نقص الثمن في عشر سنين."
    },
    "socialImpact": {
      "fr": "Micro-réseaux ruraux en Afrique de l’Ouest et au Sahel et réduction de la dépendance fossile.",
      "en": "Rural microgrids across the Sahel and West Africa, reducing reliance on fossil generators.",
      "ar": "شبكات شمسية محلية في الساحل وغرب أفريقيا وتقليص الاعتماد على الوقود الأحفوري.",
      "mey": "ضو نضيف ورخيص في البوادي والمدن في موريتانيا والساحل."
    },
    "keywords": {
      "fr": [
        "énergie solaire",
        "photovoltaïque",
        "transition énergétique",
        "Sahel",
        "2009"
      ],
      "en": [
        "solar power",
        "photovoltaics",
        "clean energy",
        "microgrid",
        "2009"
      ],
      "ar": [
        "طاقة شمسية",
        "ألواح شمسية",
        "طاقة متجددة",
        "2009"
      ],
      "mey": [
        "طاقة شمسية",
        "شمس",
        "ضو",
        "2009"
      ]
    },
    "sources": [
      {
        "id": "ach-2009-solar-pv-src-1",
        "label": "Renewable Power Generation Costs",
        "organization": "IRENA",
        "year": 2023,
        "type": "institutional",
        "url": "https://www.irena.org/Energy-Transition/Technology/Solar-energy"
      }
    ],
    "relatedIds": [
      "ach-2015-paris",
      "ach-2022-fusion"
    ]
  },
  {
    "id": "ach-2010-clean-water-tech",
    "year": 2010,
    "category": "environment",
    "status": "historical",
    "route": "/exhibition/environment/ach-2010-clean-water-tech",
    "title": {
      "fr": "Dessalement solaire et membranes économes en énergie",
      "en": "Energy-Efficient Reverse Osmosis & Solar Desalination",
      "ar": "التحلية الموفرة للطاقة والتحلية الشمسية للمياه",
      "mey": "تحلية مية البحر بالطاقة الشمسية وبأقل كلفة"
    },
    "description": {
      "fr": "À partir de 2010, les membranes d'osmose inverse nouvelle génération et les systèmes de récupération d'énergie divisent par plus de deux la consommation électrique du dessalement, soutenant l'accès à l'eau potable dans les zones côtières arides.",
      "en": "From 2010 onward, next-generation reverse-osmosis membranes and pressure-recovery devices cut desalination energy demand sharply, supporting potable water security in arid coastal regions.",
      "ar": "منذ 2010 خفضت أغشية التناضح العكسي الحديثة واسترداد الطاقة استهلاك كهرباء التحلية بشكل كبير لدعم الأمن المائي في المناطق الساحلية الجافة.",
      "mey": "من 2010 تطور تصفيّة مية البحر بطرق تقتصد الضو وتوفر الما الصالح للشرب في السواحل."
    },
    "simpleDescription": {
      "fr": "Des filtres modernes et des récupérateurs d’énergie permettent de transformer l’eau salée en eau potable avec beaucoup moins d’électricité.",
      "en": "Modern membranes and energy recovery systems turn seawater into drinking water using far less power.",
      "ar": "تحوّل الأغشية الحديثة مياه البحر إلى مياه شرب باستهلاك كهرباء أقل بكثير.",
      "mey": "فلترات جداد يرجعو مية البحر حلوة للشرب بضو قليل."
    },
    "childDescription": {
      "fr": "Des filtres minuscules enlèvent le sel de l’eau de mer pour donner de l’eau douce aux villes près du désert.",
      "en": "Tiny filters take salt out of ocean water to bring fresh drinking water to desert coasts.",
      "ar": "فلاتر دقيقة جداً تزيل الملح من ماء البحر لتوفير ماء عذب للمدن الساحلية.",
      "mey": "فلترات رقاق يحيدو الملح من البحر باش يعطو ما حلو."
    },
    "advancedNotes": {
      "fr": "Échangeurs de pression isobares et couplage direct aux centrales solaires côtières.",
      "en": "Isobaric pressure exchangers paired directly with coastal solar plants.",
      "ar": "مبادلات الضغط متساوية الضغط والربط المباشر بمحطات الطاقة الشمسية الساحلية.",
      "mey": "توفير الطاقة بربطها مع الطاقة الشمسية."
    },
    "socialImpact": {
      "fr": "Sécurité hydrique des littoraux arides comme Nouakchott et la façade atlantique.",
      "en": "Water resilience for arid coastal cities.",
      "ar": "تعزيز الأمن المائي للمدن الساحلية الجافة مثل نواكشوط.",
      "mey": "حل مهم لتوفير الما الصالح في المدن الساحلية بحال نواكشوط."
    },
    "keywords": {
      "fr": [
        "eau potable",
        "dessalement",
        "environnement",
        "solaire",
        "Nouakchott",
        "2010"
      ],
      "en": [
        "desalination",
        "clean water",
        "reverse osmosis",
        "environment",
        "2010"
      ],
      "ar": [
        "تحلية المياه",
        "ماء شرب",
        "بيئة",
        "نواكشوط",
        "2010"
      ],
      "mey": [
        "ما",
        "تحلية",
        "بحر",
        "نواكشوط",
        "2010"
      ]
    },
    "sources": [
      {
        "id": "ach-2010-clean-water-tech-src-1",
        "label": "UN-Water — Water Scarcity and Unconventional Water Resources",
        "organization": "United Nations Water",
        "year": 2022,
        "type": "institutional",
        "url": "https://www.unwater.org/water-facts/water-scarcity"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2030-sahel-green-water"
    ]
  },
  {
    "id": "ach-2011-moocs",
    "year": 2011,
    "category": "education",
    "status": "historical",
    "route": "/exhibition/education/ach-2011-moocs",
    "title": {
      "fr": "Essor mondial des cours ouverts en ligne (MOOC)",
      "en": "Global Rise of Massive Open Online Courses (MOOCs)",
      "ar": "انتشار المساقات التعليمية المفتوحة عالمياً",
      "mey": "انتشار الدروس الجامعية المفتوحة على الإنترنت"
    },
    "description": {
      "fr": "En 2011, les premiers cours universitaires gratuits ouverts à plus de 100 000 apprenants démontrent qu'un enseignement scientifique de haut niveau peut franchir les frontières géographiques et économiques.",
      "en": "In 2011, the first university-level online courses enrolling over 100,000 learners proved high-quality education could cross geographic and economic borders.",
      "ar": "في 2011، أثبتت أولى الدورات الجامعية المفتوحة لأكثر من 100 ألف متعلم أن التعليم العالي قادر على تجاوز الحدود.",
      "mey": "في 2011 بدات الجامعات تعطي دروسها بالمجان لأي حد عندو إنترنت في العالم."
    },
    "simpleDescription": {
      "fr": "En 2011, des universités ont ouvert leurs cours en ligne gratuitement à des centaines de milliers d'étudiants dans le monde.",
      "en": "In 2011, universities opened free online courses to hundreds of thousands of learners worldwide.",
      "ar": "في 2011 فتحت جامعات دروسها مجاناً عبر الإنترنت لمئات الآلاف حول العالم.",
      "mey": "في 2011 قراية الجامعة ولات متاحة بالمجان على الشبكة."
    },
    "childDescription": {
      "fr": "À partir de 2011, on a pu suivre des cours de grandes universités depuis une simple salle de classe ou un téléphone.",
      "en": "Starting in 2011, students anywhere could join university lessons from a classroom or phone.",
      "ar": "منذ 2011 أصبح بإمكان التلاميذ متابعة دروس جامعية كبرى من أي مكان.",
      "mey": "تلميذ في أي مدينة يقدر يقرا مع أساتذة كبار بالتلفون."
    },
    "advancedNotes": {
      "fr": "Ce mouvement a inspiré les Ressources Éducatives Libres (REL) soutenues par l’UNESCO et les plateformes hors-ligne pour zones à faible bande passante.",
      "en": "The movement reinforced UNESCO Open Educational Resources (OER) and offline-first learning caches in low-bandwidth regions.",
      "ar": "عزز هذا التحول مبادرة الموارد التعليمية المفتوحة التابعة لليونسكو وتطبيقات التعليم دون اتصال.",
      "mey": "هاد الشي شجع مشاريع القراية المفتوحة حتى بلا إنترنت دائم."
    },
    "socialImpact": {
      "fr": "Accès élargi aux formations en informatique, langues et sciences pour les jeunes.",
      "en": "Expanded access to computer science, engineering, and multilingual learning.",
      "ar": "توسيع الوصول إلى علوم الحاسوب والهندسة واللغات.",
      "mey": "فتح أبواب جديدة للشباب يتعلمو البرمجة والعلوم."
    },
    "keywords": {
      "fr": [
        "éducation",
        "MOOC",
        "UNESCO",
        "cours ouverts",
        "2011"
      ],
      "en": [
        "education",
        "MOOC",
        "open learning",
        "UNESCO",
        "2011"
      ],
      "ar": [
        "تعليم",
        "مساقات مفتوحة",
        "اليونسكو",
        "2011"
      ],
      "mey": [
        "قراية",
        "تعليم",
        "دروس",
        "2011"
      ]
    },
    "sources": [
      {
        "id": "ach-2011-moocs-src-1",
        "label": "Open Educational Resources (OER)",
        "organization": "UNESCO",
        "year": 2019,
        "type": "institutional",
        "url": "https://www.unesco.org/en/open-educational-resources"
      }
    ],
    "relatedIds": [
      "ach-2007-crpd",
      "ach-2025-frugal-ai"
    ]
  },
  {
    "id": "ach-2012-crispr",
    "year": 2012,
    "category": "medicine",
    "status": "historical",
    "route": "/exhibition/medicine/ach-2012-crispr",
    "title": {
      "fr": "Édition génomique programmable CRISPR-Cas9",
      "en": "CRISPR-Cas9 Programmable Gene Editing",
      "ar": "تقنية التحرير الجيني المبرمج كريسبر-كاس9",
      "mey": "مقص الجينات الدقيق لعلاج الأمراض الوراثية"
    },
    "description": {
      "fr": "En 2012, Jennifer Doudna et Emmanuelle Charpentier publient la programmation des ciseaux moléculaires CRISPR-Cas9 pour couper et corriger l'ADN avec une précision sans précédent, ouvrant l'ère des thérapies géniques contre la drépanocytose et d'autres maladies.",
      "en": "In 2012, Jennifer Doudna and Emmanuelle Charpentier showed that CRISPR-Cas9 can be programmed with guide RNA to cut DNA at targeted locations, enabling therapies for genetic disorders such as sickle cell disease.",
      "ar": "في 2012 أظهرت جنيفر دودنا وإيمانويل شاربنتييه إمكانية برمجة مقص كريسبر-كاس9 الجزيئي لتعديل الحمض النووي بدقة عالية.",
      "mey": "في 2012 اكتشفو أداة دقيقة تعدل الجينات وتعالج أمراض وراثية صعيبة."
    },
    "simpleDescription": {
      "fr": "Des scientifiques ont créé en 2012 des ciseaux biologiques guidés par ARN capables de corriger des erreurs précises dans l’ADN.",
      "en": "In 2012, researchers created RNA-guided molecular scissors that can fix specific typos in DNA.",
      "ar": "في 2012 ابتكر الباحثون مقصاً جزيئياً يصحح أخطاء محددة في الحمض النووي.",
      "mey": "في 2012 صنعو مقص دقيق يصلح الأخطاء في الجينات."
    },
    "childDescription": {
      "fr": "C’est comme un correcteur d’orthographe microscopique pour le livre de la vie qu’est l’ADN.",
      "en": "It works like a tiny spell-checker for the DNA instruction book inside living cells.",
      "ar": "يشبه مصححاً إملائياً مجهرياً لكتاب التعليمات داخل خلايانا.",
      "mey": "بحال مصحح صغير يصلح الحروف الغالطة في كتاب الحياة."
    },
    "advancedNotes": {
      "fr": "Prix Nobel de chimie 2020 attribué à Emmanuelle Charpentier et Jennifer Doudna; premières thérapies approuvées en 2023.",
      "en": "Awarded the 2020 Nobel Prize in Chemistry; first CRISPR-based therapy approved clinically in 2023.",
      "ar": "حازتا جائزة نوبل في الكيمياء 2020، واعتمدت أولى العلاجات السريرية عام 2023.",
      "mey": "ربحت جائزة نوبل للكيمياء في 2020 وبداو يعالجو بيها مرضى حقيقيين."
    },
    "socialImpact": {
      "fr": "Espoir thérapeutique pour les maladies génétiques du sang et amélioration de cultures résilientes au climat.",
      "en": "Curative therapies for inherited blood disorders and climate-resilient crop research.",
      "ar": "أمل علاجي لأمراض الدم الوراثية وتحسين المحاصيل المقاومة للجفاف.",
      "mey": "أمل كبير لمرضى فقر الدم المنجلي وتطوير زراعة تقاوم الجفاف."
    },
    "keywords": {
      "fr": [
        "CRISPR",
        "ADN",
        "génétique",
        "Doudna",
        "Charpentier",
        "2012"
      ],
      "en": [
        "CRISPR",
        "DNA",
        "gene editing",
        "Doudna",
        "Charpentier",
        "2012"
      ],
      "ar": [
        "كريسبر",
        "الحمض النووي",
        "تعديل جيني",
        "2012"
      ],
      "mey": [
        "جينات",
        "كريسبر",
        "علاج",
        "2012"
      ]
    },
    "sources": [
      {
        "id": "ach-2012-crispr-src-1",
        "label": "The Nobel Prize in Chemistry 2020 — Genetic scissors",
        "organization": "The Nobel Foundation",
        "year": 2020,
        "type": "scientific",
        "url": "https://www.nobelprize.org/prizes/chemistry/2020/press-release/"
      }
    ],
    "relatedIds": [
      "ach-2006-ipsc",
      "ach-2020-mrna",
      "ach-2021-alphafold"
    ]
  },
  {
    "id": "ach-2013-iot-sensors",
    "year": 2013,
    "category": "technology",
    "status": "historical",
    "route": "/exhibition/technology/ach-2013-iot-sensors",
    "title": {
      "fr": "Capteurs environnementaux basse consommation et réseaux IoT ouverts",
      "en": "Low-Power Environmental Sensors & Open IoT Monitoring",
      "ar": "حساسات البيئة منخفضة الطاقة وشبكات الرصد المفتوحة",
      "mey": "حساسات صغار تراقب الجو والما بطاقة ضعيفة"
    },
    "description": {
      "fr": "À partir de 2013, la miniaturisation des microcontrôleurs basse consommation et des protocoles longue portée (LoRaWAN) permet de déployer des stations météo et de qualité de l'air autonomes sur simple panneau solaire.",
      "en": "From 2013 onward, ultra-low-power microcontrollers and long-range radio links enabled autonomous air-quality and weather stations powered by tiny solar panels.",
      "ar": "منذ 2013 أتاحت المتحكمات الدقيقة منخفضة الطاقة والاتصالات طويلة المدى نشر محطات رصد جوي وبيئي تعمل بالطاقة الشمسية.",
      "mey": "من 2013 ولاو يخدمو أجهزة صغار يقيسو جودة الهوا والمطر بالشمس برك."
    },
    "simpleDescription": {
      "fr": "De petits capteurs autonomes mesurent la pluie, la chaleur et la qualité de l’air avec une énergie minuscule.",
      "en": "Tiny autonomous sensors measure rain, heat, and air quality using minuscule amounts of power.",
      "ar": "حساسات صغيرة تقيس الأمطار والحرارة وجودة الهواء بطاقة ضئيلة جداً.",
      "mey": "أجهزة صغار يقيسو الجو والمطر بضو قليل بزاف."
    },
    "childDescription": {
      "fr": "Des mini stations météo grosses comme une boîte d’allumettes aident les agriculteurs et les villes à prévoir la pluie.",
      "en": "Matchbox-sized weather stations help farmers and towns track rain and heat.",
      "ar": "محطات طقس صغيرة بحجم علبة الثقاب تساعد المزارعين والمدن على رصد الأمطار.",
      "mey": "جهاز صغير يعاون الفلاح يعرف وقت المطر."
    },
    "advancedNotes": {
      "fr": "Consommation en veille de quelques microampères et transmission longue portée sub-GHz.",
      "en": "Microamp deep-sleep states paired with sub-GHz LPWAN telemetry.",
      "ar": "استهلاك بالميكروأمبير في وضع السكون مع إرسال طويل المدى.",
      "mey": "تخدم شهور ببطارية صغيرة."
    },
    "socialImpact": {
      "fr": "Alertes précoces d’inondations et agriculture de précision accessible.",
      "en": "Early flood warnings and affordable precision agriculture.",
      "ar": "الإنذار المبكر بالفيضانات والزراعة الدقيقة.",
      "mey": "تنبيه مبكر من السيول وعون للفلاحة."
    },
    "keywords": {
      "fr": [
        "capteurs",
        "LoRaWAN",
        "IoT",
        "météo",
        "technologie",
        "2013"
      ],
      "en": [
        "sensors",
        "IoT",
        "LoRaWAN",
        "weather",
        "technology",
        "2013"
      ],
      "ar": [
        "حساسات",
        "إنترنت الأشياء",
        "طقس",
        "تكنولوجيا",
        "2013"
      ],
      "mey": [
        "حساسات",
        "طقس",
        "تكنولوجيا",
        "2013"
      ]
    },
    "sources": [
      {
        "id": "ach-2013-iot-sensors-src-1",
        "label": "Early Warnings for All Initiative",
        "organization": "World Meteorological Organization (WMO)",
        "year": 2023,
        "type": "institutional",
        "url": "https://public.wmo.int/en/earlywarningsforall"
      }
    ],
    "relatedIds": [
      "ach-2010-clean-water-tech",
      "ach-2024-webassembly"
    ]
  },
  {
    "id": "ach-2014-rosetta",
    "year": 2014,
    "category": "space",
    "status": "historical",
    "route": "/exhibition/space/ach-2014-rosetta",
    "title": {
      "fr": "Atterrissage de Philae sur la comète Tchouri (Mission Rosetta)",
      "en": "Rosetta & Philae First Soft Landing on a Comet",
      "ar": "هبوط المسبار فيلاي على المذنب تشوري ضمن مهمة روزيتا",
      "mey": "أول هبوط لمسبار فضائي على مذنب في الفضاء"
    },
    "description": {
      "fr": "En novembre 2014, la sonde européenne Rosetta largue le module Philae sur la comète 67P/Tchourioumov-Guérassimenko après un voyage de dix ans, réalisant le premier atterrissage contrôlé sur un noyau cométaire.",
      "en": "In November 2014, ESA’s Rosetta spacecraft deployed the Philae lander onto comet 67P/Churyumov–Gerasimenko after a ten-year journey, achieving humanity’s first soft landing on a comet.",
      "ar": "في نوفمبر 2014، أنزلت مركبة روزيتا الأوروبية المسبار فيلاي على سطح المذنب 67P بعد رحلة دامت عشر سنوات.",
      "mey": "في 2014 وصل مسبار أوروبي من بعد عشر سنين وحط فوق مذنب جليدي في الفضاء."
    },
    "simpleDescription": {
      "fr": "En 2014, une sonde spatiale a réussi pour la première fois à se poser sur une comète filant dans l’espace.",
      "en": "In 2014, a spacecraft landed on a fast-moving comet for the first time in history.",
      "ar": "في 2014، هبطت مركبة فضائية لأول مرة على مذنب متحرك في الفضاء.",
      "mey": "في 2014 قدر الإنسان يحط آلة فوق مذنب ماشي بسرعة في السماء."
    },
    "childDescription": {
      "fr": "Après dix ans de voyage, un petit robot grand comme une machine à laver s’est posé sur une boule de glace géante dans l’espace.",
      "en": "After a ten-year journey, a washing-machine-sized robot landed on a giant flying ice mountain in space.",
      "ar": "بعد رحلة عشر سنوات، هبط روبوت صغير على جبل جليدي طائر في الفضاء.",
      "mey": "روبوت صغير سافر عشر سنين وحط فوق جبل ثلج طاير في الفضاء."
    },
    "advancedNotes": {
      "fr": "Analyse isotopique de la glace et détection de molécules organiques prébiotiques dont la glycine.",
      "en": "Instruments analyzed cometary ice isotopes and detected prebiotic organic molecules including glycine.",
      "ar": "حللت الأجهزة نظائر الجليد ورصدت جزيئات عضوية أولية مثل الغلايسين.",
      "mey": "قاسو الثلج ولقاو فيه مواد أصلية تشبه مكونات الحياة."
    },
    "socialImpact": {
      "fr": "Compréhension de l’origine de l’eau et des briques organiques sur Terre.",
      "en": "Deeper understanding of how water and organic compounds reached early Earth.",
      "ar": "فهم أعمق لأصل المياه والمركبات العضوية على كوكب الأرض.",
      "mey": "عاونتنا نفهمو منين جا الما في الأرض بكري."
    },
    "keywords": {
      "fr": [
        "Rosetta",
        "Philae",
        "ESA",
        "comète",
        "espace",
        "2014"
      ],
      "en": [
        "Rosetta",
        "Philae",
        "ESA",
        "comet",
        "space",
        "2014"
      ],
      "ar": [
        "روزيتا",
        "فيلاي",
        "مذنب",
        "فضاء",
        "2014"
      ],
      "mey": [
        "فضاء",
        "مذنب",
        "روزيتا",
        "2014"
      ]
    },
    "sources": [
      {
        "id": "ach-2014-rosetta-src-1",
        "label": "Rosetta: Touchdown on a Comet",
        "organization": "European Space Agency (ESA)",
        "year": 2014,
        "type": "scientific",
        "url": "https://www.esa.int/Science_Exploration/Space_Science/Rosetta"
      }
    ],
    "relatedIds": [
      "ach-2019-eht",
      "ach-2021-jwst"
    ]
  },
  {
    "id": "ach-2015-ligo",
    "year": 2015,
    "category": "science",
    "status": "historical",
    "route": "/exhibition/science/ach-2015-ligo",
    "title": {
      "fr": "Première détection directe des ondes gravitationnelles (LIGO)",
      "en": "First Direct Detection of Gravitational Waves (LIGO)",
      "ar": "أول رصد مباشر لموجات الجاذبية (ليغو)",
      "mey": "أول سماع لموجات الجاذبية في الكون"
    },
    "description": {
      "fr": "En septembre 2015, les interféromètres LIGO mesurent pour la première fois les ondulations de l'espace-temps générées par la fusion de deux trous noirs, confirmant une prédiction d'Albert Einstein vieille d'un siècle.",
      "en": "In September 2015, the LIGO observatories measured ripples in spacetime from two colliding black holes, confirming Einstein’s century-old prediction and opening gravitational-wave astronomy.",
      "ar": "في سبتمبر 2015، رصد مرصدا ليغو لأول مرة تموجات الزمكان الناتجة عن اندماج ثقبين أسودين.",
      "mey": "في 2015 التقطو موجات جاية من تصادم ثقوب سوداء بعيدة بزاف، وصدقو كلام أينشتاين."
    },
    "simpleDescription": {
      "fr": "En 2015, des lasers ultra-précis ont détecté de minuscules vibrations de l’espace causées par la collision de deux trous noirs.",
      "en": "In 2015, ultra-precise lasers detected tiny ripples in space caused by two colliding black holes.",
      "ar": "في 2015 رصدت أجهزة ليزر فائقة الدقة اهتزازات ضئيلة في الفضاء ناتجة عن تصادم ثقبين أسودين.",
      "mey": "في 2015 قاسو بالليزر هزة صغيرة في الفضاء جاية من تصادم نجمين مظلمين."
    },
    "childDescription": {
      "fr": "Quand deux trous noirs se rencontrent très loin dans l’espace, ils font vibrer l’univers comme un caillou lancé dans un lac.",
      "en": "When two black holes collide far away, they make ripples in space like a pebble dropped in a pond.",
      "ar": "عندما يصطدم ثقبان أسودان بعيدان، يحدثان تموجات في الفضاء كحجر يُلقى في بركة ماء.",
      "mey": "كي يتلاقاو ثقبين في الفضاء يديرو موجات بحال الحجرة في البحر."
    },
    "advancedNotes": {
      "fr": "Variation de longueur inférieure à un millième de diamètre de proton sur des bras de 4 km; prix Nobel de physique 2017.",
      "en": "Detected length shifts smaller than one-thousandth of a proton width across 4 km laser arms; 2017 Nobel Prize in Physics.",
      "ar": "تم رصد تغيّر طولي أصغر من جزء من ألف من قطر البروتون؛ نال الاكتشاف جائزة نوبل للفيزياء 2017.",
      "mey": "قياس دقيق بزاف ربح جائزة نوبل للفيزياء في 2017."
    },
    "socialImpact": {
      "fr": "Naissance de l’astronomie multi-messagers combinant lumière et gravité.",
      "en": "Birth of multi-messenger astronomy combining gravitational waves and light.",
      "ar": "ولادة علم الفلك متعدد الرسل الذي يجمع بين الضوء والجاذبية.",
      "mey": "عطى لعلماء الفلك عين وذن جديدة يشوفو بيها الكون."
    },
    "keywords": {
      "fr": [
        "LIGO",
        "ondes gravitationnelles",
        "Einstein",
        "trous noirs",
        "2015"
      ],
      "en": [
        "LIGO",
        "gravitational waves",
        "Einstein",
        "black holes",
        "2015"
      ],
      "ar": [
        "ليغو",
        "موجات الجاذبية",
        "أينشتاين",
        "ثقوب سوداء",
        "2015"
      ],
      "mey": [
        "جاذبية",
        "فضاء",
        "موجات",
        "2015"
      ]
    },
    "sources": [
      {
        "id": "ach-2015-ligo-src-1",
        "label": "The Nobel Prize in Physics 2017 — LIGO",
        "organization": "The Nobel Foundation",
        "year": 2017,
        "type": "scientific",
        "url": "https://www.nobelprize.org/prizes/physics/2017/press-release/"
      }
    ],
    "relatedIds": [
      "ach-2008-lhc",
      "ach-2019-eht"
    ]
  },
  {
    "id": "ach-2015-paris",
    "year": 2015,
    "category": "environment",
    "status": "historical",
    "route": "/exhibition/environment/ach-2015-paris",
    "title": {
      "fr": "Accord de Paris sur le climat et Objectifs de développement durable",
      "en": "Paris Climate Agreement & UN Sustainable Development Goals",
      "ar": "اتفاق باريس للمناخ وأهداف التنمية المستدامة",
      "mey": "اتفاق باريس لحماية المناخ والتنمية المستدامة"
    },
    "description": {
      "fr": "Adopté en 2015 par près de 196 parties, l'Accord de Paris fixe un cadre universel de coopération climatique visant à contenir le réchauffement mondial bien en deçà de 2 °C tout en soutenant l'adaptation et la transition juste.",
      "en": "Adopted in 2015 alongside the UN 2030 Agenda, the Paris Agreement united nearly all nations under a shared framework to limit global warming well below 2 °C and strengthen climate resilience.",
      "ar": "اعتمده العالم عام 2015 إلى جانب أهداف 2030، ووضع إطاراً دولياً للحد من الاحترار العالمي دون درجتين مئويتين وتعزيز الصمود المناخي.",
      "mey": "في 2015 تفاهمو دول العالم ينقصو التلوث ويحمو الكوكب من الحر."
    },
    "simpleDescription": {
      "fr": "En 2015, presque tous les pays du monde se sont mis d’accord pour freiner le réchauffement climatique et protéger les populations vulnérables.",
      "en": "In 2015, nearly every country agreed on a shared plan to slow global warming and build climate resilience.",
      "ar": "في 2015 اتفقت معظم دول العالم على خطة مشتركة للحد من الاحتباس الحراري وحماية المجتمعات.",
      "mey": "في 2015 الدول كاملين تعاهدو يحافظو على الجو والطبيعة."
    },
    "childDescription": {
      "fr": "En 2015, les pays ont signé un grand pacte pour garder notre planète respirable et protéger les océans et les forêts.",
      "en": "In 2015, nations signed a global promise to keep Earth healthy and protect oceans and forests.",
      "ar": "في 2015 وقّعت الدول وعداً عالمياً للحفاظ على صحة الأرض وحماية البحار والغابات.",
      "mey": "في 2015 الدول دارت عهد تحمي الأرض والبحر والشجر."
    },
    "advancedNotes": {
      "fr": "Contributions déterminées au niveau national (CDN), transparence climatique et financement de l’adaptation.",
      "en": "Introduced Nationally Determined Contributions (NDCs) and transparency stocktakes under UNFCCC.",
      "ar": "أرسى المساهمات المحددة وطنياً وآليات الشفافية والتقييم العالمي.",
      "mey": "كل دولة تعطي برنامجها السنوي باش تنقص الانبعاثات."
    },
    "socialImpact": {
      "fr": "Accélération des investissements dans les énergies propres et la résilience côtière et sahélienne.",
      "en": "Catalyzed clean energy investment and coastal and Sahelian climate adaptation.",
      "ar": "تسريع الاستثمارات في الطاقة النظيفة والتكيف المناخي في السواحل والساحل.",
      "mey": "دعمت مشاريع الطاقة النضيفة ومقاومة الجفاف."
    },
    "keywords": {
      "fr": [
        "climat",
        "Accord de Paris",
        "COP21",
        "ODD",
        "environnement",
        "2015"
      ],
      "en": [
        "climate",
        "Paris Agreement",
        "SDGs",
        "environment",
        "2015"
      ],
      "ar": [
        "مناخ",
        "اتفاق باريس",
        "بيئة",
        "تنمية مستدامة",
        "2015"
      ],
      "mey": [
        "مناخ",
        "بيئة",
        "باريس",
        "2015"
      ]
    },
    "sources": [
      {
        "id": "ach-2015-paris-src-1",
        "label": "The Paris Agreement",
        "organization": "UNFCCC",
        "year": 2015,
        "type": "institutional",
        "url": "https://unfccc.int/process-and-meetings/the-paris-agreement"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2022-fusion"
    ]
  },
  {
    "id": "ach-2015-sdgs",
    "year": 2015,
    "category": "cooperation",
    "status": "historical",
    "route": "/exhibition/cooperation/ach-2015-sdgs",
    "title": {
      "fr": "Agenda 2030 et Objectifs de développement durable (ODD)",
      "en": "UN 2030 Agenda for Sustainable Development",
      "ar": "خطة التنمية المستدامة 2030",
      "mey": "برنامج الأمم المتحدة للتنمية حتى 2030"
    },
    "description": {
      "fr": "Adoptés en septembre 2015 par les 193 États membres de l'ONU, les 17 Objectifs de développement durable relient lutte contre la pauvreté, éducation, santé, énergie propre et protection de la biodiversité dans un programme universel.",
      "en": "Adopted in 2015 by all 193 UN Member States, the 17 Sustainable Development Goals connect poverty eradication, education, health, clean energy, and biodiversity protection.",
      "ar": "اعتمدتها الدول الـ193 الأعضاء في الأمم المتحدة عام 2015 لربط التعليم والصحة والطاقة النظيفة وحماية التنوع البيولوجي.",
      "mey": "في 2015 اتفق العالم على 17 هدف للقراية والصحة والطاقة النظيفة."
    },
    "simpleDescription": {
      "fr": "17 objectifs communs adoptés en 2015 pour améliorer l’éducation, la santé, l’eau potable et la protection de la nature d’ici 2030.",
      "en": "17 shared global goals adopted in 2015 to improve education, health, clean water, and nature protection.",
      "ar": "17 هدفاً عالمياً اعتمدت عام 2015 لتحسين التعليم والصحة والمياه النظيفة وحماية الطبيعة.",
      "mey": "17 هدف عالمي باش تتحسن الصحة والقراية والماء النقي."
    },
    "childDescription": {
      "fr": "C’est une grande liste de 17 missions pour que tout le monde ait de l’eau propre, une école et une planète en bonne santé.",
      "en": "A shared checklist of 17 missions so everyone has clean water, schooling, and a healthy planet.",
      "ar": "قائمة من 17 مهمة عالمية كي يحصل الجميع على ماء نظيف ومدرسة وكوكب سليم.",
      "mey": "17 مهمة عالمية باش يكون لكل حد الما النقي والمدرسة."
    },
    "advancedNotes": {
      "fr": "169 cibles mesurables suivies par des indicateurs statistiques internationaux ouverts.",
      "en": "Structured into 169 measurable targets tracked via open international statistical indicators.",
      "ar": "تضم 169 غاية قابلة للقياس عبر مؤشرات إحصائية دولية مفتوحة.",
      "mey": "فيها مؤشرات واضحة تقيس التقدم في كل بلد."
    },
    "socialImpact": {
      "fr": "Langage commun entre gouvernements, universités, ONG et acteurs locaux.",
      "en": "Shared blueprint aligning governments, universities, and civic initiatives.",
      "ar": "إطار مشترك يجمع الحكومات والجامعات والمجتمع المدني.",
      "mey": "جمعت جهود الدول والجمعيات في خطة واحدة."
    },
    "keywords": {
      "fr": [
        "ODD",
        "ONU",
        "2030",
        "coopération",
        "développement durable",
        "2015"
      ],
      "en": [
        "SDG",
        "UN 2030",
        "cooperation",
        "sustainable development",
        "2015"
      ],
      "ar": [
        "أهداف التنمية",
        "الأمم المتحدة",
        "تعاون",
        "2015"
      ],
      "mey": [
        "تنمية",
        "تعاون",
        "أهداف",
        "2015"
      ]
    },
    "sources": [
      {
        "id": "ach-2015-sdgs-src-1",
        "label": "The 17 Sustainable Development Goals",
        "organization": "United Nations",
        "year": 2015,
        "type": "institutional",
        "url": "https://sdgs.un.org/goals"
      }
    ],
    "relatedIds": [
      "ach-2007-crpd",
      "ach-2015-paris"
    ]
  },
  {
    "id": "ach-2016-solar-impulse",
    "year": 2016,
    "category": "transportation",
    "status": "historical",
    "route": "/exhibition/transportation/ach-2016-solar-impulse",
    "title": {
      "fr": "Premier tour du monde en avion solaire (Solar Impulse 2)",
      "en": "First Round-the-World Solar Flight (Solar Impulse 2)",
      "ar": "أول رحلة حول العالم بطائرة شمسية (سولار إمبالس 2)",
      "mey": "أول طيارة تدور على العالم بطاقة الشمس برك"
    },
    "description": {
      "fr": "En juillet 2016, l'avion expérimental Solar Impulse 2 achève le premier tour du monde aérien sans une goutte de carburant fossile, démontrant le potentiel de l'aérodynamique légère et du stockage solaire.",
      "en": "In July 2016, Solar Impulse 2 completed the first circumnavigation of the globe by a solar-powered aircraft without a drop of fuel.",
      "ar": "في يوليو 2016 أتمت الطائرة التجريبية سولار إمبالس 2 أول دوران حول العالم بالطاقة الشمسية دون قطرة وقود أحفوري.",
      "mey": "في 2016 دارت طيارة على العالم كامل بضو الشمس وبلا مازوط."
    },
    "simpleDescription": {
      "fr": "En 2016, un avion couvert de panneaux solaires a fait le tour de la Terre uniquement grâce à l’énergie du soleil.",
      "en": "In 2016, a solar-covered plane flew all the way around Earth using only sunlight.",
      "ar": "في 2016 حلقت طائرة مغطاة بالألواح الشمسية حول الأرض باستخدام ضوء الشمس فقط.",
      "mey": "طيارة بألواح شمسية دارت على الكرة الأرضية بلا بنزين."
    },
    "childDescription": {
      "fr": "Un avion aux ailes géantes chargées de soleil a volé jour et nuit autour du globe sans essence.",
      "en": "A giant-winged plane powered by sunlight flew day and night around the world without fuel.",
      "ar": "طائرة بأجنحة عملاقة تعمل بالشمس طارت ليلاً ونهاراً حول العالم بلا وقود.",
      "mey": "طيارة بجناحين كبار طارت بالشمس في النهار والبطارية في الليل."
    },
    "advancedNotes": {
      "fr": "Envergure de 72 mètres pour 2,3 tonnes grâce aux composites en fibre de carbone et 17 000 cellules photovoltaïques.",
      "en": "72-meter wingspan weighing just 2.3 tonnes via carbon-fiber composites and 17,000 solar cells.",
      "ar": "باع جناحين 72 متراً بوزن 2.3 طن فقط مع 17 ألف خلية شمسية.",
      "mey": "خفيفة بزاف وفيها 17 ألف خلية شمسية."
    },
    "socialImpact": {
      "fr": "Vitrine mondiale de l’efficacité énergétique extrême.",
      "en": "Global showcase for extreme energy efficiency and lightweight engineering.",
      "ar": "نموذج عالمي لكفاءة الطاقة والهندسة خفيفة الوزن.",
      "mey": "بينت قيمة الخفة والطاقة النظيفة."
    },
    "keywords": {
      "fr": [
        "Solar Impulse",
        "aviation solaire",
        "transport",
        "énergie",
        "2016"
      ],
      "en": [
        "Solar Impulse",
        "solar flight",
        "aviation",
        "clean transport",
        "2016"
      ],
      "ar": [
        "سولار إمبالس",
        "طيران شمسي",
        "نقل",
        "2016"
      ],
      "mey": [
        "طيارة",
        "شمس",
        "طاقة",
        "2016"
      ]
    },
    "sources": [
      {
        "id": "ach-2016-solar-impulse-src-1",
        "label": "Solar Impulse 2 — tour du monde en avion solaire (2015–2016)",
        "organization": "Solar Impulse Foundation",
        "year": 2016,
        "type": "institutional",
        "url": "https://solarimpulse.com/"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2023-ev-rail"
    ]
  },
  {
    "id": "ach-2017-transformer",
    "year": 2017,
    "category": "ai",
    "status": "historical",
    "route": "/exhibition/ai/ach-2017-transformer",
    "title": {
      "fr": "Architecture Transformer — « Attention Is All You Need »",
      "en": "The Transformer Neural Architecture",
      "ar": "معمارية المحولات العصبية (Transformer)",
      "mey": "الهندسة الذكية اللي غيرت فهم اللغات والذكاء الاصطناعي"
    },
    "description": {
      "fr": "En 2017, l'article « Attention Is All You Need » introduit l'architecture Transformer fondée sur l'auto-attention, permettant aux modèles d'IA de comprendre le contexte multilingue en parallèle et ouvrant la voie aux modèles compacts d'embeddings comme aux grands modèles de langage.",
      "en": "In 2017, researchers introduced the Transformer architecture built on self-attention, enabling parallel sequence modeling across languages and powering both compact local embedding models and modern AI systems.",
      "ar": "في 2017 قدمت ورقة بحثية معمارية المحولات المعتمدة على الانتباه الذاتي، مما مكن نماذج الذكاء الاصطناعي من فهم السياق وتعدد اللغات بكفاءة.",
      "mey": "في 2017 خرجت طريقة جديدة خلات الحاسوب يفهم السياق واللغات بسرعة."
    },
    "simpleDescription": {
      "fr": "En 2017, une nouvelle méthode appelée Transformer a appris aux ordinateurs à relier les mots d’une phrase entre eux pour mieux comprendre le sens.",
      "en": "In 2017, a neural design called the Transformer taught computers how words relate across a sentence to grasp meaning.",
      "ar": "في 2017 علمت معمارية المحولات الحواسيب كيفية ربط الكلمات لفهم المعنى والسياق.",
      "mey": "في 2017 تعلم الحاسوب يربط الكلمات ببعضها باش يفهم المعنى."
    },
    "childDescription": {
      "fr": "Avant 2017, les ordinateurs lisaient mot par mot et oubliaient le début ; le Transformer leur a appris à regarder toute la phrase d’un coup.",
      "en": "Before 2017, computers read one word at a time and forgot the start; Transformers let them see the whole sentence together.",
      "ar": "قبل 2017 كانت الحواسيب تقرأ كلمة بكلمة، أما المحولات فأصبحت ترى الجملة كاملة معاً.",
      "mey": "بكري الحاسوب يقرا كلمة بكلمة، دابا ولا يفهم الجملة كاملة مع بعضها."
    },
    "advancedNotes": {
      "fr": "L'auto-attention multi-têtes est aussi au cœur des encodeurs frugaux quantifiés (comme E5-small en INT8 sur WebAssembly) exécutés dans MUSE AI.",
      "en": "Multi-head self-attention also underpins quantized compact encoders such as INT8 multilingual-e5-small running inside MUSE AI.",
      "ar": "تُعد آلية الانتباه الذاتي أساس نماذج التضمين المدمجة مثل multilingual-e5-small المستخدمة محلياً في MUSE AI.",
      "mey": "هاد التقنية هي اللي يخدم بيها النموذج الخفيف داخل متصفح MUSE AI."
    },
    "socialImpact": {
      "fr": "Traduction multilingue, recherche sémantique accessible et assistants éducatifs.",
      "en": "Multilingual translation, semantic search, and accessible educational tools.",
      "ar": "الترجمة متعددة اللغات والبحث الدلالي والأدوات التعليمية.",
      "mey": "تطوير الترجمة والبحث بالمعنى في اللغات كاملة."
    },
    "keywords": {
      "fr": [
        "Transformer",
        "attention",
        "IA",
        "NLP",
        "langage",
        "2017"
      ],
      "en": [
        "Transformer",
        "self-attention",
        "AI",
        "NLP",
        "2017"
      ],
      "ar": [
        "محولات",
        "الانتباه الذاتي",
        "ذكاء اصطناعي",
        "لغات",
        "2017"
      ],
      "mey": [
        "ذكاء اصطناعي",
        "لغات",
        "فهم",
        "2017"
      ]
    },
    "sources": [
      {
        "id": "ach-2017-transformer-src-1",
        "label": "Attention Is All You Need (arXiv:1706.03762)",
        "organization": "arXiv / Vaswani et al.",
        "year": 2017,
        "type": "scientific",
        "url": "https://arxiv.org/abs/1706.03762"
      }
    ],
    "relatedIds": [
      "ach-2021-alphafold",
      "ach-2025-frugal-ai"
    ]
  },
  {
    "id": "ach-2018-gdpr",
    "year": 2018,
    "category": "human-rights",
    "status": "historical",
    "route": "/exhibition/human-rights/ach-2018-gdpr",
    "title": {
      "fr": "Protection des données personnelles et souveraineté numérique (RGPD)",
      "en": "Personal Data Protection & Digital Privacy Frameworks (GDPR)",
      "ar": "حماية البيانات الشخصية والسيادة الرقمية",
      "mey": "قوانين تحمي معلومات الناس الخاصة على الإنترنت"
    },
    "description": {
      "fr": "Entré en application en 2018 et inspirant de nombreuses législations dans le monde, le RGPD consacre le consentement explicite, la minimisation des données et le droit à l'effacement face à la collecte massive.",
      "en": "Taking effect in 2018 and influencing privacy laws globally, the GDPR established explicit consent, data minimization, and the right to erasure as enforceable digital rights.",
      "ar": "دخل حيز التنفيذ عام 2018 وألهم تشريعات حول العالم، مرسّخاً الموافقة الصريحة وتقليل البيانات والحق في المحو.",
      "mey": "من 2018 ولات قوانين تمنع الشركات تاخذ معلوماتك الشخصية بلا إذنك."
    },
    "simpleDescription": {
      "fr": "Depuis 2018, de grandes règles imposent aux applications de demander ton accord clair et de ne collecter que le strict nécessaire.",
      "en": "Since 2018, strong privacy rules require apps to ask clear consent and collect only essential data.",
      "ar": "منذ 2018 تلزم قواعد الخصوصية التطبيقات بطلب موافقة واضحة وجمع أقل قدر ممكن من البيانات.",
      "mey": "القانون يفرض على التطبيقات تشاورك قبل ما تحفظ بياناتك."
    },
    "childDescription": {
      "fr": "Tes données sont à toi : personne ne doit les garder en secret sans ta permission.",
      "en": "Your personal information belongs to you; apps should ask before saving or sharing it.",
      "ar": "بياناتك ملك لك، ولا ينبغي لأي تطبيق حفظها أو إرسالها دون إذنك.",
      "mey": "معلوماتك ملكك وما يليق حد ياخذهم بلا رضاك."
    },
    "advancedNotes": {
      "fr": "Principe « Privacy by Design » : traitement local par défaut et consentement explicite, tels qu'appliqués dans MUSE AI.",
      "en": "Privacy-by-design principles — local processing by default and explicit consent — as applied in MUSE AI.",
      "ar": "مبدأ الخصوصية بالتصميم: معالجة محلية افتراضياً وموافقة صريحة، كما هو مطبق في MUSE AI.",
      "mey": "نفس المبدأ مطبق داخل إعدادات الخصوصية في MUSE AI."
    },
    "socialImpact": {
      "fr": "Confiance citoyenne accrue dans les services numériques.",
      "en": "Stronger citizen trust and accountability in digital services.",
      "ar": "تعزيز ثقة المواطنين ومساءلة المنصات الرقمية.",
      "mey": "أمان وثقة أكثر في المواقع."
    },
    "keywords": {
      "fr": [
        "confidentialité",
        "RGPD",
        "consentement",
        "droits numériques",
        "2018"
      ],
      "en": [
        "privacy",
        "GDPR",
        "consent",
        "data minimization",
        "2018"
      ],
      "ar": [
        "خصوصية",
        "حماية البيانات",
        "موافقة",
        "2018"
      ],
      "mey": [
        "خصوصية",
        "أمان",
        "حماية",
        "2018"
      ]
    },
    "sources": [
      {
        "id": "ach-2018-gdpr-src-1",
        "label": "General Data Protection Regulation (EU) 2016/679",
        "organization": "European Union",
        "year": 2018,
        "type": "institutional",
        "url": "https://eur-lex.europa.eu/eli/reg/2016/679/oj"
      }
    ],
    "relatedIds": [
      "ach-2007-crpd",
      "ach-2025-frugal-ai"
    ]
  },
  {
    "id": "ach-2019-african-science",
    "year": 2019,
    "category": "cooperation",
    "status": "historical",
    "route": "/exhibition/cooperation/ach-2019-african-science",
    "title": {
      "fr": "Réseaux scientifiques africains et données ouvertes partagées",
      "en": "African Open Science & Research Collaboration Networks",
      "ar": "شبكات التعاون العلمي الأفريقي والبيانات المفتوحة",
      "mey": "تعاون الجامعات والباحثين في أفريقيا ومشاركة الأبحاث"
    },
    "description": {
      "fr": "À partir de 2019, des initiatives comme l'African Open Science Platform et les réseaux universitaires d'Afrique de l'Ouest renforcent la souveraineté scientifique, le calcul partagé et la publication ouverte sur le continent.",
      "en": "Starting in 2019, initiatives such as the African Open Science Platform strengthened regional research infrastructure, open repositories, and collaborative data science across Africa.",
      "ar": "ابتداءً من 2019 عززت منصات مثل منصة العلوم المفتوحة الأفريقية البنية البحثية والمستودعات المفتوحة والتعاون الجامعي عبر القارة.",
      "mey": "من 2019 زاد التعاون بين الجامعات في أفريقيا باش يشاركو الأبحاث والبيانات العلمية."
    },
    "simpleDescription": {
      "fr": "Les universités africaines développent des réseaux communs pour partager librement leurs données de santé, de climat et d’intelligence artificielle.",
      "en": "African universities built shared networks to publish open climate, health, and AI research.",
      "ar": "تبني الجامعات الأفريقية شبكات مشتركة لتبادل أبحاث المناخ والصحة والذكاء الاصطناعي بحرية.",
      "mey": "الجامعات في أفريقيا يتبادلو المعرفة في الصحة والمناخ."
    },
    "childDescription": {
      "fr": "Des chercheurs de plusieurs pays d’Afrique travaillent comme une grande équipe pour résoudre ensemble des défis locaux.",
      "en": "Researchers across African countries team up to solve shared local challenges together.",
      "ar": "يعمل باحثون من بلدان أفريقية متعددة كفريق واحد لحل التحديات المشتركة.",
      "mey": "الباحثين في أفريقيا يخدمو يداً في يد للخير المشترك."
    },
    "advancedNotes": {
      "fr": "Interopérabilité des dépôts universitaires, IA responsable et valorisation des langues locales.",
      "en": "Interoperable academic repositories, responsible AI, and local-language dataset stewardship.",
      "ar": "توافق المستودعات الأكاديمية والذكاء الاصطناعي المسؤول وتثمين اللغات المحلية.",
      "mey": "اهتمام باللغات المحلية في البحث العلمي."
    },
    "socialImpact": {
      "fr": "Autonomie scientifique et rétention des talents dans les universités.",
      "en": "Stronger research autonomy and talent retention across African universities.",
      "ar": "تعزيز الاستقلالية العلمية واستبقاء الكفاءات في الجامعات.",
      "mey": "دعم الطلبة والأساتذة داخل جامعاتهم."
    },
    "keywords": {
      "fr": [
        "Afrique",
        "science ouverte",
        "coopération",
        "universités",
        "2019"
      ],
      "en": [
        "Africa",
        "open science",
        "cooperation",
        "universities",
        "2019"
      ],
      "ar": [
        "أفريقيا",
        "علم مفتوح",
        "تعاون",
        "جامعات",
        "2019"
      ],
      "mey": [
        "أفريقيا",
        "جامعات",
        "علم",
        "تعاون",
        "2019"
      ]
    },
    "sources": [
      {
        "id": "ach-2019-african-science-src-1",
        "label": "African Open Science Platform (AOSP)",
        "organization": "National Research Foundation / ISC",
        "year": 2020,
        "type": "institutional",
        "url": "https://aosp.org.za/"
      }
    ],
    "relatedIds": [
      "ach-2023-digital-heritage",
      "ach-2026-open-science"
    ]
  },
  {
    "id": "ach-2019-eht",
    "year": 2019,
    "category": "space",
    "status": "historical",
    "route": "/exhibition/space/ach-2019-eht",
    "title": {
      "fr": "Première image d'un trou noir (Event Horizon Telescope)",
      "en": "First Direct Image of a Black Hole (Event Horizon Telescope)",
      "ar": "أول صورة مباشرة لثقب أسود (تلسكوب أفق الحدث)",
      "mey": "أول صورة حقيقية لثقب أسود في الفضاء"
    },
    "description": {
      "fr": "En avril 2019, la collaboration Event Horizon Telescope dévoile la première image de l'ombre du trou noir supermassif M87*, obtenue en reliant huit radiotélescopes à travers la planète pour former un télescope virtuel de la taille de la Terre.",
      "en": "In April 2019, the Event Horizon Telescope collaboration revealed the first direct image of supermassive black hole M87* by linking radio observatories worldwide into an Earth-sized virtual telescope.",
      "ar": "في أبريل 2019، كشف تعاون تلسكوب أفق الحدث عن أول صورة لظل الثقب الأسود M87* بربط مراصد راديوية حول العالم في تلسكوب افتراضي بحجم الأرض.",
      "mey": "في 2019 جمعو تلسكوبات العالم كامل وطلعو أول صورة لثقب أسود."
    },
    "simpleDescription": {
      "fr": "En 2019, des astronomes de toute la Terre ont uni leurs radiotélescopes pour photographier pour la première fois un trou noir.",
      "en": "In 2019, astronomers linked radio telescopes around the world to capture the first image of a black hole.",
      "ar": "في 2019 ربط الفلكيون مراصد الأرض لالتقاط أول صورة لثقب أسود.",
      "mey": "في 2019 علماء الفلك تعاونو وصورو أول ثقب أسود."
    },
    "childDescription": {
      "fr": "En mettant ensemble des antennes sur plusieurs continents, on a réussi à photographier un anneau de lumière autour d’un trou noir géant.",
      "en": "By teaming up dishes across continents, scientists photographed a glowing ring around a giant black hole.",
      "ar": "بجمع هوائيات عبر القارات، التقط العلماء صورة لحلقة مضيئة حول ثقب أسود عملاق.",
      "mey": "بتعاون عدة بلدان صورو حلقة ضو دايرة على ثقب أسود كبير."
    },
    "advancedNotes": {
      "fr": "Interférométrie à très longue base (VLBI) à 1,3 mm synchronisée par horloges atomiques.",
      "en": "Very-Long-Baseline Interferometry (VLBI) at 1.3 mm wavelength synchronized via atomic clocks.",
      "ar": "قياس التداخل طويل القاعدة (VLBI) بطول موجي 1.3 ملم متزامن بساعات ذرية.",
      "mey": "قياس راديوي دقيق متزامن بساعات ذرية."
    },
    "socialImpact": {
      "fr": "Symbole mondial de science collaborative ouverte sans frontières.",
      "en": "Landmark demonstration of borderless international scientific collaboration.",
      "ar": "رمز عالمي للتعاون العلمي العابر للحدود.",
      "mey": "دليل أن التعاون العلمي بين القارات يدير المعجزات."
    },
    "keywords": {
      "fr": [
        "trou noir",
        "M87",
        "EHT",
        "télescope",
        "espace",
        "2019"
      ],
      "en": [
        "black hole",
        "M87",
        "Event Horizon Telescope",
        "space",
        "2019"
      ],
      "ar": [
        "ثقب أسود",
        "أفق الحدث",
        "فضاء",
        "2019"
      ],
      "mey": [
        "ثقب أسود",
        "صورة",
        "فضاء",
        "2019"
      ]
    },
    "sources": [
      {
        "id": "ach-2019-eht-src-1",
        "label": "First Image of a Black Hole (M87*)",
        "organization": "Event Horizon Telescope / ESO",
        "year": 2019,
        "type": "scientific",
        "url": "https://www.eso.org/public/news/eso1907/"
      }
    ],
    "relatedIds": [
      "ach-2015-ligo",
      "ach-2021-jwst"
    ]
  },
  {
    "id": "ach-2020-mrna",
    "year": 2020,
    "category": "medicine",
    "status": "historical",
    "route": "/exhibition/medicine/ach-2020-mrna",
    "title": {
      "fr": "Vaccins à ARN messager (ARNm)",
      "en": "mRNA Vaccines Breakthrough",
      "ar": "لقاحات الحمض النووي الريبوزي المرسال (mRNA)",
      "mey": "لقاحات الرسالة الجينية السريعة"
    },
    "description": {
      "fr": "En 2020, les premiers vaccins à ARN messager approuvés contre la COVID-19 valident des décennies de recherche de Katalin Karikó et Drew Weissman. En fournissant aux cellules une notice temporaire inoffensive, ils ont sauvé des millions de vies et accéléré la recherche contre d'autres infections et cancers.",
      "en": "In 2020, the first authorized mRNA vaccines validated decades of foundational research by Katalin Karikó and Drew Weissman, delivering temporary genetic instructions to train immunity rapidly and safely.",
      "ar": "في 2020 أثبتت أولى لقاحات mRNA نجاح أبحاث كاتالين كاريكو ودرو وايزمان، مما مكّن من تطوير لقاحات سريعة وفعالة أنقذت ملايين الأرواح.",
      "mey": "في 2020 نجحو اللقاحات الجداد اللي يعطو للجسم رسالة سريعة باش يدافع على راسو."
    },
    "simpleDescription": {
      "fr": "En 2020, une nouvelle génération de vaccins a appris à nos cellules à fabriquer une protéine inoffensive pour se protéger rapidement d’un virus.",
      "en": "In 2020, a new kind of vaccine gave cells a short recipe to recognize and defeat a virus safely.",
      "ar": "في 2020 أعطت لقاحات جديدة للخلايا وصفة مؤقتة للتعرف على الفيروس ومقاومته بأمان.",
      "mey": "في 2020 لقاح جديد عطى للخلايا وصفة مؤقتة باش تحارب الفيروس."
    },
    "childDescription": {
      "fr": "L’ARN messager est comme un petit plan de montage que la cellule lit pour apprendre à se défendre, puis efface aussitôt.",
      "en": "mRNA works like a temporary training card that cells read to learn defense, then recycle right away.",
      "ar": "يشبه بطاقة تدريب مؤقتة تقرأها الخلية لتتعلم الدفاع ثم تتخلص منها فوراً.",
      "mey": "بحال ورقة تدريب تقراها الخلية وتتعلم تدافع على الجسم."
    },
    "advancedNotes": {
      "fr": "Modification nucléosidique (pseudouridine) et encapsulation en nanoparticules lipidiques; prix Nobel de médecine 2023.",
      "en": "Nucleoside-modified mRNA encapsulated in lipid nanoparticles; 2023 Nobel Prize in Physiology or Medicine.",
      "ar": "تعديل النيوكليوزيدات والتغليف بجسيمات دهنية نانوية؛ جائزة نوبل في الطب 2023.",
      "mey": "ربحت جائزة نوبل للطب في 2023."
    },
    "socialImpact": {
      "fr": "Réponse vaccinale mondiale rapide et nouvelles plateformes contre le paludisme et certains cancers.",
      "en": "Rapid global pandemic response and new vaccine pipelines for malaria and oncology.",
      "ar": "استجابة عالمية سريعة للأوبئة وتطوير لقاحات جديدة للملاريا وبعض السرطانات.",
      "mey": "فتحت الطريق للقاحات أسرع لأمراض خطيرة."
    },
    "keywords": {
      "fr": [
        "ARNm",
        "vaccin",
        "Kariko",
        "médecine",
        "COVID-19",
        "2020"
      ],
      "en": [
        "mRNA",
        "vaccine",
        "Kariko",
        "medicine",
        "2020"
      ],
      "ar": [
        "لقاح",
        "المرسال",
        "طب",
        "كاريكو",
        "2020"
      ],
      "mey": [
        "لقاح",
        "طب",
        "علاج",
        "2020"
      ]
    },
    "sources": [
      {
        "id": "ach-2020-mrna-src-1",
        "label": "The Nobel Prize in Physiology or Medicine 2023 — Karikó & Weissman",
        "organization": "The Nobel Foundation",
        "year": 2023,
        "type": "scientific",
        "url": "https://www.nobelprize.org/prizes/medicine/2023/press-release/"
      }
    ],
    "relatedIds": [
      "ach-2006-ipsc",
      "ach-2012-crispr",
      "ach-2021-malaria"
    ]
  },
  {
    "id": "ach-2021-alphafold",
    "year": 2021,
    "category": "ai",
    "status": "historical",
    "route": "/exhibition/ai/ach-2021-alphafold",
    "title": {
      "fr": "Prédiction de la structure 3D des protéines (AlphaFold)",
      "en": "AlphaFold Protein Structure Prediction",
      "ar": "التنبؤ بالبنية ثلاثية الأبعاد للبروتينات (ألفا فولد)",
      "mey": "الذكاء الاصطناعي يفهم شكل البروتينات في الجسم"
    },
    "description": {
      "fr": "En 2021, AlphaFold2 prédit avec une précision atomique la forme tridimensionnelle de centaines de milliers de protéines à partir de leur séquence d'acides aminés et publie une base de données ouverte de plus de 200 millions de structures avec l'EMBL-EBI.",
      "en": "In 2021, AlphaFold2 solved the 50-year protein-folding challenge at near-atomic accuracy and released an open database of over 200 million predicted protein structures with EMBL-EBI.",
      "ar": "في 2021 نجح نظام ألفا فولد في التنبؤ بالبنية ثلاثية الأبعاد للبروتينات بدقة ذرية وأتاح قاعدة بيانات مفتوحة لأكثر من 200 مليون بنية.",
      "mey": "في 2021 الذكاء الاصطناعي حل لغز شكل البروتينات وعاون الباحثين في الدواء بالمجان."
    },
    "simpleDescription": {
      "fr": "En 2021, une IA a résolu un défi biologique vieux de 50 ans en devinant la forme exacte des protéines et en la partageant gratuitement.",
      "en": "In 2021, an AI system solved a 50-year biology puzzle by predicting protein shapes and sharing them openly.",
      "ar": "في 2021 حلّ الذكاء الاصطناعي لغزاً علمياً عمره 50 عاماً بتحديد أشكال البروتينات وإتاحتها مجاناً.",
      "mey": "في 2021 الذكاء الاصطناعي قدر يعرف أشكال البروتينات وفتح النتائج للعلماء."
    },
    "childDescription": {
      "fr": "Les protéines sont comme des origamis minuscules dans notre corps ; AlphaFold a appris à deviner comment elles se plient.",
      "en": "Proteins are like tiny origami inside our bodies; AlphaFold learned how every piece folds.",
      "ar": "البروتينات تشبه أوراق الأوريغامي الدقيقة داخل أجسامنا، وقد تعلم النظام كيف تنطوي بدقة.",
      "mey": "البروتينات بحال طيات صغار في الجسم، والذكاء الاصطناعي عرف كيفاش يتطواو."
    },
    "advancedNotes": {
      "fr": "Prix Nobel de chimie 2024 décerné à Demis Hassabis et John Jumper (aux côtés de David Baker).",
      "en": "Awarded half of the 2024 Nobel Prize in Chemistry (Demis Hassabis and John Jumper alongside David Baker).",
      "ar": "نال ديميس هاسابيس وجون جامبر جائزة نوبل في الكيمياء 2024 إلى جانب ديفيد بيكر.",
      "mey": "ربحت جائزة نوبل للكيمياء في 2024."
    },
    "socialImpact": {
      "fr": "Accélération de la recherche sur les maladies négligées, les enzymes anti-plastique et les vaccins.",
      "en": "Accelerates research on neglected diseases, plastic-degrading enzymes, and vaccines.",
      "ar": "تسريع أبحاث الأمراض المهملة والإنزيمات المحللة للبلاستيك واللقاحات.",
      "mey": "سرع البحث عن أدوية جديدة لأمراض منسية."
    },
    "keywords": {
      "fr": [
        "AlphaFold",
        "protéines",
        "IA scientifique",
        "biologie",
        "2021"
      ],
      "en": [
        "AlphaFold",
        "protein folding",
        "scientific AI",
        "biology",
        "2021"
      ],
      "ar": [
        "ألفا فولد",
        "بروتينات",
        "ذكاء اصطناعي",
        "أحياء",
        "2021"
      ],
      "mey": [
        "بروتين",
        "ذكاء اصطناعي",
        "علم",
        "2021"
      ]
    },
    "sources": [
      {
        "id": "ach-2021-alphafold-src-1",
        "label": "The Nobel Prize in Chemistry 2024 — Protein Structure Prediction",
        "organization": "The Nobel Foundation",
        "year": 2024,
        "type": "scientific",
        "url": "https://www.nobelprize.org/prizes/chemistry/2024/press-release/"
      }
    ],
    "relatedIds": [
      "ach-2012-crispr",
      "ach-2017-transformer",
      "ach-2021-malaria"
    ]
  },
  {
    "id": "ach-2021-jwst",
    "year": 2021,
    "category": "space",
    "status": "historical",
    "route": "/exhibition/space/ach-2021-jwst",
    "title": {
      "fr": "Lancement du télescope spatial James Webb (JWST)",
      "en": "James Webb Space Telescope (JWST) Launch",
      "ar": "إطلاق تلسكوب جيمس ويب الفضائي",
      "mey": "إطلاق أقوى تلسكوب فضائي يشوف بدايات الكون"
    },
    "description": {
      "fr": "Lancé le 25 décembre 2021 par NASA, ESA et CSA, le télescope infrarouge James Webb observe les premières galaxies formées quelques centaines de millions d'années après le Big Bang ainsi que les atmosphères d'exoplanètes.",
      "en": "Launched in December 2021 by NASA, ESA, and CSA, the infrared James Webb Space Telescope observes the earliest galaxies after the Big Bang and analyzes exoplanet atmospheres.",
      "ar": "أُطلق تلسكوب جيمس ويب بالأشعة تحت الحمراء في ديسمبر 2021 بتعاون ناسا ووكالة الفضاء الأوروبية والكندية لرصد أقدم المجرات وأغلفة الكواكب الخارجية.",
      "mey": "في أواخر 2021 طلعو أكبر تلسكوب بالذهب للفضاء باش يشوف أول نجوم الكون."
    },
    "simpleDescription": {
      "fr": "Lancé fin 2021, ce télescope géant à miroir doré observe en infrarouge l’enfance de l’univers et l’air de planètes lointaines.",
      "en": "Launched in late 2021, this gold-mirrored infrared telescope peers at the infant universe and distant planet atmospheres.",
      "ar": "انطلق نهاية 2021 ليرصد بالأشعة تحت الحمراء بدايات الكون وأغلفة الكواكب البعيدة.",
      "mey": "مراية ذهبية كبيرة في الفضاء تشوف النجوم القديمة والكواكب البعيدة."
    },
    "childDescription": {
      "fr": "Un grand miroir doré pliable envoyé très loin dans l’espace pour regarder des étoiles nées il y a plus de 13 milliards d’années.",
      "en": "A giant folding golden mirror sent deep into space to see stars born over 13 billion years ago.",
      "ar": "مرآة ذهبية عملاقة قابلة للطي أُرسلت بعيداً لتشاهد نجوماً ولدت قبل 13 مليار سنة.",
      "mey": "مراية ذهب تطوات ومشات للفضاء باش تشوف النجوم الأولى."
    },
    "advancedNotes": {
      "fr": "Miroir segmenté de 6,5 m en béryllium doré au point de Lagrange L2 avec bouclier thermique à cinq couches.",
      "en": "6.5-meter segmented gold-coated beryllium mirror operating at Lagrange point L2 behind a five-layer sunshield.",
      "ar": "مرآة مجزأة قطرها 6.5 أمتار عند نقطة لاغرانج L2 مع درع حراري من خمس طبقات.",
      "mey": "المراية فيها 18 قطعة وباردة باش تلقط الضو الضعيف."
    },
    "socialImpact": {
      "fr": "Révolution en astrophysique ouverte avec archives publiques accessibles aux chercheurs du monde entier.",
      "en": "Open astrophysics archives empowering astronomers worldwide.",
      "ar": "أرشيف فلكي مفتوح يتيح البيانات للباحثين في كل العالم.",
      "mey": "الصور والبيانات مفتوحة للعلماء والطلبة في كل مكان."
    },
    "keywords": {
      "fr": [
        "James Webb",
        "JWST",
        "télescope",
        "galaxies",
        "exoplanètes",
        "2021"
      ],
      "en": [
        "James Webb",
        "JWST",
        "telescope",
        "exoplanets",
        "galaxies",
        "2021"
      ],
      "ar": [
        "جيمس ويب",
        "تلسكوب",
        "مجرات",
        "كواكب",
        "2021"
      ],
      "mey": [
        "تلسكوب",
        "نجوم",
        "فضاء",
        "2021"
      ]
    },
    "sources": [
      {
        "id": "ach-2021-jwst-src-1",
        "label": "James Webb Space Telescope Overview",
        "organization": "NASA / ESA / CSA",
        "year": 2022,
        "type": "scientific",
        "url": "https://science.nasa.gov/mission/webb/"
      }
    ],
    "relatedIds": [
      "ach-2014-rosetta",
      "ach-2019-eht"
    ]
  },
  {
    "id": "ach-2021-malaria",
    "year": 2021,
    "category": "medicine",
    "status": "historical",
    "route": "/exhibition/medicine/ach-2021-malaria",
    "title": {
      "fr": "Premier vaccin contre le paludisme recommandé par l’OMS (RTS,S)",
      "en": "First WHO-Recommended Malaria Vaccine (RTS,S)",
      "ar": "أول لقاح للملاريا توصي به منظمة الصحة العالمية",
      "mey": "أول لقاح معتمد ضد الملاريا لأطفال أفريقيا"
    },
    "description": {
      "fr": "En octobre 2021, l'Organisation mondiale de la santé recommande l'utilisation généralisée du vaccin RTS,S/AS01 chez les enfants exposés au paludisme, marquant une avancée historique après des décennies de recherche face à un parasite complexe.",
      "en": "In October 2021, the World Health Organization recommended widespread use of the RTS,S/AS01 malaria vaccine for children in endemic regions — the first vaccine ever approved against a human parasitic disease.",
      "ar": "في أكتوبر 2021، أوصت منظمة الصحة العالمية بالاستخدام الواسع للقاح RTS,S ضد الملاريا لدى الأطفال، كأول لقاح ضد مرض طفيلي بشري.",
      "mey": "في 2021 منظمة الصحة العالمية وافقت على أول لقاح يحمي الأطفال من حمة الملاريا."
    },
    "simpleDescription": {
      "fr": "En 2021, pour la première fois, un vaccin contre le paludisme a été approuvé pour protéger des millions d’enfants, notamment en Afrique.",
      "en": "In 2021, the first-ever malaria vaccine was recommended to protect millions of children.",
      "ar": "في 2021 اعتُمد أول لقاح ضد الملاريا لحماية ملايين الأطفال، خاصة في أفريقيا.",
      "mey": "في 2021 خرج أول لقاح يحمي الصغار من الملاريا في أفريقيا."
    },
    "childDescription": {
      "fr": "Pour la première fois, une piqûre aide le corps des enfants à se protéger contre la maladie transmise par les moustiques.",
      "en": "For the first time, a vaccine helps children stay safe from mosquito-borne malaria.",
      "ar": "لأول مرة يساعد لقاحٌ أجسامَ الأطفال على الوقاية من الملاريا التي ينقلها البعوض.",
      "mey": "أول مرة لقاح يحمي الصغار من مرض الناموس."
    },
    "advancedNotes": {
      "fr": "Suivi en 2023 par le vaccin R21/Matrix-M pour accroître la disponibilité vaccinale sur le continent africain.",
      "en": "Followed in 2023 by WHO recommendation of a second malaria vaccine, R21/Matrix-M, scaling continental supply.",
      "ar": "تلاه في 2023 اعتماد لقاح ثانٍ هو R21/Matrix-M لتعزيز التغطية الصحية في أفريقيا.",
      "mey": "في 2023 زادو لقاح ثاني باش يغطو بلدان أكثر."
    },
    "socialImpact": {
      "fr": "Réduction de la mortalité infantile et renforcement des programmes de santé publique en Afrique subsaharienne.",
      "en": "Reduces childhood mortality across endemic regions in sub-Saharan Africa.",
      "ar": "تقليل وفيات الأطفال ودعم برامج الصحة العامة في أفريقيا جنوب الصحراء.",
      "mey": "نقص الخطر على الأطفال والعايلات في أفريقيا."
    },
    "keywords": {
      "fr": [
        "paludisme",
        "malaria",
        "OMS",
        "vaccin",
        "Afrique",
        "2021"
      ],
      "en": [
        "malaria",
        "WHO",
        "RTS,S",
        "vaccine",
        "Africa",
        "2021"
      ],
      "ar": [
        "ملاريا",
        "منظمة الصحة",
        "لقاح",
        "أفريقيا",
        "2021"
      ],
      "mey": [
        "ملاريا",
        "حمة",
        "لقاح",
        "أفريقيا",
        "2021"
      ]
    },
    "sources": [
      {
        "id": "ach-2021-malaria-src-1",
        "label": "WHO recommends groundbreaking malaria vaccine for children at risk",
        "organization": "World Health Organization (WHO)",
        "year": 2021,
        "type": "institutional",
        "url": "https://www.who.int/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk"
      }
    ],
    "relatedIds": [
      "ach-2020-mrna",
      "ach-2021-alphafold"
    ]
  },
  {
    "id": "ach-2022-dart",
    "year": 2022,
    "category": "space",
    "status": "historical",
    "route": "/exhibition/space/ach-2022-dart",
    "title": {
      "fr": "Première mission de défense planétaire (NASA DART)",
      "en": "First Planetary Defense Asteroid Deflection (DART)",
      "ar": "أول اختبار للدفاع الكوكبي بتحويل مسار كويكب (دارت)",
      "mey": "أول تجربة لتغيير مسار صخرة فضائية لحماية الأرض"
    },
    "description": {
      "fr": "En septembre 2022, la sonde DART de la NASA percute volontairement l'astéroïde Dimorphos à 11 millions de kilomètres de la Terre et raccourcit son orbite de 33 minutes, prouvant qu'il est possible de dévier un astéroïde menaçant.",
      "en": "In September 2022, NASA’s DART spacecraft intentionally impacted asteroid Dimorphos and shortened its orbit by 33 minutes, proving kinetic planetary defense works.",
      "ar": "في سبتمبر 2022 اصطدمت مركبة دارت عمداً بالكويكب ديمورفوس فغيّرت مداره بمقدار 33 دقيقة، مثبتة نجاح الدفاع الكوكبي.",
      "mey": "في 2022 مركبة فضائية ضربت كويكب بعيد وبدلت طريقو لحماية الأرض."
    },
    "simpleDescription": {
      "fr": "En 2022, l’humanité a prouvé pour la première fois qu’elle peut dévier la trajectoire d’un astéroïde pour protéger la Terre.",
      "en": "In 2022, humanity proved for the first time it can nudge an asteroid off course to protect Earth.",
      "ar": "في 2022 أثبتت البشرية لأول مرة قدرتها على تغيير مسار كويكب لحماية الأرض.",
      "mey": "في 2022 ثبتو باللي نجمو نبعدو الحجر الفضائي لو كان جاي للأرض."
    },
    "childDescription": {
      "fr": "Un vaisseau spatial a joué au billard cosmique avec un petit astéroïde pour montrer qu’on sait protéger notre planète.",
      "en": "A spacecraft played cosmic billiards with a small asteroid to show we can keep Earth safe.",
      "ar": "لعبت مركبة فضائية البلياردو الكوني مع كويكب صغير لتثبت قدرتنا على حماية كوكبنا.",
      "mey": "مركبة ضربت حجرة في الفضاء بحال الكورة باش تبعدها."
    },
    "advancedNotes": {
      "fr": "Impacteur cinétique autonome guidé par navigation optique SMART Nav ; suivi européen assuré par la mission Hera.",
      "en": "Autonomous optical SMART Nav kinetic impactor followed up by ESA’s Hera survey mission.",
      "ar": "مرتطم حركي ذاتي التوجيه، تبعته بعثة هيرا الأوروبية لدراسة الأثر.",
      "mey": "تابعتو بعثة ثانية باش تدرس كيفاش تحرك."
    },
    "socialImpact": {
      "fr": "Sécurité spatiale collective face aux géocroiseurs.",
      "en": "Shared planetary safety capability against near-Earth asteroids.",
      "ar": "تعزيز الأمان الكوكبي المشترك أمام الأجرام القريبة من الأرض.",
      "mey": "أمان أكثر لكوكبنا في المستقبل."
    },
    "keywords": {
      "fr": [
        "DART",
        "astéroïde",
        "défense planétaire",
        "NASA",
        "2022"
      ],
      "en": [
        "DART",
        "asteroid",
        "planetary defense",
        "NASA",
        "2022"
      ],
      "ar": [
        "دارت",
        "كويكب",
        "دفاع كوكبي",
        "ناسا",
        "2022"
      ],
      "mey": [
        "كويكب",
        "فضاء",
        "أرض",
        "2022"
      ]
    },
    "sources": [
      {
        "id": "ach-2022-dart-src-1",
        "label": "DART Mission Results",
        "organization": "NASA",
        "year": 2022,
        "type": "scientific",
        "url": "https://science.nasa.gov/mission/dart/"
      }
    ],
    "relatedIds": [
      "ach-2014-rosetta",
      "ach-2021-jwst"
    ]
  },
  {
    "id": "ach-2022-fusion",
    "year": 2022,
    "category": "energy",
    "status": "historical",
    "route": "/exhibition/energy/ach-2022-fusion",
    "title": {
      "fr": "Gain net d’énergie par fusion inertielle (NIF)",
      "en": "First Controlled Fusion Energy Net Gain (NIF)",
      "ar": "أول كسب صافٍ للطاقة بالاندماج النووي المتحكم به",
      "mey": "أول تجربة طاقة اندماج تعطي طاقة أكثر من اللي دخلت فيها"
    },
    "description": {
      "fr": "En décembre 2022, au National Ignition Facility, 192 lasers focalisés sur une capsule de deutérium-tritium produisent 3,15 MJ d'énergie de fusion pour 2,05 MJ délivrés à la cible, démontrant l'ignition en laboratoire.",
      "en": "In December 2022 at the National Ignition Facility, 192 lasers delivered 2.05 MJ to a fuel target and produced 3.15 MJ of fusion energy, achieving scientific breakeven.",
      "ar": "في ديسمبر 2022 أنتجت تجربة الاندماج في مختبر NIF طاقة بلغت 3.15 ميغا جول مقابل 2.05 ميغا جول موجهة بالليزر، محققة كسباً علمياً صافياً.",
      "mey": "في 2022 دارو تجربة تشبه طاقة الشمس في المختبر وطلعت طاقة أكثر من اللي صرفت."
    },
    "simpleDescription": {
      "fr": "En 2022, des physiciens ont produit pour la première fois en laboratoire plus d’énergie de fusion que celle injectée par les lasers sur la cible.",
      "en": "In 2022, physicists produced more fusion energy from a fuel pellet than the laser energy delivered to it.",
      "ar": "في 2022 أنتج الفيزيائيون لأول مرة طاقة اندماج أكبر من طاقة الليزر الموجهة للهدف.",
      "mey": "في 2022 طلعو من الاندماج طاقة أكبر من الطاقة اللي بداو بيها."
    },
    "childDescription": {
      "fr": "Les étoiles fabriquent leur lumière grâce à la fusion ; en 2022, des scientifiques ont réussi un mini éclair d’étoile qui a créé plus d’énergie qu’il n’en a reçu.",
      "en": "Stars shine using fusion; in 2022 scientists made a tiny star spark that gave back more energy than the lasers put in.",
      "ar": "تضيء النجوم بالاندماج؛ وفي 2022 صنع العلماء شرارة نجمية صغيرة أنتجت طاقة أكبر مما استقبلت.",
      "mey": "الشمس تضوي بالاندماج، وفي 2022 دارو شرارة صغيرة في المختبر عطات طاقة."
    },
    "advancedNotes": {
      "fr": "L’ignition concerne la cible (Q_target > 1) ; l’électricité réseau commerciale exige encore des avancées d’ingénierie à long terme.",
      "en": "Breakeven was measured at the target level; net wall-plug grid electricity remains a multi-decade engineering goal.",
      "ar": "الكسب تحقق على مستوى الهدف البحثي، بينما لا يزال التوليد التجاري للشبكة هدفاً هندسياً مستقبلياً.",
      "mey": "هاد الشي نجاح علمي في المختبر وما زال خصو وقت باش يدخل للديار."
    },
    "socialImpact": {
      "fr": "Jalon scientifique vers une énergie abondante sans gaz à effet de serre.",
      "en": "Scientific milestone on the long road to abundant low-carbon fusion energy.",
      "ar": "محطة علمية نحو طاقة نظيفة وفيرة دون انبعاثات كربونية.",
      "mey": "خطوة مهمة لطاقة نضيفة في المستقبل."
    },
    "keywords": {
      "fr": [
        "fusion nucléaire",
        "NIF",
        "énergie propre",
        "laser",
        "2022"
      ],
      "en": [
        "nuclear fusion",
        "NIF",
        "ignition",
        "clean energy",
        "2022"
      ],
      "ar": [
        "اندماج نووي",
        "طاقة نظيفة",
        "ليزر",
        "2022"
      ],
      "mey": [
        "اندماج",
        "طاقة",
        "شمس",
        "2022"
      ]
    },
    "sources": [
      {
        "id": "ach-2022-fusion-src-1",
        "label": "DOE National Laboratory Makes History by Achieving Fusion Ignition",
        "organization": "U.S. Department of Energy / LLNL",
        "year": 2022,
        "type": "scientific",
        "url": "https://www.energy.gov/articles/doe-national-laboratory-makes-history-achieving-fusion-ignition"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2015-paris",
      "ach-2040-clean-microgrids"
    ]
  },
  {
    "id": "ach-2023-digital-heritage",
    "year": 2023,
    "category": "culture",
    "status": "historical",
    "route": "/exhibition/culture/ach-2023-digital-heritage",
    "title": {
      "fr": "Numérisation ouverte du patrimoine et des manuscrits anciens",
      "en": "Open Digital Preservation of Heritage & Ancient Manuscripts",
      "ar": "الرقمنة المفتوحة للتراث والمخطوطات القديمة",
      "mey": "حفظ المخطوطات القديمة والتراث بالأدوات الرقمية"
    },
    "description": {
      "fr": "À travers les archives numériques ouvertes soutenues par l'UNESCO et des bibliothèques de Mauritanie, du Maghreb et du monde, des milliers de manuscrits historiques (comme ceux des cités anciennes de Chinguetti et Ouadane) et de langues peu dotées sont numérisés pour être préservés et partagés.",
      "en": "Through UNESCO-backed open archives and regional libraries across Mauritania, North Africa, and the world, thousands of historical manuscripts — including collections from Chinguetti and Ouadane — are digitized for open preservation.",
      "ar": "عبر الأرشيفات الرقمية المفتوحة المدعومة من اليونسكو ومكتبات موريتانيا والمغرب العربي والعالم، تُرقمن آلاف المخطوطات التاريخية مثل مخطوطات شنقيط ووادان لحفظها وإتاحتها.",
      "mey": "حفظو مخطوطات شنقيط ووادان والتراث الإنساني بالصور الرقمية باش ما يضيعوش."
    },
    "simpleDescription": {
      "fr": "Des projets de numérisation sauvegardent les vieux manuscrits fragiles, y compris en Mauritanie, pour que tout le monde puisse les consulter sans les abîmer.",
      "en": "Digital heritage projects scan fragile manuscripts, including in Mauritania, so everyone can read them safely.",
      "ar": "تحفظ مشاريع الرقمنة المخطوطات النادرة، بما فيها مخطوطات موريتانيا، ليطلع عليها الجميع دون إتلافها.",
      "mey": "صورو الكتب القديمة في شنقيط ووادان باش تبقى محفوظة للأجيال الجاية."
    },
    "childDescription": {
      "fr": "On prend des photos très précises de livres très anciens pour ne jamais perdre leurs histoires et leurs dessins.",
      "en": "Experts take ultra-clear photos of ancient books so their stories and art are never lost.",
      "ar": "يلتقط الخبراء صوراً دقيقة للكتب القديمة جداً كي لا تضيع قصصها وعلومها أبداً.",
      "mey": "يصورو الكتب القديمة برفق باش ما يضيع علم الأجداد."
    },
    "advancedNotes": {
      "fr": "Standards IIIF (International Image Interoperability Framework), imagerie multispectrale et catalogage multilingue.",
      "en": "Uses IIIF open standards, multispectral imaging, and multilingual cataloging.",
      "ar": "تعتمد معايير IIIF العالمية والتصوير متعدد الأطياف والفهرسة متعددة اللغات.",
      "mey": "تصوير دقيق يبين الكتابة الممسوحة مع الزمن."
    },
    "socialImpact": {
      "fr": "Préservation des savoirs locaux et dialogue interculturel accessible hors-ligne.",
      "en": "Safeguards regional scholarship and enables offline cultural access.",
      "ar": "حماية المعارف المحلية وتسهيل الوصول الثقافي حتى دون اتصال.",
      "mey": "حفظت تراث البلاد وخلاتو متاح للجميع."
    },
    "keywords": {
      "fr": [
        "patrimoine",
        "manuscrits",
        "Chinguetti",
        "Mauritanie",
        "culture",
        "UNESCO",
        "2023"
      ],
      "en": [
        "heritage",
        "manuscripts",
        "Chinguetti",
        "Mauritania",
        "culture",
        "UNESCO",
        "2023"
      ],
      "ar": [
        "تراث",
        "مخطوطات",
        "شنقيط",
        "موريتانيا",
        "ثقافة",
        "2023"
      ],
      "mey": [
        "شنقيط",
        "وادان",
        "مخطوطات",
        "تراث",
        "موريتانيا",
        "2023"
      ]
    },
    "sources": [
      {
        "id": "ach-2023-digital-heritage-src-1",
        "label": "Ancient Ksour of Ouadane, Chinguetti, Tichitt and Oualata",
        "organization": "UNESCO World Heritage Centre",
        "year": 2023,
        "type": "institutional",
        "url": "https://whc.unesco.org/en/list/750/"
      }
    ],
    "relatedIds": [
      "ach-2011-moocs",
      "ach-2032-language-archives"
    ]
  },
  {
    "id": "ach-2023-ev-rail",
    "year": 2023,
    "category": "transportation",
    "status": "historical",
    "route": "/exhibition/transportation/ach-2023-ev-rail",
    "title": {
      "fr": "Électrification accélérée des transports publics et du rail léger",
      "en": "Rapid Electrification of Public Transit & Light Rail",
      "ar": "التسارع العالمي في كهربَة النقل العام والقطارات الخفيفة",
      "mey": "انتشار الطوبيسات والقطارات الكهربائية الصديقة للبيئة"
    },
    "description": {
      "fr": "Entre 2020 et 2023, les flottes mondiales d'autobus électriques, de trams modernes et de trains à grande vitesse alimentés par des réseaux bas carbone franchissent un seuil historique, réduisant bruit et pollution urbaine.",
      "en": "By 2023, electric urban bus fleets, light rail, and electrified high-speed corridors surpassed major global adoption thresholds, cutting urban particulate pollution and transit emissions.",
      "ar": "بحلول 2023 تجاوزت أساطيل الحافلات الكهربائية والسكك الخفيفة عتبات تاريخية عالمياً، مما خفض التلوث والضوضاء في المدن.",
      "mey": "في 2023 كثرو الطوبيسات والقطارات اللي تخدم بالضو وما تديرش الدخان في المدن."
    },
    "simpleDescription": {
      "fr": "D’ici 2023, de plus en plus de bus, tramways et trains roulent à l’électricité pour rendre l’air des villes plus sain.",
      "en": "By 2023, growing fleets of buses, trams, and trains run on electricity to keep city air cleaner.",
      "ar": "حتى 2023 أصبحت الحافلات والقطارات الكهربائية تجعل هواء المدن أنقى.",
      "mey": "الحافلات الكهربائية خلات هوا المدن أنظف وأهدى."
    },
    "childDescription": {
      "fr": "Des bus silencieux sans pot d’échappement roulent grâce à des batteries rechargées la nuit.",
      "en": "Quiet buses with no exhaust pipes glide through streets using clean batteries.",
      "ar": "حافلات هادئة بلا عوادم تسير بالبطاريات الكهربائية النظيفة.",
      "mey": "طوبيسات ساكتة تمشي بالبطارية وبلا دخان."
    },
    "advancedNotes": {
      "fr": "Batteries LFP (lithium-fer-phosphate) sans cobalt, freinage régénératif et gestion intelligente des dépôts.",
      "en": "Cobalt-free LFP battery chemistries, regenerative braking, and smart depot load balancing.",
      "ar": "بطاريات LFP الخالية من الكوبالت والكبح الاسترجاعي.",
      "mey": "بطاريات جديدة تدوم أكثر وتوفر الطاقة."
    },
    "socialImpact": {
      "fr": "Qualité de l’air améliorée et mobilité collective accessible.",
      "en": "Cleaner urban air and affordable shared daily mobility.",
      "ar": "تحسن جودة الهواء وتنقل جماعي ميسور التكلفة.",
      "mey": "نقص الدخان وسهل التنقل في المدن."
    },
    "keywords": {
      "fr": [
        "transport",
        "mobilité",
        "bus électrique",
        "train",
        "LFP",
        "2023"
      ],
      "en": [
        "transportation",
        "electric bus",
        "rail",
        "mobility",
        "2023"
      ],
      "ar": [
        "نقل",
        "حافلات كهربائية",
        "قطار",
        "تنقل",
        "2023"
      ],
      "mey": [
        "طوبيس",
        "قطار",
        "نقل",
        "كهرباء",
        "2023"
      ]
    },
    "sources": [
      {
        "id": "ach-2023-ev-rail-src-1",
        "label": "Global EV Outlook — Electric Buses and Public Transit",
        "organization": "International Energy Agency (IEA)",
        "year": 2024,
        "type": "institutional",
        "url": "https://www.iea.org/reports/global-ev-outlook-2024"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2034-clean-transit"
    ]
  },
  {
    "id": "ach-2024-great-green-wall",
    "year": 2024,
    "category": "environment",
    "status": "historical",
    "route": "/exhibition/environment/ach-2024-great-green-wall",
    "title": {
      "fr": "Grande Muraille Verte et restauration des écosystèmes sahéliens",
      "en": "Great Green Wall & Sahel Ecosystem Restoration",
      "ar": "السور الأخضر العظيم واستعادة النظم البيئية في الساحل",
      "mey": "الحزام الأخضر واستصلاح الأراضي في الساحل"
    },
    "description": {
      "fr": "À travers le Sahel — de la Mauritanie à Djibouti — les communautés restaurent des millions d'hectares de terres dégradées grâce aux techniques agroécologiques traditionnelles (demi-lunes, zaï) combinées au suivi satellitaire.",
      "en": "Across the Sahel from Mauritania to Djibouti, communities are restoring degraded lands by pairing traditional water-harvesting techniques with satellite monitoring under the Great Green Wall.",
      "ar": "عبر منطقة الساحل من موريتانيا إلى جيبوتي، تستعيد المجتمعات الأراضي المتدهورة بجمع تقنيات حصاد المياه التقليدية مع الرصد الفضائي ضمن السور الأخضر العظيم.",
      "mey": "من موريتانيا لشرق أفريقيا الناس يغرسو الشجر ويرجعو الخضرة للأرض بطرق ذكية."
    },
    "simpleDescription": {
      "fr": "Des villages du Sahel, dont la Mauritanie, plantent et protègent des arbres adaptés au désert pour freiner l’avancée des dunes et nourrir les sols.",
      "en": "Sahel communities, including in Mauritania, restore drought-tolerant trees and soil fertility to hold back desertification.",
      "ar": "تستعيد قرى الساحل، ومنها موريتانيا، الأشجار المقاومة للجفاف وخصوبة التربة لمكافحة التصحر.",
      "mey": "أهل الساحل وموريتانيا يغرسو الشجر اللي يتحمل العطش باش يوقفو التصحر."
    },
    "childDescription": {
      "fr": "En creusant de petits croissants dans la terre pour retenir l’eau de pluie, les arbres repoussent même près du désert.",
      "en": "By shaping small earth crescents that catch rain, trees grow back even near the desert.",
      "ar": "بحفر أهلة صغيرة في التربة لاحتجاز مياه الأمطار، تنمو الأشجار من جديد حتى قرب الصحراء.",
      "mey": "يديرو حفر صغار يشدو المطر باش تنوض الشجرة في الصحراء."
    },
    "advancedNotes": {
      "fr": "Régénération naturelle assistée par les paysans (FMNR) et suivi FAO/UNCCD des puits de carbone.",
      "en": "Farmer-Managed Natural Regeneration (FMNR) tracked via FAO and UNCCD geospatial inventories.",
      "ar": "التجديد الطبيعي المدار من المزارعين والمتابعة الفضائية عبر الفاو.",
      "mey": "تقنية تحافظ على الجذور الطبيعية للأرض."
    },
    "socialImpact": {
      "fr": "Sécurité alimentaire, emploi rural et stabilisation des dunes.",
      "en": "Food security, rural livelihoods, and dune stabilization.",
      "ar": "الأمن الغذائي وسبل العيش الريفية وتثبيت الكثبان الرملية.",
      "mey": "ثبتت الرمل وعاونت الزراعة والمواشي."
    },
    "keywords": {
      "fr": [
        "Grande Muraille Verte",
        "Sahel",
        "Mauritanie",
        "reboisement",
        "environnement",
        "2024"
      ],
      "en": [
        "Great Green Wall",
        "Sahel",
        "Mauritania",
        "restoration",
        "environment",
        "2024"
      ],
      "ar": [
        "السور الأخضر",
        "الساحل",
        "موريتانيا",
        "تشجير",
        "بيئة",
        "2024"
      ],
      "mey": [
        "تشجير",
        "صحراء",
        "موريتانيا",
        "ساحل",
        "بيئة",
        "2024"
      ]
    },
    "sources": [
      {
        "id": "ach-2024-great-green-wall-src-1",
        "label": "The Great Green Wall Initiative",
        "organization": "United Nations Convention to Combat Desertification (UNCCD)",
        "year": 2024,
        "type": "institutional",
        "url": "https://www.unccd.int/our-work/ggwi"
      }
    ],
    "relatedIds": [
      "ach-2010-clean-water-tech",
      "ach-2015-paris",
      "ach-2030-sahel-green-water"
    ]
  },
  {
    "id": "ach-2024-webassembly",
    "year": 2024,
    "category": "technology",
    "status": "historical",
    "route": "/exhibition/technology/ach-2024-webassembly",
    "title": {
      "fr": "WebAssembly et exécution locale sécurisée dans le navigateur",
      "en": "WebAssembly & Edge Browser Computing",
      "ar": "تقنية WebAssembly والحوسبة الآمنة داخل المتصفح",
      "mey": "تشغيل برامج الذكاء داخل المتصفح بلا سرفرات كبيرة"
    },
    "description": {
      "fr": "En 2024, les standards WebAssembly SIMD, Web Workers et IndexedDB permettent d'exécuter des moteurs d'indexation et des modèles neuronaux quantifiés directement sur l'appareil du visiteur, sans envoyer ses données vers un serveur distant.",
      "en": "By 2024, WebAssembly SIMD, Web Workers, and IndexedDB enabled quantized neural models and search engines to run directly inside standard browsers with zero mandatory server round-trips.",
      "ar": "بحلول 2024 أتاحت تقنيات WebAssembly وWeb Workers تشغيل محركات البحث والنماذج العصبية المكمّاة محلياً داخل المتصفح مع الحفاظ على الخصوصية.",
      "mey": "في 2024 المتصفح نفسه ولا يقدر يشغل ذكاء محلي بسرعة وبلا ما يبعث معلوماتك لبرا."
    },
    "simpleDescription": {
      "fr": "Le navigateur web moderne peut désormais faire tourner des calculs d’intelligence locale directement sur votre téléphone ou ordinateur.",
      "en": "Modern web browsers can now run local intelligence directly on your phone or laptop.",
      "ar": "أصبح بإمكان المتصفح الحديث تشغيل الذكاء المحلي مباشرة على هاتفك أو حاسوبك.",
      "mey": "المتصفح في التلفون ولا يخدم الذكاء محلياً بلا ما يحتاج شركة كبيرة."
    },
    "childDescription": {
      "fr": "C’est comme donner un petit cerveau rapide à ton navigateur pour qu’il t’aide même quand le Wi-Fi est coupé.",
      "en": "It gives your web browser a tiny fast brain so it still helps when Wi-Fi is off.",
      "ar": "يمنح متصفحك عقلاً صغيراً وسريعاً ليساعدك حتى عند انقطاع الإنترنت.",
      "mey": "يعطي للمتصفح عقل صغير يخدم حتى بلا كونيكسيو."
    },
    "advancedNotes": {
      "fr": "Instructions SIMD 128 bits, isolation mémoire sandboxée et quantification INT8/Q8 pour ONNX Runtime Web.",
      "en": "128-bit SIMD instructions, sandboxed linear memory, and INT8/Q8 ONNX Runtime Web execution.",
      "ar": "تعليمات SIMD وعزل الذاكرة وتكميم INT8 عبر ONNX Runtime Web.",
      "mey": "تشغيل نماذج مضغوطة بأمان داخل الذاكرة."
    },
    "socialImpact": {
      "fr": "Souveraineté numérique, réduction des coûts cloud et fonctionnement hors-ligne.",
      "en": "Digital sovereignty, lower bandwidth costs, and offline resilience.",
      "ar": "السيادة الرقمية وخفض تكاليف البيانات والعمل دون اتصال.",
      "mey": "توفير الرصيد والخصوصية في نفس الوقت."
    },
    "keywords": {
      "fr": [
        "WebAssembly",
        "WASM",
        "Web Worker",
        "ONNX",
        "edge",
        "2024"
      ],
      "en": [
        "WebAssembly",
        "WASM",
        "Web Worker",
        "ONNX",
        "browser AI",
        "2024"
      ],
      "ar": [
        "ويب أسمبلي",
        "متصفح",
        "خصوصية",
        "2024"
      ],
      "mey": [
        "متصفح",
        "تقنية",
        "سريع",
        "2024"
      ]
    },
    "sources": [
      {
        "id": "ach-2024-webassembly-src-1",
        "label": "WebAssembly Core Specification",
        "organization": "World Wide Web Consortium (W3C)",
        "year": 2024,
        "type": "institutional",
        "url": "https://www.w3.org/TR/wasm-core-2/"
      }
    ],
    "relatedIds": [
      "ach-2017-transformer",
      "ach-2025-frugal-ai"
    ]
  },
  {
    "id": "ach-2025-frugal-ai",
    "year": 2025,
    "category": "ai",
    "status": "historical",
    "route": "/exhibition/ai/ach-2025-frugal-ai",
    "title": {
      "fr": "Essor de l’IA frugale et des modèles quantifiés locaux",
      "en": "Rise of Frugal AI & Compact Quantized Local Models",
      "ar": "صعود الذكاء الاصطناعي المقتصد والنماذج المحلية المكمّاة",
      "mey": "الذكاء الاصطناعي الخفيف اللي يخدم في الأجهزة البسيطة"
    },
    "description": {
      "fr": "En 2025, les architectures hybrides combinant recherche lexicale légère, quantification 8 bits et routage adaptatif montrent qu'un assistant spécialisé peut répondre avec précision en consommant une fraction infime des ressources des grands centres de données.",
      "en": "By 2025, hybrid architectures pairing lightweight lexical retrieval, 8-bit quantization, and adaptive routing proved domain assistants can deliver accurate grounded answers without constant datacenter calls.",
      "ar": "بحلول 2025 أثبتت الأنظمة الهجينة التي تجمع البحث المعجمي الخفيف والتكميم والتوجيه التكيفي قدرتها على تقديم إجابات موثقة بأقل موارد ممكنة.",
      "mey": "في 2025 بان باللي الذكاء الخفيف يقدر يجاوب بدقة بلا ما يضيع الكهرباء والإنترنت."
    },
    "simpleDescription": {
      "fr": "L’IA frugale consiste à obtenir des réponses utiles avec le moins de calcul, de mémoire et de réseau possible — exactement comme MUSE AI.",
      "en": "Frugal AI delivers helpful answers using the least compute, memory, and network needed — the core principle of MUSE AI.",
      "ar": "الذكاء المقتصد يقدم إجابات مفيدة بأقل قدر من الحوسبة والذاكرة والشبكة، وهو مبدأ MUSE AI.",
      "mey": "معناه نديرو أحسن خدمة بأقل إمكانيات متوفرة."
    },
    "childDescription": {
      "fr": "Plutôt que d’allumer un énorme moteur pour une petite question, l’IA frugale choisit toujours l’outil juste et économe.",
      "en": "Instead of firing up a giant engine for a simple question, frugal AI picks the lightest tool that works.",
      "ar": "بدلاً من تشغيل محرك عملاق لسؤال بسيط، يختار الذكاء المقتصد أبسط أداة فعالة.",
      "mey": "ما تشعلش محرك كبير لحاجة ساهلة؛ استعمل الأداة الخفيفة."
    },
    "advancedNotes": {
      "fr": "Combinaison BM25 / MiniSearch + embeddings E5 quantifiés Q8 + RRF, principe du routeur adaptatif de MUSE AI.",
      "en": "Combines BM25/MiniSearch + Q8 quantized embeddings + Reciprocal Rank Fusion, the principle behind MUSE AI’s adaptive router.",
      "ar": "يدمج البحث المعجمي مع التضمين المكمّم Q8 ودمج الترتيب المتبادل (RRF).",
      "mey": "يربط البحث بالكلمات مع البحث بالمعنى بذكاء."
    },
    "socialImpact": {
      "fr": "Démocratisation de l’IA dans les écoles, musées et zones rurales à faible connectivité.",
      "en": "Democratizes AI for schools, museums, and low-connectivity communities.",
      "ar": "إتاحة الذكاء الاصطناعي للمدارس والمتاحف والمناطق ذات الاتصال المحدود.",
      "mey": "يخلي الذكاء الاصطناعي يوصل لكل تلميذ وزائر."
    },
    "keywords": {
      "fr": [
        "IA frugale",
        "quantification",
        "MUSE AI",
        "hors-ligne",
        "sobriété",
        "2025"
      ],
      "en": [
        "frugal AI",
        "quantization",
        "offline AI",
        "adaptive routing",
        "2025"
      ],
      "ar": [
        "ذكاء مقتصد",
        "تكميم",
        "دون اتصال",
        "كفاءة",
        "2025"
      ],
      "mey": [
        "ذكاء خفيف",
        "توفير",
        "مقتصد",
        "2025"
      ]
    },
    "sources": [
      {
        "id": "ach-2025-frugal-ai-src-1",
        "label": "Recommendation on the Ethics of Artificial Intelligence (Sustainability)",
        "organization": "UNESCO",
        "year": 2021,
        "type": "institutional",
        "url": "https://www.unesco.org/en/artificial-intelligence/recommendation-ethics"
      }
    ],
    "relatedIds": [
      "ach-2017-transformer",
      "ach-2024-webassembly",
      "ach-2026-open-science"
    ]
  },
  {
    "id": "ach-2026-open-science",
    "year": 2026,
    "category": "society",
    "status": "historical",
    "route": "/exhibition/society/ach-2026-open-science",
    "title": {
      "fr": "Déploiement des communs numériques éducatifs et science ouverte",
      "en": "Global Expansion of Open Science & Digital Public Goods",
      "ar": "توسع العلوم المفتوحة والمنافع الرقمية العامة",
      "mey": "انتشار المعرفة والبرمجيات المفتوحة للجميع"
    },
    "description": {
      "fr": "À l'horizon 2026, universités, musées et communautés de logiciel libre unissent leurs efforts pour diffuser des biens communs numériques multilingues, vérifiables et utilisables hors-ligne dans les pays en développement.",
      "en": "By 2026, universities, museums, and open-source communities converge around multilingual Digital Public Goods that remain verifiable and usable offline across underserved regions.",
      "ar": "في أفق 2026 تتعاون الجامعات والمتاحف ومجتمعات البرمجيات الحرة لبناء منافع رقمية عامة متعددة اللغات وتعمل دون اتصال.",
      "mey": "في 2026 الجامعات والمتاحف ولاو يشاركو المعرفة والبرامج المفتوحة بلا حدود."
    },
    "simpleDescription": {
      "fr": "En 2026, les musées et universités partagent davantage de ressources libres et multilingues accessibles à tous.",
      "en": "In 2026, museums and universities increasingly share open, multilingual educational tools accessible to everyone.",
      "ar": "في 2026 تتشارك المتاحف والجامعات موارد تعليمية حرة ومتعددة اللغات.",
      "mey": "في 2026 المعرفة والمصادر الحرة ولات ساهلة لكل الناس."
    },
    "childDescription": {
      "fr": "Des professeurs, des musées et des étudiants du monde entier mettent leurs connaissances en commun pour aider chacun à apprendre.",
      "en": "Teachers, museums, and students everywhere pool knowledge so everyone can learn together.",
      "ar": "يتشارك الأساتذة والمتاحف والطلبة المعرفة معاً كي يتعلم الجميع.",
      "mey": "الأساتذة والطلبة يشاركو العلم باش يتعلم الجميع."
    },
    "advancedNotes": {
      "fr": "Aligné sur la Recommandation de l’UNESCO sur une science ouverte et la Nuit de l’Info 2026.",
      "en": "Aligned with the UNESCO Recommendation on Open Science and open civic engineering challenges.",
      "ar": "منسجم مع توصية اليونسكو للعلم المفتوح وتحديات البرمجة التشاركية.",
      "mey": "متوافق مع مبادئ العلم المفتوح."
    },
    "socialImpact": {
      "fr": "Réduction de la fracture numérique linguistique et territoriale.",
      "en": "Narrows linguistic and connectivity divides in access to knowledge.",
      "ar": "تقليص الفجوة الرقمية واللغوية والجغرافية.",
      "mey": "ينقص الفوارق بين المدن والقرى في الوصول للعلم."
    },
    "keywords": {
      "fr": [
        "science ouverte",
        "communs numériques",
        "société",
        "UNESCO",
        "2026"
      ],
      "en": [
        "open science",
        "digital public goods",
        "society",
        "2026"
      ],
      "ar": [
        "علم مفتوح",
        "منافع رقمية",
        "مجتمع",
        "2026"
      ],
      "mey": [
        "علم مفتوح",
        "مجتمع",
        "تعاون",
        "2026"
      ]
    },
    "sources": [
      {
        "id": "ach-2026-open-science-src-1",
        "label": "UNESCO Recommendation on Open Science",
        "organization": "UNESCO",
        "year": 2021,
        "type": "institutional",
        "url": "https://www.unesco.org/en/open-science/about"
      }
    ],
    "relatedIds": [
      "ach-2011-moocs",
      "ach-2025-frugal-ai",
      "ach-2030-sahel-green-water"
    ]
  },
  {
    "id": "ach-2028-offline-schools",
    "year": 2028,
    "category": "education",
    "status": "future-scenario",
    "route": "/exhibition/education/ach-2028-offline-schools",
    "title": {
      "fr": "Salles de classe solaires avec bibliothèques IA hors-ligne",
      "en": "Solar Classrooms with Offline AI Knowledge Libraries",
      "ar": "فصول دراسية شمسية بمكتبات ذكاء اصطناعي دون اتصال",
      "mey": "أقسام قراية بالطاقة الشمسية وفيها ذكاء يخدم بلا إنترنت"
    },
    "description": {
      "fr": "Dans ce scénario muséal de 2028, des écoles rurales d'Afrique de l'Ouest s'équipent de serveurs locaux basse consommation alimentés par panneau solaire, hébergeant des manuels multilingues et des tuteurs IA frugaux accessibles en français, arabe et langues nationales sans connexion permanente.",
      "en": "In this 2028 museum scenario, rural schools equip solar-powered low-energy micro-servers hosting multilingual textbooks and frugal offline AI tutors across French, Arabic, and local languages.",
      "ar": "في هذا السيناريو التخيلي لعام 2028، تتزود المدارس الريفية بخوادم محلية تعمل بالطاقة الشمسية وتحتضن كتباً متعددة اللغات ومساعدين تعليميين دون اتصال دائم.",
      "mey": "في هاد التصور لعام 2028 المدارس البعيدة يولي عندهم مكتبة ذكية تخدم بالشمس وبلا إنترنت."
    },
    "simpleDescription": {
      "fr": "Scénario 2028 : chaque école rurale dispose d’une petite boîte solaire qui fournit livres et assistant pédagogique sans Internet.",
      "en": "2028 scenario: rural schools use a compact solar box that provides textbooks and an offline study assistant.",
      "ar": "سيناريو 2028: تستخدم المدارس الريفية جهازاً شمسياً صغيراً يوفر الكتب ومساعداً دراسياً دون إنترنت.",
      "mey": "في 2028 المتوقع، كل مدرسة بعيدة يكون عندها جهاز بالشمس يعاون التلاميذ بلا شبكة."
    },
    "childDescription": {
      "fr": "Une valise solaire donne à toute la classe une bibliothèque intelligente même au milieu du désert.",
      "en": "A solar suitcase gives the whole classroom a smart library even far in the desert.",
      "ar": "حقيبة شمسية تمنح الفصل الدراسي كله مكتبة ذكية حتى في قلب الصحراء.",
      "mey": "حقيبة شمسية تعطي القسم كامل مكتبة ذكية."
    },
    "advancedNotes": {
      "fr": "Prolongement prospectif des architectures PWA hors-ligne et des paquets de connaissances vérifiés comme MUSE AI.",
      "en": "Fictional 2028 extrapolation of offline-first PWA and hash-verified knowledge bundles such as MUSE AI.",
      "ar": "امتداد استشرافي لتطبيقات الويب التقدمية وحزم المعرفة المحلية.",
      "mey": "تطوير متوقع لفكرة MUSE AI الحالية."
    },
    "socialImpact": {
      "fr": "Égalité d’accès aux savoirs scientifiques en zones isolées.",
      "en": "Equal access to scientific education in remote communities.",
      "ar": "تكافؤ الفرص التعليمية في المناطق النائية.",
      "mey": "يعاون التلاميذ في كل بلاصة يقراو بحال بعضهم."
    },
    "keywords": {
      "fr": [
        "scénario 2028",
        "école solaire",
        "éducation hors-ligne",
        "IA frugale",
        "2028"
      ],
      "en": [
        "2028 scenario",
        "solar classroom",
        "offline AI",
        "education",
        "2028"
      ],
      "ar": [
        "سيناريو 2028",
        "مدرسة شمسية",
        "تعليم دون اتصال",
        "2028"
      ],
      "mey": [
        "مدرسة",
        "شمس",
        "مستقبل",
        "2028"
      ]
    },
    "sources": [
      {
        "id": "ach-2028-offline-schools-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2028,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2011-moocs",
      "ach-2025-frugal-ai",
      "ach-2032-language-archives"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2028) — Projection éducative imaginée pour le Musée 2006–2046, non un fait historique avéré.",
      "en": "Museum Future Scenario (2028) — Imagined educational projection for the 2006–2046 Museum, not an established historical fact.",
      "ar": "سيناريو مستقبلي متحفي (2028) — تصور استشرافي تعليمي ضمن معرض 2006–2046 وليس واقعاً تاريخياً مثبتاً.",
      "mey": "تصور مستقبلي للمتحف (2028) — فكرة متوقعة للمستقبل وما هي حدث واقع لحد الساعة."
    }
  },
  {
    "id": "ach-2030-sahel-green-water",
    "year": 2030,
    "category": "environment",
    "status": "future-scenario",
    "route": "/exhibition/environment/ach-2030-sahel-green-water",
    "title": {
      "fr": "Corridors hydro-solaires autonomes dans le Sahel",
      "en": "Autonomous Solar-Hydro Corridors Across the Sahel",
      "ar": "الممرات المائية الشمسية الذاتية في منطقة الساحل",
      "mey": "شبكات الما والطاقة الشمسية الذكية في الساحل"
    },
    "description": {
      "fr": "Ce scénario imaginé pour 2030 décrit des oasis agricoles connectées par des capteurs d'humidité frugaux et alimentées par le dessalement et le pompage solaire communautaire, optimisant chaque goutte d'eau sans surconsommation énergétique.",
      "en": "This imagined 2030 scenario envisions Sahelian oasis belts managed with low-power soil-moisture telemetry and community solar desalination and irrigation.",
      "ar": "يصف هذا السيناريو المتخيل لعام 2030 واحات زراعية مرتبطة بحساسات رطوبة مقتصدة وتعمل بالتحلية والضخ الشمسي المجتمعي.",
      "mey": "في هاد التصور لعام 2030 الواحات تدار بحساسات تقيس العطش ديال الأرض وتخدم بالشمس."
    },
    "simpleDescription": {
      "fr": "Scénario 2030 : des villages gèrent l’eau et les cultures avec l’énergie solaire et des capteurs économes.",
      "en": "2030 scenario: communities manage water and crops using solar power and low-energy soil sensors.",
      "ar": "سيناريو 2030: تدير القرى المياه والمحاصيل بالطاقة الشمسية وحساسات التربة الموفرة للطاقة.",
      "mey": "في 2030 المتوقع، الزراعة تخدم بالما المقتصد وطاقة الشمس."
    },
    "childDescription": {
      "fr": "Des plantes et des capteurs travaillent ensemble avec le soleil pour ne jamais gaspiller l’eau.",
      "en": "Plants and tiny solar sensors team up so not a single drop of water is wasted.",
      "ar": "تتعاون النباتات والحساسات الشمسية الصغيرة كي لا تضيع قطرة ماء واحدة.",
      "mey": "النبات والحساس يوفرو كل قطرة ما بالشمس."
    },
    "advancedNotes": {
      "fr": "Hypothèse de convergence entre Grande Muraille Verte, micro-irrigation intelligente et micro-réseaux solaires.",
      "en": "Speculative synthesis of the Great Green Wall, precision micro-irrigation, and solar microgrids.",
      "ar": "تخيل لتلاقي السور الأخضر العظيم والري الدقيق والشبكات الشمسية المصغرة.",
      "mey": "فكرة تجمع التشجير مع الري الذكي."
    },
    "socialImpact": {
      "fr": "Résilience climatique et emplois verts locaux.",
      "en": "Climate resilience and local green livelihoods.",
      "ar": "الصمود المناخي وفرص العمل الخضراء المحلية.",
      "mey": "ثبات السكان وخلق خدمة خضراء."
    },
    "keywords": {
      "fr": [
        "scénario 2030",
        "Sahel",
        "eau",
        "solaire",
        "agriculture",
        "2030"
      ],
      "en": [
        "2030 scenario",
        "Sahel",
        "water",
        "solar",
        "2030"
      ],
      "ar": [
        "سيناريو 2030",
        "الساحل",
        "مياه",
        "طاقة شمسية",
        "2030"
      ],
      "mey": [
        "ساحل",
        "ما",
        "شمس",
        "مستقبل",
        "2030"
      ]
    },
    "sources": [
      {
        "id": "ach-2030-sahel-green-water-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2030,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2010-clean-water-tech",
      "ach-2024-great-green-wall",
      "ach-2040-clean-microgrids"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2030) — Projection écologique imaginée pour l’exposition 2006–2046.",
      "en": "Museum Future Scenario (2030) — Imagined ecological projection for the 2006–2046 exhibition.",
      "ar": "سيناريو مستقبلي متحفي (2030) — تصور بيئي استشرافي ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2030) — توقع بيئي للمستقبل."
    }
  },
  {
    "id": "ach-2032-language-archives",
    "year": 2032,
    "category": "culture",
    "status": "future-scenario",
    "route": "/exhibition/culture/ach-2032-language-archives",
    "title": {
      "fr": "Archives vocales vivantes des langues et dialectes (dont le hassaniya)",
      "en": "Living Community Voice Archives for Regional Languages & Hassaniya",
      "ar": "الأرشيف الصوتي الحي للغات واللهجات المحلية ومنها الحسانية",
      "mey": "أرشيف صوتي حي يحفظ الحسانية واللغات المحلية بالذكاء المقتصد"
    },
    "description": {
      "fr": "Dans cette projection de 2032, des chercheurs, poètes et communautés locales co-construisent des corpus ouverts validés par les locuteurs pour doter des langues comme le hassaniya, le pulaar, le soninké et le wolof de traducteurs et guides vocaux locaux respectueux de la diversité.",
      "en": "In this 2032 projection, linguists and speaker communities co-create validated open voice corpora giving languages such as Hassaniya, Pulaar, Soninke, and Wolof accurate offline voice guides.",
      "ar": "في هذا التصور لعام 2032، يبني اللغويون والمجتمعات مدونات صوتية مفتوحة ومدققة تمنح الحسانية والبولارية والسوننكية والولوفية مرشدات صوتية محلية.",
      "mey": "في هاد التصور لعام 2032، أهل الحسانية واللغات الوطنية يبنو أرشيف صوتي رسمي يعاون الزوار والتلاميذ."
    },
    "simpleDescription": {
      "fr": "Scénario 2032 : les communautés enregistrent et valident leurs propres dialectes pour que les outils numériques comprennent vraiment chaque langue locale.",
      "en": "2032 scenario: local communities validate open voice datasets so digital guides truly understand regional dialects.",
      "ar": "سيناريو 2032: توثّق المجتمعات لهجاتها ولغاتها كي تفهمها الأدوات الرقمية بدقة.",
      "mey": "في 2032 المتوقع، الناس يوثقو الحسانية واللغات الوطنية باش يفهمها الحاسوب صح."
    },
    "childDescription": {
      "fr": "Chacun peut parler à l’assistant du musée dans la langue de ses grands-parents et recevoir une réponse juste.",
      "en": "Every visitor can speak to the museum guide in the language of their grandparents.",
      "ar": "يستطيع كل طفل التحدث مع مرشد المتحف بلغة أجداده والحصول على إجابة دقيقة.",
      "mey": "كل زائر يهضر مع الدليل بلسانو ويفهمو."
    },
    "advancedNotes": {
      "fr": "Dans la version 2026 de MUSE AI, le pont Hassaniya reste explicitement marqué comme provisoire en attente de validation communautaire.",
      "en": "In 2026 MUSE AI, the Hassaniya Bridge is explicitly marked provisional pending native-speaker linguistic validation.",
      "ar": "في نسخة 2026 الحالية من MUSE AI، يظل جسر الحسانية موسوماً كإصدار تجريبي بانتظار التدقيق اللغوي.",
      "mey": "تنبيه: حاليا جسر الحسانية في MUSE AI تجريبي ويحتاج مراجعة أهل الاختصاص."
    },
    "socialImpact": {
      "fr": "Inclusion culturelle et transmission orale intergénérationnelle.",
      "en": "Linguistic inclusion and intergenerational cultural transmission.",
      "ar": "الشمول اللغوي ونقل التراث الشفهي عبر الأجيال.",
      "mey": "يحفظ الثقافة واللسان من الضياع."
    },
    "keywords": {
      "fr": [
        "scénario 2032",
        "hassaniya",
        "langues",
        "culture",
        "voix",
        "2032"
      ],
      "en": [
        "2032 scenario",
        "Hassaniya",
        "languages",
        "voice archive",
        "culture",
        "2032"
      ],
      "ar": [
        "سيناريو 2032",
        "الحسانية",
        "لغات",
        "أرشيف صوتي",
        "2032"
      ],
      "mey": [
        "حسانية",
        "لغات",
        "تراث",
        "صوت",
        "2032"
      ]
    },
    "sources": [
      {
        "id": "ach-2032-language-archives-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2032,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2023-digital-heritage",
      "ach-2028-offline-schools"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2032) — Projection culturelle et linguistique imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2032) — Imagined cultural & linguistic projection for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2032) — تصور ثقافي ولغوي استشرافي ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2032) — توقع لحفظ اللغات واللهجات."
    }
  },
  {
    "id": "ach-2034-clean-transit",
    "year": 2034,
    "category": "transportation",
    "status": "future-scenario",
    "route": "/exhibition/transportation/ach-2034-clean-transit",
    "title": {
      "fr": "Corridors ferroviaires et maritimes décarbonés interrégionaux",
      "en": "Zero-Emission Interregional Rail & Hybrid Coastal Shipping",
      "ar": "ممرات السكك الحديدية والنقل البحري الساحلي الخالي من الكربون",
      "mey": "قطارات وبواخر نضيفة تربط المدن بلا تلوث"
    },
    "description": {
      "fr": "Ce scénario de 2034 imagine des liaisons ferroviaires électrifiées par le solaire et des navires côtiers hybrides batterie-voile automatisée reliant les ports et capitales avec un bilan carbone quasi nul.",
      "en": "This 2034 scenario depicts solar-electrified intercity rail and wind-assisted battery coastal vessels linking regional ports with near-zero operational emissions.",
      "ar": "يتصور سيناريو 2034 خطوط سكك حديدية تعمل بالطاقة الشمسية وسفناً ساحلية هجينة بالبطاريات والأشرعة الحديثة.",
      "mey": "في هاد التصور لعام 2034، القطارات والسفن يمشو بالشمس والريح بلا دخان."
    },
    "simpleDescription": {
      "fr": "Scénario 2034 : des trains solaires et des bateaux à voiles intelligentes transportent voyageurs et marchandises sans polluer.",
      "en": "2034 scenario: solar-fed trains and smart-sail ships carry people and goods cleanly.",
      "ar": "سيناريو 2034: تنقل القطارات الشمسية والسفن الشراعية الذكية الركاب والبضائع دون تلوث.",
      "mey": "في 2034 المتوقع، النقل بين المدن والموانئ يولي نضيف."
    },
    "childDescription": {
      "fr": "Des trains rapides nourris au soleil et des bateaux à grandes ailes blanches glissent sans fumée.",
      "en": "Fast solar trains and tall white-winged ships glide without smoke.",
      "ar": "قطارات سريعة تعمل بالشمس وسفن بأشرعة بيضاء تنساب دون دخان.",
      "mey": "قطارات بالشمس وسفن بالأشرعة بلا دخان."
    },
    "advancedNotes": {
      "fr": "Modélisation prospective combinant stockage stationnaire haute capacité et propulsion éolienne assistée.",
      "en": "Fictional projection pairing trackside stationary storage and automated rigid-wing wind propulsion.",
      "ar": "نموذج استشرافي يجمع تخزين الطاقة على الخطوط والدفع بالرياح.",
      "mey": "فكرة تجمع البطارية مع الريح والشمس."
    },
    "socialImpact": {
      "fr": "Désenclavement régional et air portuaire sain.",
      "en": "Regional connectivity with clean port cities.",
      "ar": "ربط الأقاليم وتحسين هواء المدن الساحلية.",
      "mey": "ربط ساهل بين المدن وهوا نقي."
    },
    "keywords": {
      "fr": [
        "scénario 2034",
        "transport propre",
        "rail solaire",
        "navigation",
        "2034"
      ],
      "en": [
        "2034 scenario",
        "clean transit",
        "solar rail",
        "shipping",
        "2034"
      ],
      "ar": [
        "سيناريو 2034",
        "نقل نظيف",
        "قطار شمسي",
        "2034"
      ],
      "mey": [
        "نقل",
        "قطار",
        "بحر",
        "مستقبل",
        "2034"
      ]
    },
    "sources": [
      {
        "id": "ach-2034-clean-transit-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2034,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2016-solar-impulse",
      "ach-2023-ev-rail"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2034) — Projection de mobilité durable imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2034) — Imagined sustainable transit projection for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2034) — تصور استشرافي للنقل المستدام ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2034) — توقع للنقل النضيف."
    }
  },
  {
    "id": "ach-2036-lunar-observatory",
    "year": 2036,
    "category": "space",
    "status": "future-scenario",
    "route": "/exhibition/space/ach-2036-lunar-observatory",
    "title": {
      "fr": "Radiotélescope coopératif sur la face cachée de la Lune",
      "en": "International Radio Observatory on the Lunar Far Side",
      "ar": "مرصد راديوي دولي على الجانب البعيد من القمر",
      "mey": "مرصد فضائي دولي في الجهة الخلفية من القمر"
    },
    "description": {
      "fr": "Dans ce scénario de 2036, une coalition scientifique mondiale installe des antennes ultralégères sur la face cachée de la Lune — protégée des interférences radio terrestres — pour capter les signaux de l'aube cosmique.",
      "en": "In this 2036 scenario, a global science coalition deploys ultralight radio antennas on the lunar far side, shielded from Earth’s radio noise, to listen to the cosmic dawn.",
      "ar": "في هذا السيناريو لعام 2036، ينشر تحالف علمي دولي هوائيات راديوية خفيفة على الجانب البعيد من القمر بعيداً عن ضجيج الأرض الراديوي.",
      "mey": "في هاد التصور لعام 2036، العلماء يركبو لاقطات في القمر باش يسمعو إشارات الكون الأولى."
    },
    "simpleDescription": {
      "fr": "Scénario 2036 : des scientifiques placent des antennes silencieuses derrière la Lune pour écouter les tout premiers instants de l’univers.",
      "en": "2036 scenario: scientists place quiet radio antennas behind the Moon to hear the earliest era of the universe.",
      "ar": "سيناريو 2036: يضع العلماء هوائيات هادئة خلف القمر للاستماع إلى أقدم مراحل الكون.",
      "mey": "في 2036 المتوقع، مرصد في القمر يسمع بدايات الكون بلا تشويش."
    },
    "childDescription": {
      "fr": "Derrière la Lune, il n’y a aucun bruit de téléphone ou de télévision : c’est l’endroit le plus calme pour écouter les étoiles anciennes.",
      "en": "Behind the Moon there is zero radio noise from phones or TV, making it the quietest spot to listen to ancient stars.",
      "ar": "خلف القمر لا يوجد أي ضجيج من الهواتف أو التلفاز، لذا هو أهدأ مكان للاستماع إلى النجوم القديمة.",
      "mey": "ورا القمر الدنيا هادية باش يسمعو النجوم الأولى."
    },
    "advancedNotes": {
      "fr": "Observation de la raie à 21 cm de l’hydrogène neutre cosmologique.",
      "en": "Fictional deployment targeting the cosmological 21-cm neutral hydrogen line.",
      "ar": "تصور يستهدف رصد خط الهيدروجين المتعادل عند 21 سم.",
      "mey": "رصد إشارات قديمة من بداية الكون."
    },
    "socialImpact": {
      "fr": "Données astrophysiques ouvertes aux universités de tous les continents.",
      "en": "Open astrophysical datasets shared with universities worldwide.",
      "ar": "بيانات فلكية مفتوحة لجامعات العالم كافة.",
      "mey": "نتائج مفتوحة للجامعات كاملين."
    },
    "keywords": {
      "fr": [
        "scénario 2036",
        "Lune",
        "radiotélescope",
        "espace",
        "2036"
      ],
      "en": [
        "2036 scenario",
        "Moon",
        "lunar observatory",
        "space",
        "2036"
      ],
      "ar": [
        "سيناريو 2036",
        "القمر",
        "مرصد",
        "فضاء",
        "2036"
      ],
      "mey": [
        "قمر",
        "فضاء",
        "مرصد",
        "2036"
      ]
    },
    "sources": [
      {
        "id": "ach-2036-lunar-observatory-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2036,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2019-eht",
      "ach-2021-jwst"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2036) — Exploration scientifique imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2036) — Imagined space exploration scenario for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2036) — تصور استكشافي فضائي ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2036) — توقع علمي للفضاء."
    }
  },
  {
    "id": "ach-2038-personalized-med",
    "year": 2038,
    "category": "medicine",
    "status": "future-scenario",
    "route": "/exhibition/medicine/ach-2038-personalized-med",
    "title": {
      "fr": "Cliniques mobiles de diagnostic génomique et prévention équitable",
      "en": "Equitable Mobile Genomic Screening & Preventive Clinics",
      "ar": "العيادات المتنقلة للتشخيص الجينومي والوقاية العادلة",
      "mey": "عيادات متنقلة تحلل الأمراض بسرعة وبكلفة قليلة في كل المناطق"
    },
    "description": {
      "fr": "Dans ce scénario de 2038, des unités médicales solaires réalisent sur place des dépistages rapides et des traitements ciblés inspirés de l'ARNm et de CRISPR, en gardant les données de santé chiffrées sur l'appareil du patient.",
      "en": "In this 2038 scenario, solar-powered mobile clinics perform rapid on-site diagnostics and preventive care while keeping patient health records encrypted locally.",
      "ar": "في سيناريو 2038 تجري وحدات طبية متنقلة تعمل بالطاقة الشمسية فحوصاً دقيقة وعلاجات وقائية مع حفظ بيانات المريض مشفرة محلياً.",
      "mey": "في هاد التصور لعام 2038، عيادة متنقلة بالشمس تفحص المرضى وتعالجهم مع احترام سرية ملفاتهم."
    },
    "simpleDescription": {
      "fr": "Scénario 2038 : des cliniques itinérantes offrent des diagnostics précis près des habitants tout en protégeant la confidentialité des dossiers.",
      "en": "2038 scenario: mobile clinics bring accurate diagnostics to remote towns while keeping medical records private.",
      "ar": "سيناريو 2038: تقرب العيادات المتنقلة التشخيص الدقيق من السكان مع حماية سرية الملفات الطبية.",
      "mey": "في 2038 المتوقع، العيادات يوصلو للقرى ويفحصو بسرعة."
    },
    "childDescription": {
      "fr": "Un laboratoire sur roues qui fonctionne au soleil vient vérifier que tout le monde reste en bonne santé.",
      "en": "A solar-powered lab on wheels visits neighborhoods to help keep everyone healthy.",
      "ar": "مختبر متنقل يعمل بالشمس يزور الأحياء والقرى للاطمئنان على صحة الجميع.",
      "mey": "مختبر متنقل بالشمس يزور الناس باش يبقاو بصحة زينة."
    },
    "advancedNotes": {
      "fr": "Séquenceurs portables basse consommation couplés à une aide au diagnostic locale sans dépendance cloud.",
      "en": "Low-power portable sequencers paired with offline-capable clinical decision aids.",
      "ar": "أجهزة تسلسل محمولة منخفضة الاستهلاك مع دعم تشخيصي محلي.",
      "mey": "أجهزة فحص خفيفة تخدم بلا إنترنت."
    },
    "socialImpact": {
      "fr": "Réduction des inégalités d’accès à la médecine de précision.",
      "en": "Reduces global disparities in preventive and precision healthcare.",
      "ar": "تقليص الفجوة الصحية في الطب الوقائي والدقيق.",
      "mey": "يخلي الدواء والفحص يوصلو لكل مواطن."
    },
    "keywords": {
      "fr": [
        "scénario 2038",
        "médecine",
        "clinique mobile",
        "prévention",
        "2038"
      ],
      "en": [
        "2038 scenario",
        "medicine",
        "mobile clinic",
        "genomics",
        "2038"
      ],
      "ar": [
        "سيناريو 2038",
        "طب",
        "عيادة متنقلة",
        "وقاية",
        "2038"
      ],
      "mey": [
        "طب",
        "عيادة",
        "صحة",
        "مستقبل",
        "2038"
      ]
    },
    "sources": [
      {
        "id": "ach-2038-personalized-med-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2038,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2012-crispr",
      "ach-2020-mrna",
      "ach-2021-malaria"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2038) — Projection médicale imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2038) — Imagined medical projection for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2038) — تصور طبي استشرافي ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2038) — توقع طبي للمستقبل."
    }
  },
  {
    "id": "ach-2040-clean-microgrids",
    "year": 2040,
    "category": "energy",
    "status": "future-scenario",
    "route": "/exhibition/energy/ach-2040-clean-microgrids",
    "title": {
      "fr": "Micro-réseaux renouvelables coopératifs pilotés par IA frugale",
      "en": "Cooperative Renewable Microgrids Managed by Frugal Edge AI",
      "ar": "الشبكات المصغرة المتجددة المدارة بذكاء طرفي مقتصد",
      "mey": "شبكات كهرباء محلية بالشمس والريح تسيّر راسها بذكاء خفيف"
    },
    "description": {
      "fr": "Dans ce scénario de 2040, quartiers et villages partagent solaire, éolien et stockage sans métaux rares grâce à des contrôleurs locaux ultra-sobres qui équilibrent production et consommation en temps réel, même isolés du réseau national.",
      "en": "In this 2040 scenario, neighborhoods balance solar, wind, and sodium-ion storage using ultra-low-power local controllers that maintain grid stability even when islanded.",
      "ar": "في هذا السيناريو لعام 2040، تتوازن الشبكات المحلية بين الطاقة الشمسية والرياح والبطاريات المستدامة عبر متحكمات طرفية مقتصدة تعمل حتى عند الانعزال.",
      "mey": "في هاد التصور لعام 2040، الأحياء والقرى يوزعو ضو الشمس والريح بيناتهم ببطاريات مستدامة."
    },
    "simpleDescription": {
      "fr": "Scénario 2040 : chaque quartier gère sa propre électricité propre et la partage équitablement avec un petit ordinateur local.",
      "en": "2040 scenario: neighborhoods generate and share clean power locally using a tiny low-energy controller.",
      "ar": "سيناريو 2040: تنتج الأحياء كهرباءها النظيفة وتتقاسمها محلياً عبر متحكم صغير موفر للطاقة.",
      "mey": "في 2040 المتوقع، كل حي يقدر يسير ضو الشمس والريح محلياً."
    },
    "childDescription": {
      "fr": "Les maisons s’entraident comme de bons voisins en partageant l’électricité du soleil et du vent.",
      "en": "Homes share sunlight and wind electricity like helpful neighbors.",
      "ar": "تتعاون المنازل كالجيران وتتقاسم كهرباء الشمس والرياح.",
      "mey": "الديار يتعاونو ويتقاسمو ضو الشمس والريح."
    },
    "advancedNotes": {
      "fr": "Stockage sodium-ion et algorithmes d’optimisation embarqués < 5 W.",
      "en": "Sodium-ion stationary banks paired with sub-5W embedded dispatch logic.",
      "ar": "بطاريات الصوديوم أيون وخوارزميات توزيع بقدرة أقل من 5 واط.",
      "mey": "بطاريات جديدة بلا معادن نادرة."
    },
    "socialImpact": {
      "fr": "Autonomie énergétique locale et zéro coupure critique pour hôpitaux et écoles.",
      "en": "Local energy resilience ensuring uninterrupted power for clinics and schools.",
      "ar": "استقلالية طاقية محلية وضمان استمرار الكهرباء للمدارس والمراكز الصحية.",
      "mey": "الضو ما ينقطعش على المدارس والمستشفيات."
    },
    "keywords": {
      "fr": [
        "scénario 2040",
        "micro-réseau",
        "énergie",
        "solaire",
        "sodium-ion",
        "2040"
      ],
      "en": [
        "2040 scenario",
        "microgrid",
        "renewable energy",
        "frugal AI",
        "2040"
      ],
      "ar": [
        "سيناريو 2040",
        "شبكة مصغرة",
        "طاقة متجددة",
        "2040"
      ],
      "mey": [
        "ضو",
        "طاقة",
        "شمس",
        "ريح",
        "2040"
      ]
    },
    "sources": [
      {
        "id": "ach-2040-clean-microgrids-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2040,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2009-solar-pv",
      "ach-2022-fusion",
      "ach-2030-sahel-green-water"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2040) — Projection énergétique imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2040) — Imagined energy projection for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2040) — تصور استشرافي للطاقة ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2040) — توقع للطاقة النظيفة."
    }
  },
  {
    "id": "ach-2043-repairable-tech",
    "year": 2043,
    "category": "technology",
    "status": "future-scenario",
    "route": "/exhibition/technology/ach-2043-repairable-tech",
    "title": {
      "fr": "Informatique modulaire réparable et sobriété matérielle",
      "en": "Modular Repairable Hardware & Circular Computing",
      "ar": "الحوسبة المعيارية القابلة للإصلاح والاقتصاد المادي",
      "mey": "أجهزة إلكترونية تتصلح بساهلة وتعيش سنين طويلة"
    },
    "description": {
      "fr": "Dans ce scénario de 2043, ordinateurs, téléphones et bornes éducatives sont construits à partir de modules standardisés réparables en cinq minutes et maintenus par des logiciels frugaux pendant plus de quinze ans.",
      "en": "In this 2043 scenario, computers and learning terminals use standardized repairable modules and lightweight software engineered to stay fast for 15+ years.",
      "ar": "في سيناريو 2043 تُبنى الحواسيب والأجهزة التعليمية من وحدات قياسية قابلة للإصلاح وتعمل ببرامج خفيفة تدوم أكثر من 15 عاماً.",
      "mey": "في هاد التصور لعام 2043، التلفونات والحواسيب يتصلحو في دقايق ويعيشو أكثر من 15 عام."
    },
    "simpleDescription": {
      "fr": "Scénario 2043 : au lieu de jeter un appareil, on remplace une petite pièce standardisée et le logiciel reste léger pendant 15 ans.",
      "en": "2043 scenario: instead of throwing devices away, people swap a standard module and keep software lightweight for 15 years.",
      "ar": "سيناريو 2043: بدلاً من رمي الأجهزة، تُبدّل قطعة قياسية وتبقى البرامج خفيفة لـ15 عاماً.",
      "mey": "بدل ما ترمي الجهاز تبدل قطعة صغيرة ويكمل يخدم."
    },
    "childDescription": {
      "fr": "Comme des briques de jeu, les pièces d’ordinateur s’emboîtent et se réparent facilement pour protéger la planète.",
      "en": "Like building blocks, computer parts snap together and repair easily to protect Earth.",
      "ar": "مثل مكعبات اللعب، تتفكك قطع الحاسوب وتُصلح بسهولة لحماية الأرض.",
      "mey": "بحال اللعب، القطع يتركبو ويتصلحو بساهلة."
    },
    "advancedNotes": {
      "fr": "Éco-conception matérielle couplée au principe logiciel de compatibilité basse empreinte.",
      "en": "Circular hardware design paired with long-term low-footprint software support.",
      "ar": "تصميم عتادي دائري مقترن بدعم برمجي منخفض البصمة.",
      "mey": "تصميم يقلل النفايات الإلكترونية."
    },
    "socialImpact": {
      "fr": "Réduction massive des déchets électroniques et baisse du coût d’équipement.",
      "en": "Dramatic reduction in e-waste and lower device ownership costs.",
      "ar": "تقليص هائل للنفايات الإلكترونية وخفض كلفة التجهيز.",
      "mey": "ينقص الزبل الإلكتروني ويوفر الفلوس."
    },
    "keywords": {
      "fr": [
        "scénario 2043",
        "réparable",
        "sobriété",
        "modulaire",
        "technologie",
        "2043"
      ],
      "en": [
        "2043 scenario",
        "repairable",
        "modular hardware",
        "frugal computing",
        "2043"
      ],
      "ar": [
        "سيناريو 2043",
        "قابل للإصلاح",
        "حوسبة مقتصدة",
        "2043"
      ],
      "mey": [
        "إصلاح",
        "حاسوب",
        "توفير",
        "مستقبل",
        "2043"
      ]
    },
    "sources": [
      {
        "id": "ach-2043-repairable-tech-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2043,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2024-webassembly",
      "ach-2025-frugal-ai"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2043) — Projection d’ingénierie circulaire imaginée pour 2006–2046.",
      "en": "Museum Future Scenario (2043) — Imagined circular engineering projection for 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2043) — تصور هندسي دائري ضمن معرض 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2043) — توقع للأجهزة اللي تتصلح وتدوم."
    }
  },
  {
    "id": "ach-2046-knowledge-commons",
    "year": 2046,
    "category": "society",
    "status": "future-scenario",
    "route": "/exhibition/society/ach-2046-knowledge-commons",
    "title": {
      "fr": "Le Savoir sans frontières : bibliothèques civiques universelles 2046",
      "en": "Knowledge Without Boundaries: Universal Civic Archives 2046",
      "ar": "المعرفة بلا حدود: الأرشيفات المدنية العالمية 2046",
      "mey": "المعرفة بلا حدود: أرشيف الإنسانية المفتوح للجميع في 2046"
    },
    "description": {
      "fr": "À l'horizon 2046 imaginé par ce musée, l'intelligence artificielle n'est ni un luxe ni une boîte noire réservée à quelques centres de données : c'est un bien commun frugal, multilingue, accessible et vérifiable qui accompagne chaque citoyen, hors-ligne comme en ligne.",
      "en": "At the 2046 horizon envisioned by this museum, AI is neither a luxury nor an opaque datacenter monopoly: it is a frugal, multilingual, accessible, source-verifiable civic commons serving every person offline or online.",
      "ar": "في أفق 2046 المتصور في هذا المتحف، لا يعود الذكاء الاصطناعي ترفاً أو حكراً على مراكز البيانات العملاقة، بل منفعة مدنية مقتصدة ومتعددة اللغات وموثقة المصادر متاحة للجميع.",
      "mey": "في تصور 2046 في هاد المتحف، الذكاء يولي خدمة عامة خفيفة وبكل اللغات، متاحة لكل إنسان في كل مكان."
    },
    "simpleDescription": {
      "fr": "Scénario 2046 : une intelligence utile, économe, transparente et multilingue rend la connaissance humaine accessible à tous, partout.",
      "en": "2046 scenario: helpful, frugal, transparent, multilingual intelligence makes human knowledge accessible to everyone, everywhere.",
      "ar": "سيناريو 2046: يجعل الذكاء المفيد والمقتصد والشفاف ومتعدد اللغات معرفة البشرية متاحة للجميع في كل مكان.",
      "mey": "في 2046 المتوقع، الذكاء المقتصد يوصل العلم لكل الناس في كل مكان."
    },
    "childDescription": {
      "fr": "En 2046, tous les enfants du monde peuvent explorer les grandes découvertes dans leur langue, même sans grand ordinateur ni Wi-Fi.",
      "en": "In 2046, children everywhere can explore humanity’s discoveries in their own language, even without an expensive computer or Wi-Fi.",
      "ar": "في 2046 يستطيع كل طفل استكشاف إنجازات البشرية بلغته حتى دون حاسوب غالٍ أو إنترنت.",
      "mey": "في 2046 كل طفل يقدر يتعلم ويكتشف بلغتو بلا تعقيد."
    },
    "advancedNotes": {
      "fr": "Synthèse philosophique et technique de MUSE AI : « L’intelligence ne doit pas être un privilège réservé à ceux qui disposent d’appareils puissants et d’un accès permanent à Internet. »",
      "en": "Philosophical and engineering horizon of MUSE AI: “Intelligence should not be a privilege reserved for those with powerful devices and permanent Internet access.”",
      "ar": "الأفق الفلسفي والتقني لمشروع MUSE AI: الذكاء لا ينبغي أن يكون امتيازاً محصوراً بأقوى الأجهزة والاتصال الدائم.",
      "mey": "الرسالة الأساسية لـ MUSE AI: الذكاء والمعرفة حق للجميع في كل بلاصة."
    },
    "socialImpact": {
      "fr": "Savoir scientifique universel, inclusion linguistique et souveraineté citoyenne.",
      "en": "Universal scientific literacy, linguistic inclusion, and citizen autonomy.",
      "ar": "معرفة علمية شاملة واندماج لغوي واستقلالية معرفية.",
      "mey": "المعرفة للجميع بلا حواجز."
    },
    "keywords": {
      "fr": [
        "scénario 2046",
        "MUSE AI",
        "savoir sans frontières",
        "humanité",
        "futur",
        "2046"
      ],
      "en": [
        "2046 scenario",
        "MUSE AI",
        "knowledge without boundaries",
        "humanity",
        "2046"
      ],
      "ar": [
        "سيناريو 2046",
        "المعرفة بلا حدود",
        "إنسانية",
        "مستقبل",
        "2046"
      ],
      "mey": [
        "2046",
        "مستقبل",
        "معرفة",
        "بلا حدود"
      ]
    },
    "sources": [
      {
        "id": "ach-2046-knowledge-commons-src-1",
        "label": "Scénario imaginé — contenu de démonstration MUSE AI",
        "organization": "Jeu de données de démonstration (non institutionnel)",
        "year": 2046,
        "type": "museum-scenario"
      }
    ],
    "relatedIds": [
      "ach-2025-frugal-ai",
      "ach-2026-open-science",
      "ach-2028-offline-schools"
    ],
    "scenarioNotice": {
      "fr": "Scénario prospectif muséal (2046) — Horizon final imaginé pour le Musée des Réussites de l’Humanité 2006–2046.",
      "en": "Museum Future Scenario (2046) — Final horizon imagined for the Museum of Human Achievements 2006–2046.",
      "ar": "سيناريو مستقبلي متحفي (2046) — الأفق الختامي المتصور لمتحف إنجازات البشرية 2006–2046.",
      "mey": "تصور مستقبلي للمتحف (2046) — الأفق النهائي لمعرض 2006–2046."
    }
  }
];

export const SAMPLE_EXHIBITIONS: MuseumExhibition[] = [
  {
    "id": "medicine",
    "title": {},
    "route": "/exhibition/medicine"
  },
  {
    "id": "human-rights",
    "title": {},
    "route": "/exhibition/human-rights"
  },
  {
    "id": "science",
    "title": {},
    "route": "/exhibition/science"
  },
  {
    "id": "energy",
    "title": {},
    "route": "/exhibition/energy"
  },
  {
    "id": "environment",
    "title": {},
    "route": "/exhibition/environment"
  },
  {
    "id": "education",
    "title": {},
    "route": "/exhibition/education"
  },
  {
    "id": "technology",
    "title": {},
    "route": "/exhibition/technology"
  },
  {
    "id": "space",
    "title": {},
    "route": "/exhibition/space"
  },
  {
    "id": "cooperation",
    "title": {},
    "route": "/exhibition/cooperation"
  },
  {
    "id": "transportation",
    "title": {},
    "route": "/exhibition/transportation"
  },
  {
    "id": "ai",
    "title": {},
    "route": "/exhibition/ai"
  },
  {
    "id": "culture",
    "title": {},
    "route": "/exhibition/culture"
  },
  {
    "id": "society",
    "title": {},
    "route": "/exhibition/society"
  }
];
