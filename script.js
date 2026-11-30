const homepage = element("#homepage");
const makepage = element("#makepage");
const answerpage = element("#answerpage");
const questions = document.getElementById("questions");
let data = JSON.parse(localStorage.getItem("data") || "[]");
let result = "";
const resultbox = document.getElementById("console");
let answer;
localStorage.setItem("data", JSON.stringify(data));

function element(tag) {
  let output;
  if (tag[0] === ".") {
    output = document.getElementsByClassName(tag.slice(1));
  } else if (tag[0] === "#") {
    output = document.getElementById(tag.slice(1));
  } else {
    output = document.querySelector(tag);
  }
  return output;
}

function none(item) {
  if (
    item == null ||
    (typeof item === "string" && item.trim() === "") ||
    (Array.isArray(item) && item.length === 0) ||
    (typeof item === "object" && !Array.isArray(item) && Object.keys(item).length === 0)
  ) {
    return true;
  }
  return false;
}

function print(text) {
  result.concat("\n");
  result.concat(text);
  resultbox.textContent = result;
}

function show(aaa) {
  element(aaa).style.display = "block";
}

function erase(bbb) {
  element(bbb).style.display = "none";
}

function changePage(page) {
  homepage.style.display = "none";
  makepage.style.display = "none";
  answerpage.style.display = "none";
  page.style.display = "flex";
}

function addElement(place, type, ...tags) {
  const output = place.appendChild(document.createElement(type));
  for (let tag of tags) {
    for (const key in tag) {
      if (key === "id") {
        output.id = tag[key];
      } else if (key === "class") {
        output.className = tag[key];
      } else if (key === "text") {
        output.textContent = tag[key];
      } else {
        output.setAttribute(key, tag[key]);
      }
    }
  }
  return output;
}

function makeQuestion(question, answer, explanation) {
  data.push({
    question: question,
    answer: answer,
    explanation: explanation,
    score: 0
  });
  localStorage.setItem("data", JSON.stringify(data));
  loadQuestions();
  element("#question").value = "";
  element("#answer").value = "";
  element("#explanation").value = "";
}

function loadQuestions() {
  if (none(data)) {
    questions.textContent = "(問題はありません)"
  } else {
    questions.replaceChildren();

    for (let i = 0; i < data.length; i++) {
      const item = data[i];

      const newquestion = addElement(questions, "fieldset", {
        id: "question" + (i + 1),
        class: "onequestion",
        text: "問題" + (i + 1)
      });

      const Q = addElement(newquestion, "input", {
        id: "Q" + (i + 1),
        value: item.question
      });

      const A = addElement(newquestion, "input", {
        id: "A" + (i + 1),
        value: item.answer
      });

      const E = addElement(newquestion, "input", {
        id: "E" + (i + 1),
        value: item.explanation
      });

      const close = addElement(newquestion, "button", {
        text: "✖︎",
        class: "close",
        id: "C" + (i + 1)
      });
      let color;
      let score = item.score;
      if (score >= 4) {
        color = "#000000";
      } else if (score === 3) {
        color = "#ff00ff";
      } else if (score === 2) {
        color = "#ff0000"
      } else if (score === 1) {
        color = "#ff8000"
      } else if (score === 0) {
        color = "#ffc000"
      } else if (score === -1) {
        color = "#408000"
      } else if (score === -2) {
        color = "#008000"
      } else if (score === -3) {
        color = "#00ffff"
      } else {
        color = "#0000ff"
      }
      addElement(newquestion, "fieldset", {
        text: "危険度: " + item.score,
        class: "score"
      }).style.background = color;

      showQuestion(i, Q, A, E, close);
    }
  }

  function showQuestion(i, Q, A, E, close) {
    Q.oninput = () => {
      data[i].question = Q.value;
      localStorage.setItem("data", JSON.stringify(data));
    };

    A.oninput = () => {
      data[i].answer = A.value;
      localStorage.setItem("data", JSON.stringify(data));
    };

    E.oninput = () => {
      data[i].explanation = E.value;
      localStorage.setItem("data", JSON.stringify(data));
    };

    close.onclick = () => {
      data.splice(i, 1);
      localStorage.setItem("data", JSON.stringify(data));
      loadQuestions();
    };
  }
}

function decidequestion() {
  const total = data.reduce((sum, question) => sum + 2 ** question.score, 0);
  const random = Math.floor(Math.random() * total) + 1;

  let sum = 0;

  for (const question of data) {
    sum += 2 ** question.score;
    if (random <= sum) {
      return question;
    }
  }
}

function ask() {
  if (!none(data)) {
    erase("#result");
    erase("#Answer");
    erase("#next");
    erase("#Explanation");
    erase("#circle");
    erase("#cross");
    show("#answering");
    element("#youranswer").value = "";
    const question = decidequestion();
    element("#Question").textContent = question.question;
    answer = question.answer;
    element("#Answer").textContent = "答えは「" + answer + "」でした";
    element("#Explanation").textContent = question.explanation;
    element("#answering").onclick = () => {
      const youranswer = element("#youranswer").value;
      if (none(youranswer)) {
        alert("回答を入力してください");
      } else {
        element("#result").style.display = "block";
        element("#next").style.display = "block";
        element("#answering").style.display = "none";
        element("#Explanation").style.display = "block"
        if (youranswer === answer) {
          element("#circle").style.display = "block";
          element("#result").textContent = "正解！";
          setTimeout(() => element("#circle").style.display = "none", 1000);
          question.score -= 1;
          localStorage.setItem("data", JSON.stringify(data));
        } else {
          element("#cross").style.display = "block";
          element("#result").textContent = "不正解…";
          element("#Answer").style.display = "block"
          setTimeout(() => element("#cross").style.display = "none", 1000);
          question.score += 1;
          localStorage.setItem("data", JSON.stringify(data));
        }
      }
    }
  } else {
    alert("問題がありません");
    changePage(makepage);
  }
}

element("#next").onclick = () => ask();

element("#make").onclick = () => {
  const question = element("#question").value;
  const answer = element("#answer").value;
  const explanation = element("#explanation").value;
  if (!(none(question) || none(answer))) makeQuestion(question, answer, explanation);
};

element("#print").onclick = () => {
  const canvas = element("works");

};
for (const button of element(".tohome")) {
  button.onclick = () => changePage(homepage);
}
for (const button of element(".tomake")) {
  button.onclick = () => {
    changePage(makepage);
    loadQuestions();
  }
}
for (const button of element(".toanswer")) {
  button.onclick = () => {
    changePage(answerpage);
    ask();
  }
}
