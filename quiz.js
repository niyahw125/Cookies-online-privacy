// Connect JavaScript to the quiz page
const form = document.getElementById("quizForm");
const timer = document.getElementById("timer");
const results = document.getElementById("results");

// Correct answers for all 10 questions
const answers = {
  q1: ["cookies"],
  q2: ["session"],
  q3: ["a"],
  q4: ["b"],
  q5: ["b"],
  q6: ["a"],
  q7: ["c"],
  q8: ["b"],
  q9: ["a", "b"],
  q10: ["a", "b"]
};

// Correct answers displayed after submission
const explanations = [
  "Cookies",
  "Session",
  "To remember user preferences",
  "Third-party cookies",
  "In the browser",
  "Persistent cookies",
  "You may be signed out of websites",
  "Giving permission to use certain cookies",
  "Delete saved cookies and limit third-party cookies",
  "Remembering language preferences and keeping items in a shopping cart"
];

// Set the quiz time to 10 minutes
const timeLimit = 600;
let startTime;
let countdown;
let submitted = false;

// Format seconds into minutes and seconds
function formatTime(seconds) {
  let minutes = Math.floor(seconds / 60);
  let remaining = seconds % 60;

  return String(minutes).padStart(2, "0") + ":" +
    String(remaining).padStart(2, "0");
}

// Start the countdown timer
function startTimer() {
  clearInterval(countdown);
  startTime = Date.now();
  timer.textContent = "10:00";
  timer.style.color = "";

  countdown = setInterval(function () {
    let elapsed = Math.floor((Date.now() - startTime) / 1000);
    let timeLeft = Math.max(0, timeLimit - elapsed);

    timer.textContent = formatTime(timeLeft);

    // Turn timer red during the final minute
    if (timeLeft <= 60) {
      timer.style.color = "red";
    }

    // Automatically submit when time runs out
    if (timeLeft === 0) {
      gradeQuiz();
    }
  }, 1000);
}

// Check answers and calculate the score
function gradeQuiz() {
  if (submitted) return;

  submitted = true;
  clearInterval(countdown);

  let score = 0;
  let feedback = "";
  let data = new FormData(form);

  let timeSpent = Math.min(
    timeLimit,
    Math.floor((Date.now() - startTime) / 1000)
  );

  timer.textContent = formatTime(timeLimit - timeSpent);

  // Check each question
  for (let i = 1; i <= 10; i++) {
    let question = "q" + i;

    let userAnswer = data.getAll(question).map(function (answer) {
      return answer.trim().toLowerCase();
    });

    let correctAnswer = answers[question];

    let correct =
      userAnswer.length === correctAnswer.length &&
      correctAnswer.every(function (answer) {
        return userAnswer.includes(answer);
      });

    if (correct) {
      score++;

      feedback += `
        <p style="color:green;">
          <strong>Question ${i}: Correct (1/1)</strong>
          <br>Correct answer: ${explanations[i - 1]}
        </p>
      `;
    } else {
      feedback += `
        <p style="color:#b22222;">
          <strong>Question ${i}: Incorrect (0/1)</strong>
          <br>Correct answer: ${explanations[i - 1]}
        </p>
      `;
    }
  }

  // Calculate percentage and pass or fail
  let percentage = score * 10;
  let status = percentage >= 70 ? "PASS" : "FAIL";
  let color = percentage >= 70 ? "green" : "#b22222";

  // Display the final results
  results.innerHTML = `
    <h2>Quiz Results</h2>
    <h3 style="color:${color};">${status}</h3>
    <p><strong>Total Score:</strong>
    ${score}/10 (${percentage}%)</p>
    <p><strong>Time Spent:</strong>
    ${formatTime(timeSpent)}</p>
    <h3>Answer Review</h3>
    ${feedback}
  `;

  // Prevent answers from changing after submission
  form.querySelectorAll("input").forEach(function (input) {
    input.disabled = true;
  });

  form.querySelector('button[type="submit"]').disabled = true;

  results.scrollIntoView({ behavior: "smooth" });
}

// Submit the quiz without refreshing the page
form.addEventListener("submit", function (event) {
  event.preventDefault();
  gradeQuiz();
});

// Reset the quiz and restart the timer
form.addEventListener("reset", function () {
  submitted = false;
  results.innerHTML = "";

  form.querySelectorAll("input").forEach(function (input) {
    input.disabled = false;
  });

  form.querySelector('button[type="submit"]').disabled = false;

  startTimer();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Start the timer when the page loads
startTimer();