const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll(".nav");

function showPage(pageName) {
  pages.forEach(page => page.classList.remove("active"));
  navButtons.forEach(button => button.classList.remove("active"));

  document.getElementById(pageName).classList.add("active");

  const selectedButton = document.querySelector(
    `.nav[data-page="${pageName}"]`
  );

  if (selectedButton) selectedButton.classList.add("active");
  updateProgress();
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });
});

// Vocabulary
const words = [
  ["Beautiful", "सुंदर"],
  ["Improve", "सुधारना"],
  ["Knowledge", "ज्ञान"],
  ["Confidence", "आत्मविश्वास"],
  ["Opportunity", "अवसर"],
  ["Important", "महत्वपूर्ण"],
  ["Understand", "समझना"],
  ["Practice", "अभ्यास करना"],
  ["Success", "सफलता"],
  ["Believe", "विश्वास करना"]
];

const wordList = document.getElementById("wordList");

words.forEach(([english, hindi]) => {
  const item = document.createElement("div");
  item.className = "word";
  item.innerHTML = `<strong>${english}</strong><p>${hindi}</p>`;
  wordList.appendChild(item);
});

// Progress tracking
const STORAGE_KEY = "englishTeacherCompleted";

function getCompleted() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function updateProgress() {
  const completed = getCompleted();
  const total = 3;
  const percent = Math.round((completed.length / total) * 100);

  document.getElementById("dashboardProgress").textContent =
    `Lessons completed: ${completed.length}`;

  document.getElementById("progressCount").textContent =
    `Lessons completed: ${completed.length}`;

  document.getElementById("progressBar").style.width = `${percent}%`;
  document.getElementById("progressPercent").textContent =
    `${percent}% completed`;
}

document.querySelectorAll("[data-complete]").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.complete;
    const completed = getCompleted();

    if (!completed.includes(name)) {
      completed.push(name);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }

    updateProgress();
    button.textContent = "Completed ✓";
  });
});

document.getElementById("resetProgress").addEventListener("click", () => {
  if (confirm("Are you sure you want to reset your progress?")) {
    localStorage.removeItem(STORAGE_KEY);
    document.querySelectorAll("[data-complete]").forEach(button => {
      button.textContent = `Mark ${button.dataset.complete} Complete`;
    });
    updateProgress();
  }
});

// Quiz
const questions = [
  {
    question: "What is the plural of 'Child'?",
    options: ["Childs", "Children", "Childes"],
    answer: "Children"
  },
  {
    question: "Choose the correct sentence.",
    options: ["She go to school.", "She goes to school.", "She going school."],
    answer: "She goes to school."
  },
  {
    question: "What is the past tense of 'Eat'?",
    options: ["Eated", "Eating", "Ate"],
    answer: "Ate"
  },
  {
    question: "Which word is a noun?",
    options: ["Run", "Beautiful", "Teacher"],
    answer: "Teacher"
  }
];

let questionIndex = 0;
let score = 0;
let answered = false;

function loadQuestion() {
  const question = questions[questionIndex];

  document.getElementById("quizQuestion").textContent =
    `Question ${questionIndex + 1}: ${question.question}`;

  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("quizOptions").innerHTML = "";
  document.getElementById("nextQuestion").textContent =
    questionIndex === questions.length - 1 ? "Restart Quiz" : "Next Question";

  answered = false;

  question.options.forEach(option => {
    const button = document.createElement("button");
    button.textContent = option;

    button.addEventListener("click", () => {
      if (answered) return;

      answered = true;

      if (option === question.answer) {
        score++;
        document.getElementById("quizFeedback").textContent =
          "Correct! बहुत अच्छा!";
      } else {
        document.getElementById("quizFeedback").textContent =
          `Not quite. Correct answer: ${question.answer}`;
      }

      document.getElementById("quizScore").textContent = `Score: ${score}`;
    });

    document.getElementById("quizOptions").appendChild(button);
  });
}

document.getElementById("nextQuestion").addEventListener("click", () => {
  if (questionIndex === questions.length - 1) {
    questionIndex = 0;
    score = 0;
    document.getElementById("quizScore").textContent = "Score: 0";
  } else {
    questionIndex++;
  }

  loadQuestion();
});

loadQuestion();

// AI Teacher chat
const chatBox = document.getElementById("chatBox");

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function askAI(message, task = "chat") {
  const response = await fetch("/api/tutor", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message, task })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data.answer;
}

document.getElementById("chatForm").addEventListener("submit", async event => {
  event.preventDefault();

  const input = document.getElementById("userMessage");
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  addMessage("Thinking... कृपया प्रतीक्षा करें।", "bot");
  const loadingMessage = chatBox.lastElementChild;

  try {
    const answer = await askAI(message, "chat");
    loadingMessage.textContent = answer;
  } catch (error) {
    loadingMessage.textContent = `Error: ${error.message}`;
  }
});

document.getElementById("correctionForm").addEventListener("submit", async event => {
  event.preventDefault();

  const input = document.getElementById("correctionText");
  const result = document.getElementById("correctionResult");
  const sentence = input.value.trim();

  if (!sentence) return;

  result.textContent = "Checking your sentence...";

  try {
    const answer = await askAI(sentence, "correct");
    result.textContent = answer;
  } catch (error) {
    result.textContent = `Error: ${error.message}`;
  }
});

updateProgress();