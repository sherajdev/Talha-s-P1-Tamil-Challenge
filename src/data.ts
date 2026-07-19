import { Category, VocabularyItem, Badge, Sticker } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'family',
    nameTamil: 'குடும்பம்',
    nameEnglish: 'Family',
    icon: '👨‍👩‍👧‍👦',
    color: 'bg-rose-50 text-rose-700 hover:bg-rose-100/80 border-rose-200',
    accentColor: 'rose',
    bgGradient: 'from-rose-400 to-pink-500'
  },
  {
    id: 'colors',
    nameTamil: 'நிறங்கள்',
    nameEnglish: 'Colors',
    icon: '🎨',
    color: 'bg-amber-50 text-amber-700 hover:bg-amber-100/80 border-amber-200',
    accentColor: 'amber',
    bgGradient: 'from-amber-400 to-orange-500'
  },
  {
    id: 'animals',
    nameTamil: 'விலங்குகள்',
    nameEnglish: 'Animals',
    icon: '🦁',
    color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 border-emerald-200',
    accentColor: 'emerald',
    bgGradient: 'from-emerald-400 to-teal-500'
  },
  {
    id: 'fruits',
    nameTamil: 'பழங்கள்',
    nameEnglish: 'Fruits',
    icon: '🍎',
    color: 'bg-sky-50 text-sky-700 hover:bg-sky-100/80 border-sky-200',
    accentColor: 'sky',
    bgGradient: 'from-sky-400 to-blue-500'
  },
  {
    id: 'body',
    nameTamil: 'எனது உடல்',
    nameEnglish: 'My Body',
    icon: '👦',
    color: 'bg-purple-50 text-purple-700 hover:bg-purple-100/80 border-purple-200',
    accentColor: 'purple',
    bgGradient: 'from-purple-400 to-indigo-500'
  },
  {
    id: 'school',
    nameTamil: 'பள்ளி',
    nameEnglish: 'School',
    icon: '🏫',
    color: 'bg-cyan-50 text-cyan-700 hover:bg-cyan-100/80 border-cyan-200',
    accentColor: 'cyan',
    bgGradient: 'from-cyan-400 to-teal-500'
  }
];

export const VOCABULARY: VocabularyItem[] = [
  // FAMILY
  {
    id: 'f1',
    word: 'அம்மா',
    english: 'Mother',
    transliteration: 'Amma',
    categoryId: 'family',
    emoji: '👩',
    exampleTamil: 'அம்மா எனக்கு உணவு ஊட்டினார்.',
    exampleEnglish: 'Mother fed me food.'
  },
  {
    id: 'f2',
    word: 'அப்பா',
    english: 'Father',
    transliteration: 'Appa',
    categoryId: 'family',
    emoji: '👨',
    exampleTamil: 'அப்பா என்னைப் பள்ளிக்கு அழைத்துச் சென்றார்.',
    exampleEnglish: 'Father took me to school.'
  },
  {
    id: 'f3',
    word: 'அண்ணன்',
    english: 'Elder Brother',
    transliteration: 'Annan',
    categoryId: 'family',
    emoji: '👦',
    exampleTamil: 'அண்ணன் என்னோடு விளையாடினார்.',
    exampleEnglish: 'Elder brother played with me.'
  },
  {
    id: 'f4',
    word: 'அக்கா',
    english: 'Elder Sister',
    transliteration: 'Akka',
    categoryId: 'family',
    emoji: '👧',
    exampleTamil: 'அக்கா எனக்குப் பாடம் சொல்லித்தந்தார்.',
    exampleEnglish: 'Elder sister taught me lessons.'
  },
  {
    id: 'f5',
    word: 'தம்பி',
    english: 'Younger Brother',
    transliteration: 'Thambi',
    categoryId: 'family',
    emoji: '👶',
    exampleTamil: 'தம்பி பொம்மையுடன் விளையாடுகிறான்.',
    exampleEnglish: 'Younger brother is playing with a toy.'
  },
  {
    id: 'f6',
    word: 'தங்கை',
    english: 'Younger Sister',
    transliteration: 'Thangai',
    categoryId: 'family',
    emoji: '👶',
    exampleTamil: 'தங்கை அழகாகச் சிரிக்கிறாள்.',
    exampleEnglish: 'Younger sister smiles beautifully.'
  },
  {
    id: 'f7',
    word: 'தாத்தா',
    english: 'Grandfather',
    transliteration: 'Thaatha',
    categoryId: 'family',
    emoji: '👴',
    exampleTamil: 'தாத்தா எனக்குக் கதை சொல்கிறார்.',
    exampleEnglish: 'Grandfather tells me stories.'
  },
  {
    id: 'f8',
    word: 'பாட்டி',
    english: 'Grandmother',
    transliteration: 'Paatti',
    categoryId: 'family',
    emoji: '👵',
    exampleTamil: 'பாட்டி சுவையான பலகாரம் செய்கிறார்.',
    exampleEnglish: 'Grandmother makes delicious snacks.'
  },

  // COLORS
  {
    id: 'c1',
    word: 'சிவப்பு',
    english: 'Red',
    transliteration: 'Sivappu',
    categoryId: 'colors',
    emoji: '🔴',
    exampleTamil: 'ஆப்பிள் சிவப்பு நிறத்தில் இருக்கும்.',
    exampleEnglish: 'The apple is red in color.'
  },
  {
    id: 'c2',
    word: 'நீலம்',
    english: 'Blue',
    transliteration: 'Neelam',
    categoryId: 'colors',
    emoji: '🔵',
    exampleTamil: 'வானம் நீல நிறத்தில் அழகாக இருக்கிறது.',
    exampleEnglish: 'The sky looks beautiful in blue.'
  },
  {
    id: 'c3',
    word: 'பச்சை',
    english: 'Green',
    transliteration: 'Pachai',
    categoryId: 'colors',
    emoji: '🟢',
    exampleTamil: 'இலைகள் பச்சை நிறத்தில் உள்ளன.',
    exampleEnglish: 'The leaves are green in color.'
  },
  {
    id: 'c4',
    word: 'மஞ்சள்',
    english: 'Yellow',
    transliteration: 'Manjal',
    categoryId: 'colors',
    emoji: '🟡',
    exampleTamil: 'சூரியகாந்திப் பூ மஞ்சள் நிறம்.',
    exampleEnglish: 'The sunflower is yellow.'
  },
  {
    id: 'c5',
    word: 'வெள்ளை',
    english: 'White',
    transliteration: 'Vellai',
    categoryId: 'colors',
    emoji: '⚪',
    exampleTamil: 'பால் வெள்ளை நிறமாக இருக்கும்.',
    exampleEnglish: 'Milk is white in color.'
  },
  {
    id: 'c6',
    word: 'கருப்பு',
    english: 'Black',
    transliteration: 'Karuppu',
    categoryId: 'colors',
    emoji: '⚫',
    exampleTamil: 'எனது தலைமுடி கருப்பு நிறம்.',
    exampleEnglish: 'My hair is black.'
  },

  // ANIMALS
  {
    id: 'a1',
    word: 'சிங்கம்',
    english: 'Lion',
    transliteration: 'Singam',
    categoryId: 'animals',
    emoji: '🦁',
    exampleTamil: 'சிங்கம் காட்டின் ராஜா.',
    exampleEnglish: 'The lion is the king of the forest.'
  },
  {
    id: 'a2',
    word: 'புலி',
    english: 'Tiger',
    transliteration: 'Puli',
    categoryId: 'animals',
    emoji: '🐯',
    exampleTamil: 'புலிக்கு உடம்பில் வரிகள் உள்ளன.',
    exampleEnglish: 'The tiger has stripes on its body.'
  },
  {
    id: 'a3',
    word: 'யானை',
    english: 'Elephant',
    transliteration: 'Yaanai',
    categoryId: 'animals',
    emoji: '🐘',
    exampleTamil: 'யானை பெரிய விலங்கு ஆகும்.',
    exampleEnglish: 'The elephant is a big animal.'
  },
  {
    id: 'a4',
    word: 'குரங்கு',
    english: 'Monkey',
    transliteration: 'Kurangu',
    categoryId: 'animals',
    emoji: '🐒',
    exampleTamil: 'குரங்கு மரத்திற்கு மரம் தாவுகிறது.',
    exampleEnglish: 'The monkey jumps from tree to tree.'
  },
  {
    id: 'a5',
    word: 'நாய்',
    english: 'Dog',
    transliteration: 'Naai',
    categoryId: 'animals',
    emoji: '🐕',
    exampleTamil: 'நாய் நன்றியுள்ள விலங்கு.',
    exampleEnglish: 'The dog is a loyal animal.'
  },
  {
    id: 'a6',
    word: 'பூனை',
    english: 'Cat',
    transliteration: 'Poonai',
    categoryId: 'animals',
    emoji: '🐈',
    exampleTamil: 'பூனை பால் குடிக்க விரும்புகிறது.',
    exampleEnglish: 'The cat likes to drink milk.'
  },
  {
    id: 'a7',
    word: 'முயல்',
    english: 'Rabbit',
    transliteration: 'Muyal',
    categoryId: 'animals',
    emoji: '🐇',
    exampleTamil: 'முயல் வேகமாக ஓடும்.',
    exampleEnglish: 'The rabbit runs fast.'
  },

  // FRUITS
  {
    id: 'fr1',
    word: 'மாம்பழம்',
    english: 'Mango',
    transliteration: 'Maampazham',
    categoryId: 'fruits',
    emoji: '🥭',
    exampleTamil: 'மாம்பழம் மிகவும் இனிப்பானது.',
    exampleEnglish: 'Mango is very sweet.'
  },
  {
    id: 'fr2',
    word: 'வாழைப்பழம்',
    english: 'Banana',
    transliteration: 'Vaalaipazham',
    categoryId: 'fruits',
    emoji: '🍌',
    exampleTamil: 'நான் தினமும் வாழைப்பழம் சாப்பிடுவேன்.',
    exampleEnglish: 'I eat a banana every day.'
  },
  {
    id: 'fr3',
    word: 'ஆப்பிள்',
    english: 'Apple',
    transliteration: 'Aappil',
    categoryId: 'fruits',
    emoji: '🍎',
    exampleTamil: 'ஆப்பிள் உடலுக்கு நல்லது.',
    exampleEnglish: 'Apple is good for health.'
  },
  {
    id: 'fr4',
    word: 'பப்பாளி',
    english: 'பப்பாளி', // papaya text
    transliteration: 'Pappaali',
    categoryId: 'fruits',
    emoji: '🍈',
    exampleTamil: 'பப்பாளி பழம் ஆரஞ்சு நிறத்தில் இருக்கும்.',
    exampleEnglish: 'Papaya fruit is orange in color.'
  },
  {
    id: 'fr5',
    word: 'கொய்யா',
    english: 'Guava',
    transliteration: 'Koyyaa',
    categoryId: 'fruits',
    emoji: '🥝',
    exampleTamil: 'கொய்யாப்பழத்தில் வைட்டமின் சி உள்ளது.',
    exampleEnglish: 'Guava contains vitamin C.'
  },

  // BODY
  {
    id: 'b1',
    word: 'கண்',
    english: 'Eye',
    transliteration: 'Kan',
    categoryId: 'body',
    emoji: '👁️',
    exampleTamil: 'கண்ணால் உலகைப் பார்க்கிறோம்.',
    exampleEnglish: 'We see the world with our eyes.'
  },
  {
    id: 'b2',
    word: 'காது',
    english: 'Ear',
    transliteration: 'Kaathu',
    categoryId: 'body',
    emoji: '👂',
    exampleTamil: 'காதால் ஓசைகளைக் கேட்கிறோம்.',
    exampleEnglish: 'We hear sounds with our ears.'
  },
  {
    id: 'b3',
    word: 'மூக்கு',
    english: 'Nose',
    transliteration: 'Mookku',
    categoryId: 'body',
    emoji: '👃',
    exampleTamil: 'மூக்கால் வாசம் உணர்கிறோம்.',
    exampleEnglish: 'We smell with our nose.'
  },
  {
    id: 'b4',
    word: 'வாய்',
    english: 'Mouth',
    transliteration: 'Vaai',
    categoryId: 'body',
    emoji: '👄',
    exampleTamil: 'வாயால் உணவு உண்கிறோம், பேசுகிறோம்.',
    exampleEnglish: 'We eat and speak with our mouth.'
  },
  {
    id: 'b5',
    word: 'கை',
    english: 'Hand',
    transliteration: 'Kai',
    categoryId: 'body',
    emoji: '✋',
    exampleTamil: 'கையினால் எழுதுகிறோம்.',
    exampleEnglish: 'We write with our hand.'
  },
  {
    id: 'b6',
    word: 'கால்',
    english: 'Foot',
    transliteration: 'Kaal',
    categoryId: 'body',
    emoji: '🦶',
    exampleTamil: 'கால்களால் நாம் நடக்கிறோம்.',
    exampleEnglish: 'We walk with our feet.'
  },
  {
    id: 'b7',
    word: 'தலை',
    english: 'Head',
    transliteration: 'Thalai',
    categoryId: 'body',
    emoji: '🧑',
    exampleTamil: 'தலையில் முடி வளர்கிறது.',
    exampleEnglish: 'Hair grows on the head.'
  },

  // SCHOOL
  {
    id: 's1',
    word: 'புத்தகம்',
    english: 'Book',
    transliteration: 'Puthagam',
    categoryId: 'school',
    emoji: '📖',
    exampleTamil: 'புத்தகம் நமக்கு அறிவு தரும்.',
    exampleEnglish: 'Books give us knowledge.'
  },
  {
    id: 's2',
    word: 'பேனா',
    english: 'Pen',
    transliteration: 'Paenaa',
    categoryId: 'school',
    emoji: '🖊️',
    exampleTamil: 'ஆசிரியர் பேனாவால் திருத்துகிறார்.',
    exampleEnglish: 'The teacher corrects with a pen.'
  },
  {
    id: 's3',
    word: 'பென்சில்',
    english: 'Pencil',
    transliteration: 'Pensil',
    categoryId: 'school',
    emoji: '✏️',
    exampleTamil: 'நான் பென்சிலால் வரைகிறேன்.',
    exampleEnglish: 'I draw with a pencil.'
  },
  {
    id: 's4',
    word: 'மேசை',
    english: 'Table',
    transliteration: 'Maesai',
    categoryId: 'school',
    emoji: '🟫',
    exampleTamil: 'மேசை மீது புத்தகம் உள்ளது.',
    exampleEnglish: 'The book is on the table.'
  },
  {
    id: 's5',
    word: 'நாற்காலி',
    english: 'Chair',
    transliteration: 'Naarkaali',
    categoryId: 'school',
    emoji: '🪑',
    exampleTamil: 'நாற்காலியில் அமர்ந்து படிக்கிறேன்.',
    exampleEnglish: 'I sit on the chair to study.'
  },
  {
    id: 's6',
    word: 'பள்ளி',
    english: 'School',
    transliteration: 'Palli',
    categoryId: 'school',
    emoji: '🏫',
    exampleTamil: 'நான் தினந்தோறும் பள்ளிக்குச் செல்வேன்.',
    exampleEnglish: 'I go to school every day.'
  },
  {
    id: 's7',
    word: 'ஆசிரியர்',
    english: 'Teacher',
    transliteration: 'Aasiriyar',
    categoryId: 'school',
    emoji: '👩‍🏫',
    exampleTamil: 'ஆசிரியர் பாடம் சொல்லித்தருகிறார்.',
    exampleEnglish: 'The teacher is teaching a lesson.'
  }
];

export const BADGES: Badge[] = [
  {
    id: 'first_steps',
    title: 'Tamil Explorer 🌟',
    description: 'Earn 50 XP to start your Tamil journey!',
    icon: '🚀',
    unlockedAtXp: 50
  },
  {
    id: 'steady_learner',
    title: 'Word Wizard 🧙‍♂️',
    description: 'Reach 150 XP by learning vocabulary!',
    icon: '🔮',
    unlockedAtXp: 150
  },
  {
    id: 'expert_quizzer',
    title: 'Super Solver 🏆',
    description: 'Reach 300 XP and master quizzes!',
    icon: '👑',
    unlockedAtXp: 300
  },
  {
    id: 'tamil_scholar',
    title: 'P1 Scholar 🎓',
    description: 'Reach 500 XP and unlock high honors!',
    icon: '📜',
    unlockedAtXp: 500
  },
  {
    id: 'legendary_champion',
    title: 'Tamil Champion 🦁',
    description: 'Reach 800 XP and rule the playground!',
    icon: '🏆',
    unlockedAtXp: 800
  }
];

export const STICKERS: Sticker[] = [
  { id: 'st1', emoji: '🎈', name: 'Balloon', requiredXp: 10 },
  { id: 'st2', emoji: '⭐', name: 'Star', requiredXp: 30 },
  { id: 'st3', emoji: '🍦', name: 'Ice Cream', requiredXp: 60 },
  { id: 'st4', emoji: '🦄', name: 'Unicorn', requiredXp: 100 },
  { id: 'st5', emoji: '🚀', name: 'Spaceship', requiredXp: 160 },
  { id: 'st6', emoji: '🦖', name: 'Dinosaur', requiredXp: 220 },
  { id: 'st7', emoji: '🐼', name: 'Panda', requiredXp: 300 },
  { id: 'st8', emoji: '🦁', name: 'Lion Cub', requiredXp: 400 },
  { id: 'st9', emoji: '🛸', name: 'UFO', requiredXp: 500 },
  { id: 'st10', emoji: '👑', name: 'Golden Crown', requiredXp: 600 }
];
