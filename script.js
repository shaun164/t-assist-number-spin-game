const wheel = document.querySelector("#wheel");
const spinButton = document.querySelector("#spinButton");
const newQuestionButton = document.querySelector("#newQuestionButton");
const resetButton = document.querySelector("#resetButton");
const rangeSelect = document.querySelector("#rangeSelect");
const currentNumber = document.querySelector("#currentNumber");
const questionText = document.querySelector("#questionText");
const challengeType = document.querySelector("#challengeType");
const objectRow = document.querySelector("#objectRow");
const answerArea = document.querySelector("#answerArea");
const feedback = document.querySelector("#feedback");
const scoreEl = document.querySelector("#score");
const roundEl = document.querySelector("#round");
const remainingEl = document.querySelector("#remaining");

const numberWords = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
  11: "eleven",
  12: "twelve",
  13: "thirteen",
  14: "fourteen",
  15: "fifteen",
  16: "sixteen",
  17: "seventeen",
  18: "eighteen",
  19: "nineteen",
  20: "twenty",
  30: "thirty",
  40: "forty",
  50: "fifty"
};

let score = 0;
let round = 1;
let selectedNumber = null;
let selectedRange = 50;
let rotation = 0;
let activeAnswer = null;
let remainingNumbers = [];

const wheelColors = [
  "#ff7f6e",
  "#ffc947",
  "#45b7d1",
  "#73d483",
  "#f58db2",
  "#9b86f2",
  "#ff9f40",
  "#5cc8a7"
];

const challenges = [
  makeRecognitionQuestion,
  makeAfterQuestion,
  makeBeforeQuestion,
  makeNumberWordQuestion
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function clampNumber(value) {
  return Math.max(1, Math.min(selectedRange, value));
}

function toWords(number) {
  if (numberWords[number]) return numberWords[number];
  const tens = Math.floor(number / 10) * 10;
  const ones = number % 10;
  return `${numberWords[tens]}-${numberWords[ones]}`;
}

function normalizeAnswer(answer) {
  return String(answer).trim().toLowerCase().replace(/\s+/g, "-");
}

function setFeedback(message, type = "") {
  feedback.textContent = message;
  feedback.className = `feedback ${type}`.trim();
}

function clearAnswerArea() {
  answerArea.innerHTML = "";
  objectRow.innerHTML = "";
  activeAnswer = null;
}

function updateRemainingCount() {
  remainingEl.textContent = remainingNumbers.length;
}

function resetNumberPool() {
  remainingNumbers = Array.from({ length: selectedRange }, (_, index) => index + 1);
  updateRemainingCount();
  renderWheel();
}

function renderWheel() {
  const segmentCount = Math.max(remainingNumbers.length, 1);
  const segmentAngle = 360 / segmentCount;
  const colorStops = [];

  for (let index = 0; index < segmentCount; index += 1) {
    const start = index * segmentAngle;
    const end = (index + 1) * segmentAngle;
    const color = remainingNumbers.length === 0 ? "#d9dfec" : wheelColors[index % wheelColors.length];
    colorStops.push(`${color} ${start}deg ${end}deg`);
  }

  wheel.innerHTML = "";
  wheel.style.background = `conic-gradient(${colorStops.join(", ")})`;
}

function addChoiceButtons(choices, correctAnswer) {
  activeAnswer = correctAnswer;
  shuffle(choices).forEach((choice) => {
    const button = document.createElement("button");
    button.className = "choice-button";
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => checkAnswer(choice));
    answerArea.appendChild(button);
  });
}

function addTextAnswer(correctAnswer) {
  activeAnswer = normalizeAnswer(correctAnswer);
  const input = document.createElement("input");
  input.className = "text-answer";
  input.type = "text";
  input.placeholder = "Type the number word";
  input.autocomplete = "off";

  const button = document.createElement("button");
  button.className = "check-button";
  button.type = "button";
  button.textContent = "Check answer";
  button.addEventListener("click", () => checkAnswer(input.value));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") checkAnswer(input.value);
  });

  answerArea.append(input, button);
  input.focus();
}

function makeRecognitionQuestion(number) {
  challengeType.textContent = "What is the number?";
  questionText.textContent = "What is the number?";
  const choices = new Set([number]);
  while (choices.size < 4) choices.add(clampNumber(number + randomInt(-8, 8)));
  addChoiceButtons([...choices], number);
}

function makeAfterQuestion(number) {
  const answer = number + 1;
  challengeType.textContent = "After";
  questionText.textContent = `What comes after ${number}?`;
  const choices = new Set([answer]);
  while (choices.size < 4) choices.add(clampNumber(answer + randomInt(-4, 4)));
  addChoiceButtons([...choices], answer);
}

function makeBeforeQuestion(number) {
  const answer = number - 1;
  challengeType.textContent = "Before";
  questionText.textContent = `What comes before ${number}?`;
  const choices = new Set([answer]);
  while (choices.size < 4) choices.add(clampNumber(answer + randomInt(-4, 4)));
  addChoiceButtons([...choices], answer);
}

function makeNumberWordQuestion(number) {
  challengeType.textContent = "Word form";
  questionText.textContent = `Write ${number} in word form.`;
  addTextAnswer(toWords(number));
}

function makeQuestion(number = selectedNumber || randomInt(1, selectedRange)) {
  selectedNumber = number;
  currentNumber.textContent = selectedNumber;
  clearAnswerArea();
  const possibleChallenges = challenges.filter((challenge) => {
    if (challenge === makeAfterQuestion) return selectedNumber < selectedRange;
    if (challenge === makeBeforeQuestion) return selectedNumber > 1;
    return true;
  });
  const challenge = possibleChallenges[randomInt(0, possibleChallenges.length - 1)];
  challenge(selectedNumber);
  setFeedback("Choose the correct answer.");
}

function checkAnswer(answer) {
  const isCorrect = normalizeAnswer(answer) === normalizeAnswer(activeAnswer);
  if (isCorrect) {
    score += 1;
    scoreEl.textContent = score;
    setFeedback("Correct! Great answer.", "correct");
    setTimeout(() => {
      round += 1;
      roundEl.textContent = round;
      currentNumber.textContent = "?";
      clearAnswerArea();
      challengeType.textContent = "Ready";
      questionText.textContent = remainingNumbers.length > 0
        ? "Spin again to choose another hidden number."
        : "All numbers have been used. Reset the score to play again.";
      setFeedback(remainingNumbers.length > 0 ? "That number has been removed from the wheel." : "Great work. No numbers are left.");
    }, 900);
    return;
  }
  setFeedback("Try again. Look carefully at the number.", "wrong");
}

function spinWheel() {
  if (remainingNumbers.length === 0) {
    setFeedback("All numbers have been used. Reset the score to start again.", "correct");
    return;
  }

  spinButton.disabled = true;
  setFeedback("Spinning...");
  clearAnswerArea();
  currentNumber.textContent = "?";
  questionText.textContent = "Watch the wheel!";
  challengeType.textContent = "Spin";

  const chosenIndex = randomInt(0, remainingNumbers.length - 1);
  const number = remainingNumbers[chosenIndex];
  const segmentAngle = 360 / remainingNumbers.length;
  const segmentCenter = chosenIndex * segmentAngle + segmentAngle / 2;
  const target = 360 - segmentCenter;
  const currentAngle = ((rotation % 360) + 360) % 360;
  const correction = (target - currentAngle + 360) % 360;
  const wiggle = randomInt(-Math.floor(segmentAngle / 4), Math.floor(segmentAngle / 4));
  rotation += 1440 + correction + wiggle;
  wheel.style.transform = `rotate(${rotation}deg)`;

  setTimeout(() => {
    spinButton.disabled = false;
    remainingNumbers.splice(chosenIndex, 1);
    updateRemainingCount();
    renderWheel();
    roundEl.textContent = round;
    makeQuestion(number);
  }, 3300);
}

spinButton.addEventListener("click", spinWheel);
newQuestionButton.addEventListener("click", () => {
  if (selectedNumber) makeQuestion(selectedNumber);
});
resetButton.addEventListener("click", () => {
  score = 0;
  round = 1;
  selectedNumber = null;
  scoreEl.textContent = score;
  roundEl.textContent = round;
  resetNumberPool();
  currentNumber.textContent = "?";
  clearAnswerArea();
  challengeType.textContent = "Ready";
  questionText.textContent = `Spin the wheel to choose a hidden number from 1 to ${selectedRange}.`;
  setFeedback("Spin the wheel to start.");
});
rangeSelect.addEventListener("change", () => {
  selectedRange = Number(rangeSelect.value);
  selectedNumber = null;
  resetNumberPool();
  currentNumber.textContent = "?";
  clearAnswerArea();
  challengeType.textContent = "Ready";
  questionText.textContent = `Spin the wheel to choose a hidden number from 1 to ${selectedRange}.`;
  setFeedback("The number pool has been reset for the new range.");
});

resetNumberPool();
