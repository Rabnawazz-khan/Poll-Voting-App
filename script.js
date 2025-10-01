const questionInput = document.getElementById("poll-question");
const optionsContainer = document.getElementById("options");
const addOptionBtn = document.getElementById("add-option");
const createPollBtn = document.getElementById("create-poll");
const activePollContainer = document.getElementById("active-poll");

let chartInstance = null;

// Load poll from localStorage if exists
let poll = JSON.parse(localStorage.getItem("poll")) || null;
if (poll) {
  renderPoll();
}

// Add new option input
addOptionBtn.addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "text";
  input.className = "option";
  input.placeholder = `Option ${optionsContainer.children.length + 1}`;
  optionsContainer.appendChild(input);
});

// Create Poll
createPollBtn.addEventListener("click", () => {
  const question = questionInput.value.trim();
  const options = Array.from(document.querySelectorAll(".option"))
    .map(opt => opt.value.trim())
    .filter(val => val);

  if (!question || options.length < 2) {
    alert("Please enter a question and at least 2 options.");
    return;
  }

  poll = {
    question,
    options,
    votes: Array(options.length).fill(0),
  };

  localStorage.setItem("poll", JSON.stringify(poll));
  renderPoll();
});

// Render Poll
function renderPoll() {
  activePollContainer.innerHTML = `
    <h2>${poll.question}</h2>
    <form id="poll-form">
      ${poll.options.map((opt, i) => `
        <div class="poll-option">
          <input type="radio" name="vote" value="${i}" id="opt${i}"/>
          <label for="opt${i}">${opt}</label>
        </div>
      `).join("")}
      <button type="submit">Vote</button>
    </form>
    <div id="results"></div>
    <canvas id="pieChart"></canvas>
    <canvas id="barChart"></canvas>
  `;

  document.getElementById("poll-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const selected = document.querySelector("input[name='vote']:checked");
    if (!selected) return alert("Please select an option!");

    const index = parseInt(selected.value);
    poll.votes[index]++;
    localStorage.setItem("poll", JSON.stringify(poll));
    showResults();
  });

  showResults();
}

// Show Results + Chart.js
function showResults() {
  const resultsDiv = document.getElementById("results");
  const totalVotes = poll.votes.reduce((a, b) => a + b, 0);

  resultsDiv.innerHTML = poll.options.map((opt, i) => {
    const percent = totalVotes ? ((poll.votes[i] / totalVotes) * 100).toFixed(1) : 0;
    return `
      <div>
        <strong>${opt}</strong> - ${poll.votes[i]} votes (${percent}%)
      </div>
    `;
  }).join("");

  renderCharts();
}

// Render Pie & Bar Charts
function renderCharts() {
  const ctxPie = document.getElementById("pieChart").getContext("2d");
  const ctxBar = document.getElementById("barChart").getContext("2d");

  if (chartInstance) {
    chartInstance.forEach(c => c.destroy());
  }

  const colors = poll.options.map((_, i) => `hsl(${i * 60}, 70%, 60%)`);

  const pieChart = new Chart(ctxPie, {
    type: "pie",
    data: {
      labels: poll.options,
      datasets: [{
        data: poll.votes,
        backgroundColor: colors
      }]
    }
  });

  const barChart = new Chart(ctxBar, {
    type: "bar",
    data: {
      labels: poll.options,
      datasets: [{
        label: "Votes",
        data: poll.votes,
        backgroundColor: colors
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  chartInstance = [pieChart, barChart];
}
