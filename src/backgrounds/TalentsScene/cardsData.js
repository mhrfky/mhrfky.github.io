// cardsData.js

// Card suit mapping
const SUITS = {
  SPADES: '♠',     // Black
  HEARTS: '♥',     // Red
  DIAMONDS: '♦',   // Red
  CLUBS: '♣'       // Black
};

// Group cards by suit
const frontendCards = [
  { suit: SUITS.SPADES, value: 'A', skill: 'Frontend' },
  { suit: SUITS.SPADES, value: 'K', skill: 'React' },
  { suit: SUITS.SPADES, value: 'Q', skill: 'JavaScript' },
  { suit: SUITS.SPADES, value: 'J', skill: 'TypeScript' },
  { suit: SUITS.SPADES, value: '10', skill: 'HTML' },
  { suit: SUITS.SPADES, value: '9', skill: 'CSS' },
  { suit: SUITS.SPADES, value: '8', skill: 'Tailwind CSS' },
  { suit: SUITS.SPADES, value: '7', skill: 'Vite' },
  { suit: SUITS.SPADES, value: '6', skill: 'ThreeJS' },
  { suit: SUITS.SPADES, value: '5', skill: 'BabylonJS' },
  { suit: SUITS.SPADES, value: '4', skill: 'Framer Motion' },
  { suit: SUITS.SPADES, value: '3', skill: 'Unity2D' },
  { suit: SUITS.SPADES, value: '2', skill: 'Unity3D' }
];

const gameDevCards = [
  { suit: SUITS.SPADES, value: '13', skill: 'Unreal Engine' }, // Instead of Joker
  { suit: SUITS.SPADES, value: '14', skill: 'C#' },           // Instead of Joker
  { suit: SUITS.SPADES, value: '15', skill: 'ECS' },          // Instead of Extra
  { suit: SUITS.SPADES, value: '16', skill: 'DOTS' }          // Instead of Extra
];

const backendCards = [
  { suit: SUITS.HEARTS, value: 'A', skill: 'Backend' },
  { suit: SUITS.HEARTS, value: 'K', skill: 'Python' },
  { suit: SUITS.HEARTS, value: 'Q', skill: 'Java' },
  { suit: SUITS.HEARTS, value: 'J', skill: 'C++' },
  { suit: SUITS.HEARTS, value: '10', skill: 'NodeJS' },
  { suit: SUITS.HEARTS, value: '9', skill: 'Django' },
  { suit: SUITS.HEARTS, value: '8', skill: 'Flask' },
  { suit: SUITS.HEARTS, value: '7', skill: 'SQL' },
  { suit: SUITS.HEARTS, value: '6', skill: 'PostgreSQL' },
  { suit: SUITS.HEARTS, value: '5', skill: 'MySQL' },
  { suit: SUITS.HEARTS, value: '4', skill: 'SQLite' },
  { suit: SUITS.HEARTS, value: '3', skill: 'PLSQL' },
  { suit: SUITS.HEARTS, value: '2', skill: 'Assembly' }
];

const asyncProgrammingCards = [
  { suit: SUITS.HEARTS, value: '13', skill: 'Async Programming' }, // Instead of Extra
  { suit: SUITS.HEARTS, value: '14', skill: 'Asyncio' },         // Instead of Extra
  { suit: SUITS.HEARTS, value: '15', skill: 'OpenMP' }           // Instead of Extra
];

const mlCards = [
  { suit: SUITS.DIAMONDS, value: 'A', skill: 'Machine Learning' },
  { suit: SUITS.DIAMONDS, value: 'K', skill: 'AI' },
  { suit: SUITS.DIAMONDS, value: 'Q', skill: 'DL' },
  { suit: SUITS.DIAMONDS, value: 'J', skill: 'ML' },
  { suit: SUITS.DIAMONDS, value: '10', skill: 'TensorFlow' },
  { suit: SUITS.DIAMONDS, value: '9', skill: 'PyTorch' },
  { suit: SUITS.DIAMONDS, value: '8', skill: 'Transformers' },
  { suit: SUITS.DIAMONDS, value: '7', skill: 'CNNs' },
  { suit: SUITS.DIAMONDS, value: '6', skill: 'LSTMs' },
  { suit: SUITS.DIAMONDS, value: '5', skill: 'RL' },
  { suit: SUITS.DIAMONDS, value: '4', skill: 'Pandas' },
  { suit: SUITS.DIAMONDS, value: '3', skill: 'NumPy' },
  { suit: SUITS.DIAMONDS, value: '2', skill: 'Scikit-Learn' }
];

const dataVizCards = [
  { suit: SUITS.DIAMONDS, value: '13', skill: 'Seaborn' },    // Instead of Extra
  { suit: SUITS.DIAMONDS, value: '14', skill: 'OpenCV' }      // Instead of Extra
];

const devOpsCards = [
  { suit: SUITS.CLUBS, value: 'A', skill: 'DevOps' },
  { suit: SUITS.CLUBS, value: 'K', skill: 'Docker' },
  { suit: SUITS.CLUBS, value: 'Q', skill: 'AWS' },
  { suit: SUITS.CLUBS, value: 'J', skill: 'Linux' },
  { suit: SUITS.CLUBS, value: '10', skill: 'Bash' },
  { suit: SUITS.CLUBS, value: '9', skill: 'Grafana' },
  { suit: SUITS.CLUBS, value: '8', skill: 'Loki' },
  { suit: SUITS.CLUBS, value: '7', skill: 'Promtail' },
  { suit: SUITS.CLUBS, value: '6', skill: 'PowerShell' },
  { suit: SUITS.CLUBS, value: '5', skill: 'CMD' },
  { suit: SUITS.CLUBS, value: '4', skill: 'LogQL' },
  { suit: SUITS.CLUBS, value: '3', skill: 'Redis' },
  { suit: SUITS.CLUBS, value: '2', skill: 'Caching' }
];

// Combine all cards into one array
const techCards = [
  ...frontendCards,
  ...gameDevCards,
  ...backendCards,
  ...asyncProgrammingCards,
  ...mlCards,
  ...dataVizCards,
  ...devOpsCards
];

export { 
  SUITS, 
  techCards, 
  frontendCards, 
  gameDevCards, 
  backendCards, 
  asyncProgrammingCards, 
  mlCards, 
  dataVizCards, 
  devOpsCards 
};