const API_URL = "https://yesno.wtf/api";

const taskInput = document.getElementById("taskInput");
const decideBtn = document.getElementById("decideBtn");
const statusText = document.getElementById("status");
const resultCard = document.getElementById("resultCard");
const taskDisplay = document.getElementById("taskDisplay");
const verdict = document.getElementById("verdict");
const reactionGif = document.getElementById("reactionGif");

const verdictMap = {
  yes: "Do it now. The universe has spoken.",
  no: "Absolutely not. Future-you can panic later.",
  maybe: "Maybe. Which means: snack break first.",
};

async function getDecision(task) {
  statusText.classList.remove("error");
  statusText.textContent = "Consulting the oracle...";
  decideBtn.disabled = true;

  try {
    const response = await fetch(API_URL, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const mood =
      typeof data.answer === "string" ? data.answer.toLowerCase() : "maybe";

    taskDisplay.textContent = `Task: ${task}`;
    verdict.textContent = verdictMap[mood] || verdictMap.maybe;
    reactionGif.src = data.image || "";
    resultCard.hidden = false;

    statusText.textContent = "Decision complete. Accuracy not guaranteed.";
  } catch (error) {
    statusText.classList.add("error");
    statusText.textContent = "The oracle is offline. Try again in a moment.";
    console.error(error);
  } finally {
    decideBtn.disabled = false;
  }
}

function handleDecision() {
  const task = taskInput.value.trim();

  if (!task) {
    statusText.classList.add("error");
    statusText.textContent = "Give me a task to avoid first.";
    resultCard.hidden = true;
    return;
  }

  getDecision(task);
}

decideBtn.addEventListener("click", handleDecision);
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleDecision();
  }
});
