import type {
  WarmUpGraphic,
  WarmUpQuestionType,
} from "../../lib/utils/warm-up-progression";

const WARM_UP_DEFAULT_FALLBACK_GRAPHIC = "/assets/warm-up/fallback.svg";
export const WARM_UP_OPTION_FALLBACK_IMAGE = "/assets/warm-up/options/fallback.svg";

export interface WarmUpOptionImage {
  src: string;
  fallbackSrc: string;
  alt: string;
}

export interface WarmUpOption {
  id: string;
  label: string;
  icon: string;
  image?: WarmUpOptionImage;
}

export interface WarmUpQuestion {
  id: number;
  stepNumber: number;
  tag: string;
  tagBg?: string;
  tagColor?: string;
  question: string;
  subtitle: string;
  helperText: string;
  layout: "grid-2" | "grid-3" | "grid-4";
  questionType: WarmUpQuestionType;
  required?: boolean;
  showQuestionGraphic?: boolean;
  graphic: WarmUpGraphic;
  options: WarmUpOption[];
}

export const WARM_UP_QUESTIONS: WarmUpQuestion[] = [
  {
    id: 1,
    stepNumber: 1,
    tag: "THINGS YOU ENJOY",
    question: "Which of these do you like best?",
    subtitle: "Tap the picture that feels most like you.",
    helperText: "This is about what you like, not what you're good at.",
    layout: "grid-2",
    questionType: "single-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q1-creative-play.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Child enjoying colorful drawing and creative play at a warm wooden table",
      caption: "Pick the activity that feels most fun to you",
    },
    options: [
      {
        id: "drawing",
        label: "Drawing",
        icon: "✏️",
        image: {
          src: "/assets/warm-up/options/opt-drawing.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Smiling child drawing a rainbow with colorful crayons on paper",
        },
      },
      {
        id: "puzzles",
        label: "Puzzles",
        icon: "🧩",
        image: {
          src: "/assets/warm-up/options/opt-puzzles.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Colorful jigsaw puzzle pieces fitting together with a smiling star",
        },
      },
      {
        id: "sports",
        label: "Running & sports games",
        icon: "🏃",
        image: {
          src: "/assets/warm-up/options/opt-sports.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Children running and playing ball games outdoors in a green park",
        },
      },
      {
        id: "stories",
        label: "Stories",
        icon: "📖",
        image: {
          src: "/assets/warm-up/options/opt-stories.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Happy child sitting outdoors reading an open storybook",
        },
      },
      {
        id: "blocks",
        label: "Building with blocks",
        icon: "🧱",
        image: {
          src: "/assets/warm-up/options/opt-blocks.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Cheerful child building a tall castle with colorful wooden blocks",
        },
      },
      {
        id: "music",
        label: "Music",
        icon: "🎵",
        image: {
          src: "/assets/warm-up/options/opt-music.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Smiling child playing a rainbow xylophone beside a guitar and music notes",
        },
      },
    ],
  },
  {
    id: 2,
    stepNumber: 2,
    tag: "FINDING YOUR WAY",
    question: "What helps when a game feels tricky?",
    subtitle: "Tap the picture that sounds most like you.",
    helperText: "There are lots of ways to tackle a challenge. Yours is welcome.",
    layout: "grid-2",
    questionType: "single-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q2-puzzle-play.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Child exploring star tiles, storybook, and playful toys on a cozy mat",
      caption: "Every explorer handles tricky spots differently",
    },
    options: [
      {
        id: "retry",
        label: "Give it another go",
        icon: "🔄",
        image: {
          src: "/assets/warm-up/options/opt-retry.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Child smiling while stacking blocks again with a try-again arrow",
        },
      },
      {
        id: "help",
        label: "Ask for a little help",
        icon: "🤝",
        image: {
          src: "/assets/warm-up/options/opt-help.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Kind adult gently helping a child place a puzzle piece together",
        },
      },
      {
        id: "rest",
        label: "Rest for a moment",
        icon: "🛋️",
        image: {
          src: "/assets/warm-up/options/opt-rest.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Child sitting calmly on a cozy cushion taking a peaceful rest",
        },
      },
      {
        id: "different",
        label: "Try a different way",
        icon: "🔀",
        image: {
          src: "/assets/warm-up/options/opt-different.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Curious child choosing a colorful second path with a bright idea",
        },
      },
    ],
  },
  {
    id: 3,
    stepNumber: 3,
    tag: "PICTURES & WORDS",
    question: "How do you like to explore a story?",
    subtitle: "Tap the picture that sounds most like you.",
    helperText: "Pictures, words, or both—choose what you enjoy.",
    layout: "grid-3",
    questionType: "single-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q3-story-reading.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Young child pointing happily at bright pictures in an open storybook",
      caption: "Stories come alive through pictures, words, or both",
    },
    options: [
      {
        id: "pictures",
        label: "Explore the pictures",
        icon: "🖼️",
        image: {
          src: "/assets/warm-up/options/opt-pictures.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Open picture book showing colorful illustrations of a friendly lion and rainbow tree",
        },
      },
      {
        id: "words",
        label: "Read the words",
        icon: "📖",
        image: {
          src: "/assets/warm-up/options/opt-words.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Open storybook displaying friendly printed letters and story lines",
        },
      },
      {
        id: "both",
        label: "Enjoy both together",
        icon: "📑",
        image: {
          src: "/assets/warm-up/options/opt-both.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Adult and child looking at both pictures and words in an open storybook",
        },
      },
    ],
  },
  {
    id: 4,
    stepNumber: 4,
    tag: "YOUR SCHOOL DAY",
    question: "Which part of your school day do you love?",
    subtitle: "Tap the picture that sounds most like you.",
    helperText: "Think about what makes you smile most at school.",
    layout: "grid-2",
    questionType: "single-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q4-school-learning.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Students engaged in drawing, thinking, and classroom discovery together",
      caption: "Think about your favorite moments at school",
    },
    options: [
      {
        id: "numbers",
        label: "Numbers and puzzles",
        icon: "🧮",
        image: {
          src: "/assets/warm-up/options/opt-numbers.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Colorful wooden counting abacus with rainbow beads",
        },
      },
      {
        id: "reading",
        label: "Reading and stories",
        icon: "📚",
        image: {
          src: "/assets/warm-up/options/opt-reading.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Young child exploring bright pages inside an open storybook",
        },
      },
      {
        id: "nature",
        label: "Nature and discovery",
        icon: "🌱",
        image: {
          src: "/assets/warm-up/options/opt-nature.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Smiling child looking at a leaf and butterfly through a magnifying glass outdoors",
        },
      },
      {
        id: "drawing-school",
        label: "Drawing and making",
        icon: "🎨",
        image: {
          src: "/assets/warm-up/options/opt-drawing-school.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Children drawing and crafting together at classroom tables",
        },
      },
      {
        id: "movement",
        label: "Movement and games",
        icon: "⚽",
        image: {
          src: "/assets/warm-up/options/opt-movement.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Children laughing and playing active movement games outdoors",
        },
      },
    ],
  },
  {
    id: 5,
    stepNumber: 5,
    tag: "PLAYING ON A SCREEN",
    question: "How do you feel about games on a screen?",
    subtitle: "Tap the picture that sounds most like you.",
    helperText: "New to tablets or computers? You can learn at your own pace.",
    layout: "grid-3",
    questionType: "single-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q5-tablet-learning.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Child using a tablet with colorful interactive learning robots nearby",
      caption: "Whether you love screen games or outdoor play, you are in the right place",
    },
    options: [
      {
        id: "really-enjoy",
        label: "I really enjoy them",
        icon: "💻",
        image: {
          src: "/assets/warm-up/options/opt-screen-love.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Child happily playing an interactive tablet game with playful robots",
        },
      },
      {
        id: "enjoy-little",
        label: "I enjoy them a little",
        icon: "📱",
        image: {
          src: "/assets/warm-up/options/opt-screen-little.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Child calmly using a tablet on a wooden stand at a desk",
        },
      },
      {
        id: "prefer-other",
        label: "I prefer other play",
        icon: "🪁",
        image: {
          src: "/assets/warm-up/options/opt-other-play.webp",
          fallbackSrc: WARM_UP_OPTION_FALLBACK_IMAGE,
          alt: "Colorful wooden trains, building blocks, Rubik's cube, and hands-on toys",
        },
      },
    ],
  },
  {
    id: 6,
    stepNumber: 6,
    tag: "HOW YOU FEEL",
    question: "How are you feeling right now?",
    subtitle: "Tap the face that feels most like you.",
    helperText: "Every feeling is okay. You can pause before the games begin.",
    layout: "grid-4",
    questionType: "image-choice",
    required: true,
    showQuestionGraphic: false,
    graphic: {
      src: "/assets/warm-up/q6-feelings-check.webp",
      fallbackSrc: WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
      alt: "Children smiling and playing outdoors with cheerful energy",
      caption: "Check in with how you feel right now before the games begin",
    },
    options: [
      { id: "happy", label: "Happy", icon: "happy" },
      { id: "okay", label: "Okay", icon: "okay" },
      { id: "sleepy", label: "Sleepy", icon: "sleepy" },
      { id: "worried", label: "Worried", icon: "worried" },
    ],
  },
];
