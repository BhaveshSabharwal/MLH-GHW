const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const streakEl = document.getElementById("streak");
const progressFillEl = document.getElementById("progressFill");
const questionCountEl = document.getElementById("questionCount");
const categoryEl = document.getElementById("category");
const questionTextEl = document.getElementById("questionText");
const answerGridEl = document.getElementById("answerGrid");
const feedbackEl = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");
const overlayStartButton = document.getElementById("overlayStartButton");
const playAgainButton = document.getElementById("playAgainButton");
const startOverlay = document.getElementById("startOverlay");
const resultOverlay = document.getElementById("resultOverlay");
const resultTitleEl = document.getElementById("resultTitle");
const resultSummaryEl = document.getElementById("resultSummary");
const finalScoreEl = document.getElementById("finalScore");
const finalAccuracyEl = document.getElementById("finalAccuracy");
const finalStreakEl = document.getElementById("finalStreak");
const difficultyPillEl = document.getElementById("difficultyPill");

const GAME_LENGTH = 60;
const QUESTIONS_PER_ROUND = 10;
const QUESTION_API = `/api/questions?amount=${QUESTIONS_PER_ROUND}`;

const fallbackQuestions = [
  {
    category: "Fallback universe",
    question: "Which planet is known as the Red Planet?",
    correct_answer: "Mars",
    incorrect_answers: ["Venus", "Jupiter", "Mercury"],
  },
  {
    category: "Fallback universe",
    question: "What does API stand for?",
    correct_answer: "Application Programming Interface",
    incorrect_answers: [
      "Advanced Program Input",
      "App Process Instance",
      "Automated Python Integration",
    ],
  },
  {
    category: "Fallback universe",
    question: "What is the powerhouse of the cell?",
    correct_answer: "Mitochondria",
    incorrect_answers: ["Nucleus", "Ribosome", "Golgi apparatus"],
  },
  {
    category: "Fallback universe",
    question: "Which language runs in the browser?",
    correct_answer: "JavaScript",
    incorrect_answers: ["Python", "Rust", "Go"],
  },
  {
    category: "Fallback universe",
    question: "How many days are in a leap year?",
    correct_answer: "366",
    incorrect_answers: ["365", "364", "367"],
  },
  {
    category: "Fallback universe",
    question: "What is the largest ocean on Earth?",
    correct_answer: "Pacific Ocean",
    incorrect_answers: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean"],
  },
  {
    category: "Fallback universe",
    question: "Which element has the chemical symbol O?",
    correct_answer: "Oxygen",
    incorrect_answers: ["Gold", "Osmium", "Iron"],
  },
  {
    category: "Fallback universe",
    question: "What year did the first iPhone launch?",
    correct_answer: "2007",
    incorrect_answers: ["2005", "2008", "2010"],
  },
  {
    category: "Fallback universe",
    question: "Which team sport uses a hoop and a ball?",
    correct_answer: "Basketball",
    incorrect_answers: ["Cricket", "Baseball", "Hockey"],
  },
  {
    category: "Fallback universe",
    question: "What is the square root of 81?",
    correct_answer: "9",
    incorrect_answers: ["7", "8", "10"],
  },
];

let deck = [];
let currentQuestionIndex = 0;
let score = 0;
let streak = 0;
let bestStreak = 0;
let correctAnswers = 0;
let answeredQuestions = 0;
let timeLeft = GAME_LENGTH;
let timerId = null;
let roundActive = false;
let locked = false;

function decodeText(value) {
  if (typeof value !== "string") {
    return "";
  }

  let decodedValue = value;
  try {
    decodedValue = decodeURIComponent(value);
  } catch {
    decodedValue = value;
  }

  const text = document.createElement("textarea");
  text.innerHTML = decodedValue;
  return text.value;
}

function shuffle(array) {
  for (let index = array.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [array[index], array[swapIndex]] = [array[swapIndex], array[index]];
  }
  return array;
}

function updateStats() {
  timerEl.textContent = `${timeLeft}s`;
  scoreEl.textContent = score.toString();
  streakEl.textContent = streak.toString();
  progressFillEl.style.width = `${(answeredQuestions / QUESTIONS_PER_ROUND) * 100}%`;
  questionCountEl.textContent = roundActive
    ? `Question ${Math.min(currentQuestionIndex + 1, deck.length)} of ${QUESTIONS_PER_ROUND}`
    : "Press start to load the deck";
}

function setFeedback(message, tone = "neutral") {
  feedbackEl.textContent = message;
  feedbackEl.style.color =
    tone === "good"
      ? "var(--good)"
      : tone === "bad"
        ? "var(--bad)"
        : "rgba(239, 244, 255, 0.86)";
}

function showOverlay(overlay) {
  overlay.classList.add("show");
  overlay.setAttribute("aria-hidden", "false");
}

function hideOverlay(overlay) {
  overlay.classList.remove("show");
  overlay.setAttribute("aria-hidden", "true");
}

function endRound(reason = "Time's up. The streak has left the chat.") {
  if (!roundActive) {
    return;
  }

  roundActive = false;
  locked = true;
  clearInterval(timerId);
  timerId = null;

  const accuracy =
    answeredQuestions === 0
      ? 0
      : Math.round((correctAnswers / answeredQuestions) * 100);
  const vibe =
    score >= 900
      ? "Certified legend."
      : score >= 500
        ? "Pretty locked in."
        : score >= 200
          ? "Not bad at all."
          : "The comeback arc is waiting.";

  resultTitleEl.textContent = vibe;
  resultSummaryEl.textContent = `${reason} You landed ${correctAnswers} correct out of ${answeredQuestions} attempts, with a best streak of ${bestStreak}.`;
  finalScoreEl.textContent = score.toString();
  finalAccuracyEl.textContent = `${accuracy}%`;
  finalStreakEl.textContent = bestStreak.toString();
  showOverlay(resultOverlay);
  updateStats();
}

function buildQuestion(question) {
  const answers = shuffle([
    ...question.incorrect_answers,
    question.correct_answer,
  ]);

  categoryEl.textContent = decodeText(question.category);
  questionTextEl.textContent = decodeText(question.question);
  answerGridEl.innerHTML = "";
  locked = false;

  answers.forEach((answer) => {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.type = "button";
    button.textContent = decodeText(answer);
    button.addEventListener("click", () =>
      handleAnswer(button, answer, question.correct_answer),
    );
    answerGridEl.appendChild(button);
  });

  nextButton.disabled = true;
  setFeedback("Lock in before the clock cooks you.");
  updateStats();
}

function handleAnswer(button, selectedAnswer, correctAnswer) {
  if (locked || !roundActive) {
    return;
  }

  locked = true;
  answeredQuestions += 1;

  const buttons = Array.from(answerGridEl.querySelectorAll("button"));
  buttons.forEach((item) => {
    item.disabled = true;
    if (item.textContent === decodeText(correctAnswer)) {
      item.classList.add("correct");
    }
  });

  if (selectedAnswer === correctAnswer) {
    correctAnswers += 1;
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    const bonus = 100 + streak * 15 + Math.max(0, timeLeft * 2);
    score += bonus;
    button.classList.add("correct");
    setFeedback(
      `W pick. +${bonus} points and the streak is still alive.`,
      "good",
    );
  } else {
    streak = 0;
    score = Math.max(0, score - 25);
    button.classList.add("wrong");
    setFeedback("That one got ratioed. Keep moving.", "bad");
  }

  nextButton.disabled = false;
  updateStats();
}

function loadNextQuestion() {
  if (!roundActive) {
    return;
  }

  if (currentQuestionIndex >= deck.length) {
    endRound("Deck cleared. That was the whole drop.");
    return;
  }

  buildQuestion(deck[currentQuestionIndex]);
  currentQuestionIndex += 1;
}

async function fetchDeck() {
  try {
    const response = await fetch(QUESTION_API);
    if (!response.ok) {
      throw new Error("Trivia API request failed");
    }

    const payload = await response.json();
    if (!payload.results || payload.response_code !== 0) {
      throw new Error("Trivia API returned no playable questions");
    }

    return payload.results.map((item) => ({
      category: decodeText(item.category),
      question: decodeText(item.question),
      correct_answer: decodeText(item.correct_answer),
      incorrect_answers: item.incorrect_answers.map((answer) =>
        decodeText(answer),
      ),
    }));
  } catch (error) {
    difficultyPillEl.textContent = "Fallback deck loaded";
    return shuffle([...fallbackQuestions]);
  }
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!roundActive) {
      clearInterval(timerId);
      return;
    }

    timeLeft -= 1;
    updateStats();

    if (timeLeft <= 0) {
      endRound();
    }
  }, 1000);
}

async function startGame() {
  hideOverlay(startOverlay);
  hideOverlay(resultOverlay);
  resultOverlay.setAttribute("aria-hidden", "true");

  deck = await fetchDeck();
  deck = deck.slice(0, QUESTIONS_PER_ROUND);

  currentQuestionIndex = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  correctAnswers = 0;
  answeredQuestions = 0;
  timeLeft = GAME_LENGTH;
  roundActive = true;
  locked = false;
  nextButton.disabled = true;
  difficultyPillEl.textContent = "Open Trivia DB live";

  updateStats();
  setFeedback("Deck loaded. Hit your first answer.");
  startTimer();
  loadNextQuestion();
}

function resetGame() {
  clearInterval(timerId);
  timerId = null;
  roundActive = false;
  locked = false;
  deck = [];
  currentQuestionIndex = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  correctAnswers = 0;
  answeredQuestions = 0;
  timeLeft = GAME_LENGTH;
  categoryEl.textContent = "Waiting for the vibe";
  questionTextEl.textContent = "This is where the question will land.";
  answerGridEl.innerHTML = "";
  nextButton.disabled = true;
  difficultyPillEl.textContent = "API trivia";
  setFeedback("Trivia deck ready. Hit start when you are.");
  updateStats();
  hideOverlay(resultOverlay);
  showOverlay(startOverlay);
}

startButton.addEventListener("click", startGame);
overlayStartButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
nextButton.addEventListener("click", loadNextQuestion);

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && startOverlay.classList.contains("show")) {
    startGame();
  }
});

updateStats();
