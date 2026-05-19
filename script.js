// Переменные состояния
let currentExample = {};
let userAnswer = "";
let currentStudent = {
  className: "",
  firstName: "",
  lastName: "",
  fullName: "",
};
let stats = {
  correct: 0,
  wrong: 0,
  total: 0,
};

let operations = {
  addition: true,
  subtraction: true,
  multiplication: true,
  division: true,
};

let currentMode = "normal";
let rationalOperations = {
  addition: true,
  subtraction: true,
  multiplication: true,
  division: true,
};

let rationalTypes = {
  decimal: true,
  fraction: true,
};

function getCurrentDate() {
  return new Date().toLocaleDateString("ru-RU");
}

// Получение элементов DOM
const num1Element = document.getElementById("num1");
const num2Element = document.getElementById("num2");
const operatorElement = document.getElementById("operator");
const answerInput = document.getElementById("answer-input");
const answerText = document.getElementById("answer-text");
const feedback = document.getElementById("feedback");
const submitBtn = document.getElementById("submit-btn");
const nextBtn = document.getElementById("next-btn");
const deleteBtn = document.getElementById("delete-btn");
const virtualKeyboard = document.getElementById("virtual-keyboard");

// Счетчики
const correctCount = document.getElementById("correct-count");
const wrongCount = document.getElementById("wrong-count");
const totalCount = document.getElementById("total-count");
const percentageCount = document.getElementById("percentage-count");

// Модальные окна
const nameModal = document.getElementById("name-modal");
const leaderboardModal = document.getElementById("leaderboard-modal");
const mistakesModal = document.getElementById("mistakes-modal");
// const studentClass = document.getElementById("student-class");
const studentFirstName = document.getElementById("student-firstname");
const studentLastName = document.getElementById("student-lastname");
const startBtn = document.getElementById("start-btn");
const currentStudentName = document.getElementById("current-student-name");
const changeNameBtn = document.getElementById("change-name-btn");
const leaderboardBtn = document.getElementById("leaderboard-btn");
const closeLeaderboardBtn = document.getElementById("close-leaderboard");
const closeMistakesBtn = document.getElementById("close-mistakes");
const mistakesContainer = document.getElementById("mistakes-container");
const mistakesTitle = document.getElementById("mistakes-title");

// Таблица лидеров
const leaderboardTable = document.getElementById("leaderboard-table");
const leaderboardBody = document.getElementById("leaderboard-body");

// Чекбоксы операций
const additionCheck = document.getElementById("addition");
const subtractionCheck = document.getElementById("subtraction");
const multiplicationCheck = document.getElementById("multiplication");
const divisionCheck = document.getElementById("division");

// Панели настройки
const normalTabBtn = document.getElementById("tab-normal");
const rationalTabBtn = document.getElementById("tab-rational");
const normalSettings = document.getElementById("normal-settings");
const rationalSettings = document.getElementById("rational-settings");
const rationalAdditionCheck = document.getElementById("rational-addition");
const rationalSubtractionCheck = document.getElementById(
  "rational-subtraction",
);
const rationalMultiplicationCheck = document.getElementById(
  "rational-multiplication",
);
const rationalDivisionCheck = document.getElementById("rational-division");
const decimalCheckbox = document.getElementById("decimal-checkbox");
const fractionCheckbox = document.getElementById("fraction-checkbox");

// Инициализация
document.addEventListener("DOMContentLoaded", () => {
  showNameModal();
  setupEventListeners();
  loadLeaderboard();
});

// Показать модальное окно для ввода данных
function showNameModal() {
  nameModal.classList.remove("hidden");
  studentLastName.focus();
}

// Скрыть модальное окно для ввода имени
function hideNameModal() {
  nameModal.classList.add("hidden");
  // Устанавливаем фокус на поле ввода ответа и активируем его
  setTimeout(() => {
    answerInput.click();
    answerInput.focus();
  }, 100);
}

// Настройка обработчиков событий
function setupEventListeners() {
  // Кнопка начать решение
  startBtn.addEventListener("click", () => {
    const firstName = studentFirstName.value.trim();
    const lastName = studentLastName.value.trim();

    if (firstName && lastName) {
      currentStudent.firstName = firstName;
      currentStudent.lastName = lastName;
      currentStudent.fullName = `${lastName} ${firstName}`;
      currentStudentName.textContent = currentStudent.fullName;

      const currentDate = getCurrentDate();
      const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};
      if (!allResults[currentStudent.fullName]) {
        allResults[currentStudent.fullName] = {
          correct: 0,
          wrong: 0,
          total: 0,
          mistakes: [],
          date: currentDate,
        };
        localStorage.setItem("mathResults", JSON.stringify(allResults));
      } else if (allResults[currentStudent.fullName].date !== currentDate) {
        allResults[currentStudent.fullName].date = currentDate;
        localStorage.setItem("mathResults", JSON.stringify(allResults));
      }

      hideNameModal();
      generateNewExample();
      updateStats();
    } else {
      alert("Пожалуйста, введите имя и фамилию!");
    }
  });

  // Enter в поле фамилии
  studentLastName.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      studentFirstName.focus();
    }
  });

  // Enter в поле имени
  studentFirstName.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      startBtn.click();
    }
  });

  // Кнопка изменить данные
  changeNameBtn.addEventListener("click", () => {
    // studentClass.value = "";
    studentFirstName.value = "";
    studentLastName.value = "";
    showNameModal();
  });

  // Переключение режимов
  normalTabBtn.addEventListener("click", () => switchMode("normal"));
  rationalTabBtn.addEventListener("click", () => switchMode("rational"));

  // Кнопка таблица лидеров
  leaderboardBtn.addEventListener("click", showLeaderboard);
  closeLeaderboardBtn.addEventListener("click", hideLeaderboard);

  // Закрытие таблицы при клике вне её
  leaderboardModal.addEventListener("click", (e) => {
    if (e.target === leaderboardModal) {
      hideLeaderboard();
    }
  });

  // Закрытие модального окна с ошибками
  closeMistakesBtn.addEventListener("click", hideMistakes);
  mistakesModal.addEventListener("click", (e) => {
    if (e.target === mistakesModal) {
      hideMistakes();
    }
  });

  // Виртуальная клавиатура
  const keyButtons = document.querySelectorAll(".key-button");
  keyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-value");
      if (value !== null) {
        addToAnswer(value);
      }
    });
  });

  // Кнопка удалить
  deleteBtn.addEventListener("click", deleteLastChar);

  // Кнопка ответить
  submitBtn.addEventListener("click", checkAnswer);

  // Кнопка дальше
  nextBtn.addEventListener("click", nextExample);

  // Кнопка переключения настроек рациональных чисел
  rationalAdditionCheck.addEventListener("change", updateRationalOperations);
  rationalSubtractionCheck.addEventListener("change", updateRationalOperations);
  rationalMultiplicationCheck.addEventListener(
    "change",
    updateRationalOperations,
  );
  rationalDivisionCheck.addEventListener("change", updateRationalOperations);
  decimalCheckbox.addEventListener("change", updateRationalTypes);
  fractionCheckbox.addEventListener("change", updateRationalTypes);

  // Клик на поле ввода
  answerInput.addEventListener("click", () => {
    answerInput.classList.add("active");
    answerInput.focus();
  });

  // Физическая клавиатура (для удобства)
  document.addEventListener("keydown", (e) => {
    // Если фокус на полях ввода данных - позволяем стандартное поведение браузера
    if (
      document.activeElement === studentFirstName ||
      document.activeElement === studentLastName
    ) {
      // Enter переводит на следующее поле
      if (e.key === "Enter" && document.activeElement === studentLastName) {
        startBtn.click();
        e.preventDefault();
      }
      return;
    }

    // Для поля ввода ответа
    if (e.key === "Backspace") {
      deleteLastChar();
      e.preventDefault();
    } else if (e.key === "Enter") {
      if (nextBtn.classList.contains("show")) {
        nextExample();
      } else {
        checkAnswer();
      }
      e.preventDefault();
    } else if (/[0-9\-./]/.test(e.key)) {
      addToAnswer(e.key);
      e.preventDefault();
    }
  });

  // Обновление операций
  additionCheck.addEventListener("change", updateOperations);
  subtractionCheck.addEventListener("change", updateOperations);
  multiplicationCheck.addEventListener("change", updateOperations);
  divisionCheck.addEventListener("change", updateOperations);
}

function switchMode(mode) {
  if (currentMode === mode) return;
  currentMode = mode;
  normalTabBtn.classList.toggle("active", mode === "normal");
  rationalTabBtn.classList.toggle("active", mode === "rational");
  normalSettings.classList.toggle("hidden", mode !== "normal");
  rationalSettings.classList.toggle("hidden", mode !== "rational");
  generateNewExample();
}

function updateRationalOperations() {
  rationalOperations.addition = rationalAdditionCheck.checked;
  rationalOperations.subtraction = rationalSubtractionCheck.checked;
  rationalOperations.multiplication = rationalMultiplicationCheck.checked;
  rationalOperations.division = rationalDivisionCheck.checked;

  const hasAny = Object.values(rationalOperations).some((v) => v);
  if (!hasAny) {
    rationalAdditionCheck.checked = true;
    rationalOperations.addition = true;
  }

  if (currentMode === "rational") {
    generateNewExample();
  }
}

function updateRationalTypes() {
  rationalTypes.decimal = decimalCheckbox.checked;
  rationalTypes.fraction = fractionCheckbox.checked;

  if (!rationalTypes.decimal && !rationalTypes.fraction) {
    decimalCheckbox.checked = true;
    rationalTypes.decimal = true;
  }

  if (currentMode === "rational") {
    generateNewExample();
  }
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function normalizeFraction(frac) {
  let numerator = frac.numerator;
  let denominator = frac.denominator;

  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }

  if (numerator === 0) {
    return { numerator: 0, denominator: 1 };
  }

  const divisor = gcd(Math.abs(numerator), Math.abs(denominator));
  return {
    numerator: numerator / divisor,
    denominator: denominator / divisor,
  };
}

function parseFraction(value) {
  const parts = value.split("/");
  if (parts.length === 1) {
    const num = parseInt(parts[0], 10);
    if (Number.isNaN(num)) return null;
    return normalizeFraction({ numerator: num, denominator: 1 });
  }

  if (parts.length !== 2) return null;

  const numerator = parseInt(parts[0], 10);
  const denominator = parseInt(parts[1], 10);
  if (Number.isNaN(numerator) || Number.isNaN(denominator) || denominator === 0)
    return null;

  return normalizeFraction({ numerator, denominator });
}

function fractionsEqual(a, b) {
  const fracA = normalizeFraction(a);
  const fracB = normalizeFraction(b);
  return (
    fracA.numerator === fracB.numerator &&
    fracA.denominator === fracB.denominator
  );
}

function addFractions(a, b) {
  return normalizeFraction({
    numerator: a.numerator * b.denominator + b.numerator * a.denominator,
    denominator: a.denominator * b.denominator,
  });
}

function subtractFractions(a, b) {
  return normalizeFraction({
    numerator: a.numerator * b.denominator - b.numerator * a.denominator,
    denominator: a.denominator * b.denominator,
  });
}

function multiplyFractions(a, b) {
  return normalizeFraction({
    numerator: a.numerator * b.numerator,
    denominator: a.denominator * b.denominator,
  });
}

function divideFractions(a, b) {
  return normalizeFraction({
    numerator: a.numerator * b.denominator,
    denominator: a.denominator * b.numerator,
  });
}

function formatFraction(frac) {
  if (frac.denominator === 1) return `${frac.numerator}`;
  return `${frac.numerator}/${frac.denominator}`;
}

function formatDecimal(value) {
  return value.toFixed(1);
}

function formatSecondOperand(value, operator) {
  const negative =
    (typeof value === "number" && value < 0) ||
    (typeof value === "string" && value.startsWith("-"));
  if ((operator === "×" || operator === "÷") && negative) {
    return `(${value})`;
  }
  return String(value);
}

function getRandomDecimal(min, max) {
  const factor = 10;
  return Math.round((Math.random() * (max - min) + min) * factor) / factor;
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateRationalExample() {
  let availableOps = Object.keys(rationalOperations).filter(
    (op) => rationalOperations[op],
  );
  if (availableOps.length === 0) {
    rationalOperations = {
      addition: true,
      subtraction: true,
      multiplication: true,
      division: true,
    };
    rationalAdditionCheck.checked = true;
    rationalSubtractionCheck.checked = true;
    rationalMultiplicationCheck.checked = true;
    rationalDivisionCheck.checked = true;
    availableOps = Object.keys(rationalOperations).filter(
      (op) => rationalOperations[op],
    );
  }

  const operation =
    availableOps[Math.floor(Math.random() * availableOps.length)] || "addition";
  const useDecimal =
    rationalTypes.decimal && rationalTypes.fraction
      ? Math.random() < 0.5
      : rationalTypes.decimal;

  if (useDecimal) {
    let num1;
    let num2;
    let result;
    let operator;

    switch (operation) {
      case "addition":
        num1 = getRandomDecimal(-9.9, 9.9);
        num2 = getRandomDecimal(-9.9, 9.9);
        operator = "+";
        result = num1 + num2;
        break;
      case "subtraction":
        num1 = getRandomDecimal(-9.9, 9.9);
        num2 = getRandomDecimal(-9.9, 9.9);
        operator = "-";
        result = num1 - num2;
        break;
      case "multiplication":
        num1 = getRandomDecimal(-5, 5);
        num2 = getRandomDecimal(-5, 5);
        operator = "×";
        result = num1 * num2;
        break;
      case "division":
        num2 = getRandomInt(1, 9);
        result = getRandomDecimal(-9.9, 9.9);
        num1 = Math.round(result * num2 * 10) / 10;
        operator = "÷";
        break;
    }

    currentExample = {
      num1: formatDecimal(num1),
      num2: formatDecimal(num2),
      operator,
      result: Math.round(result * 10) / 10,
      answerType: "decimal",
    };
  } else {
    const fractionA = normalizeFraction({
      numerator: getRandomInt(-12, 12),
      denominator: getRandomInt(2, 12),
    });
    const fractionB = normalizeFraction({
      numerator: getRandomInt(-12, 12),
      denominator: getRandomInt(2, 12),
    });
    let result;
    let operator;

    switch (operation) {
      case "addition":
        result = addFractions(fractionA, fractionB);
        operator = "+";
        break;
      case "subtraction":
        result = subtractFractions(fractionA, fractionB);
        operator = "-";
        break;
      case "multiplication":
        result = multiplyFractions(fractionA, fractionB);
        operator = "×";
        break;
      case "division":
        if (fractionB.numerator === 0) {
          fractionB.numerator = 1;
        }
        result = divideFractions(fractionA, fractionB);
        operator = "÷";
        break;
    }

    currentExample = {
      num1: formatFraction(fractionA),
      num2: formatFraction(fractionB),
      operator,
      result,
      answerType: "fraction",
    };
  }

  updateDisplay();
}

// Обновить таблицу лидеров на экране
function showLeaderboard() {
  loadLeaderboard();
  leaderboardModal.classList.remove("hidden");
}

function hideLeaderboard() {
  leaderboardModal.classList.add("hidden");
}

// Загрузить данные таблицы лидеров
function loadLeaderboard() {
  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  // Сортируем по количеству правильных ответов, потом по проценту, потом по дате
  const sortedResults = Object.entries(allResults)
    .map(([name, data]) => ({
      name,
      correct: data.correct,
      wrong: data.wrong,
      total: data.total,
      date: data.date || new Date().toLocaleDateString("ru-RU"),
      percentage:
        data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.correct !== a.correct) return b.correct - a.correct;
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      // Сортируем по дате (новые первыми)
      return new Date(b.date) - new Date(a.date);
    });

  // Очистить таблицу
  leaderboardBody.innerHTML = "";

  if (sortedResults.length === 0) {
    leaderboardBody.innerHTML =
      '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #999;">Нет данных. Решите примеры, чтобы попасть в таблицу!</td></tr>';
    return;
  }

  // Заполнить таблицу
  sortedResults.forEach((student, index) => {
    const row = document.createElement("tr");

    // Добавляем классы для медалей
    if (index === 0) row.classList.add("gold");
    else if (index === 1) row.classList.add("silver");
    else if (index === 2) row.classList.add("bronze");

    // Делаем строку кликабельной, если есть ошибки
    if (student.wrong > 0) {
      row.classList.add("clickable");
      row.addEventListener("click", () => showMistakes(student.name));
    }

    row.innerHTML = `
            <td class="rank">${index + 1}</td>
            <td class="name">${student.name}</td>
            <td class="correct">${student.correct}</td>
            <td class="wrong">${student.wrong}</td>
            <td class="total">${student.total}</td>
            <td class="percentage">${student.percentage}%</td>
            <td class="date">${student.date}</td>
        `;
    leaderboardBody.appendChild(row);
  });
}

// Сохранить текущие результаты
function saveStudentResults() {
  if (!currentStudent.fullName) return;

  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  // Инициализируем результаты студента, если их еще нет
  if (!allResults[currentStudent.fullName]) {
    allResults[currentStudent.fullName] = {
      correct: 0,
      wrong: 0,
      total: 0,
      mistakes: [],
      date: new Date().toLocaleDateString("ru-RU"),
    };
  }

  const studentData = allResults[currentStudent.fullName] || {};
  allResults[currentStudent.fullName] = {
    correct: stats.correct,
    wrong: stats.wrong,
    total: stats.total,
    mistakes: studentData.mistakes || [],
    date: studentData.date || getCurrentDate(),
  };

  localStorage.setItem("mathResults", JSON.stringify(allResults));
}

// Обновление выбранных операций
function updateOperations() {
  operations.addition = additionCheck.checked;
  operations.subtraction = subtractionCheck.checked;
  operations.multiplication = multiplicationCheck.checked;
  operations.division = divisionCheck.checked;

  const hasAny = Object.values(operations).some((v) => v);
  if (!hasAny) {
    additionCheck.checked = true;
    operations.addition = true;
  }

  generateNewExample();
}

// Генерирование нового примера
function generateNewExample() {
  feedback.textContent = "";
  feedback.className = "feedback";
  userAnswer = "";
  answerText.textContent = "";
  submitBtn.style.display = "block";
  nextBtn.classList.remove("show");
  answerInput.classList.remove("active");

  if (currentMode === "normal") {
    const availableOps = Object.keys(operations).filter((op) => operations[op]);
    const operation =
      availableOps[Math.floor(Math.random() * availableOps.length)];

    let num1, num2, operator, result;

    switch (operation) {
      case "addition":
        // Небольшие числа для сложения: второй операнд только положительный,
        // чтобы не получать два знака подряд в примере.
        num1 = Math.floor(Math.random() * 41) - 20; // -20..20
        num2 = Math.floor(Math.random() * 21); // 0..20
        operator = "+";
        result = num1 + num2;
        break;

      case "subtraction":
        // Небольшие числа для вычитания: второй операнд только положительный.
        num1 = Math.floor(Math.random() * 41) - 20; // -20..20
        num2 = Math.floor(Math.random() * 21); // 0..20
        operator = "-";
        result = num1 - num2;
        break;

      case "multiplication":
        // Умножение: 1..9, позволяем только одному быть отрицательным (если нужно)
        num1 = Math.floor(Math.random() * 9) + 1; // 1..9
        num2 = Math.floor(Math.random() * 9) + 1; // 1..9
        // С вероятностью 50% делаем один из множителей отрицательным, но не оба
        if (Math.random() < 0.5) {
          if (Math.random() < 0.5) num1 = -num1;
          else num2 = -num2;
        }
        operator = "×";
        result = num1 * num2;
        break;

      case "division":
        // Деление без остатка: делитель 1..10, частное 1..12
        const divisor = Math.floor(Math.random() * 10) + 1; // 1..10
        const quotient = Math.floor(Math.random() * 12) + 1; // 1..12
        num1 = divisor * quotient;
        num2 = divisor;
        // Случайно делимое может быть отрицательным (чтобы показать скобки при необходимости)
        if (Math.random() < 0.25) num1 = -num1;
        operator = "÷";
        result = num1 / num2;
        break;
    }

    currentExample = {
      num1: num1,
      num2: num2,
      operator: operator,
      result: result,
      answerType: "integer",
    };
  } else {
    generateRationalExample();
    return;
  }

  updateDisplay();
}

// Помогает отобразить второй операнд
function formatSecondOperand(value, operator) {
  const negative =
    (typeof value === "number" && value < 0) ||
    (typeof value === "string" && value.startsWith("-"));
  if ((operator === "×" || operator === "÷") && negative) {
    return `(${value})`;
  }
  return String(value);
}

function renderFractionDisplay(value, operator) {
  const textValue = String(value).trim();
  const negative = textValue.startsWith("-");
  const normalized = negative ? textValue.slice(1) : textValue;
  const parts = normalized.split("/");
  if (parts.length !== 2) {
    return textValue;
  }

  const top = parts[0] === "" ? "0" : parts[0];
  const bottom = parts[1] === "" ? "1" : parts[1];
  const sign = negative ? "-" : "";

  const fractionHtml = `
    <span class="fraction-display">
      <span class="fraction-top">${sign}${top}</span>
      <span class="fraction-line"></span>
      <span class="fraction-bottom">${bottom}</span>
    </span>
  `;

  if (negative && (operator === "×" || operator === "÷")) {
    return `<span class="fraction-parenthesis">(${fractionHtml})</span>`;
  }

  return fractionHtml;
}

function formatDisplayValue(value, operator) {
  if (typeof value === "string" && value.includes("/")) {
    return renderFractionDisplay(value, operator);
  }
  return formatSecondOperand(value, operator);
}

// Обновление отображения примера
function updateDisplay() {
  num1Element.innerHTML = formatDisplayValue(
    currentExample.num1,
    currentExample.operator,
  );
  num2Element.innerHTML = formatDisplayValue(
    currentExample.num2,
    currentExample.operator,
  );
  operatorElement.textContent = currentExample.operator;
}

// Добавление символа к ответу
function addToAnswer(char) {
  // Ограничиваем длину ответа
  if (userAnswer.length >= 10) return;

  if (char === "-") {
    if (userAnswer.length === 0) {
      userAnswer = "-";
    } else if (userAnswer === "-") {
      userAnswer = "";
    }
  } else if (char === ".") {
    if (userAnswer.includes(".") || userAnswer.includes("/")) return;
    if (userAnswer.length === 0 || userAnswer === "-") {
      userAnswer += "0.";
    } else {
      userAnswer += ".";
    }
  } else if (char === "/") {
    if (userAnswer.includes("/")) return;
    if (userAnswer.length === 0 || userAnswer === "-") return;
    const lastChar = userAnswer[userAnswer.length - 1];
    if (lastChar === "-" || lastChar === ".") return;
    userAnswer += "/";
  } else {
    userAnswer += char;
  }

  updateAnswerDisplay();
}

// Удаление последнего символа
function deleteLastChar() {
  userAnswer = userAnswer.slice(0, -1);
  updateAnswerDisplay();
}

// Обновление отображения ответа
function updateAnswerDisplay() {
  answerText.textContent = userAnswer || "...";
}

// Проверка ответа
function checkAnswer() {
  if (userAnswer === "") {
    feedback.textContent = "❌ Введите ответ!";
    feedback.className = "feedback wrong";
    return;
  }

  let isCorrect = false;
  let correctAnswerText = "";
  let userAnswerText = userAnswer;

  if (currentExample.answerType === "fraction") {
    const userFraction = parseFraction(userAnswer);
    const correctFraction = normalizeFraction(currentExample.result);
    isCorrect =
      userFraction !== null && fractionsEqual(userFraction, correctFraction);
    correctAnswerText = formatFraction(correctFraction);
  } else if (currentExample.answerType === "decimal") {
    const userDecimal = parseFloat(userAnswer.replace(",", "."));
    const correctDecimal = currentExample.result;
    isCorrect =
      !Number.isNaN(userDecimal) &&
      Math.abs(userDecimal - correctDecimal) < 1e-9;
    correctAnswerText = correctDecimal.toFixed(1);
  } else {
    if (userAnswer.includes(".") || userAnswer.includes("/")) {
      isCorrect = false;
    } else {
      const userInteger = parseInt(userAnswer, 10);
      isCorrect = userInteger === currentExample.result;
    }
    correctAnswerText = currentExample.result;
  }

  if (isCorrect) {
    feedback.innerHTML = "✅ Правильно! Молодец! 🌟";
    feedback.className = "feedback correct";
    stats.correct++;
  } else {
    feedback.innerHTML = `❌ Неправильно! Правильный ответ: <strong>${correctAnswerText}</strong>`;
    feedback.className = "feedback wrong";
    stats.wrong++;

    saveMistake({
      num1: currentExample.num1,
      operator: currentExample.operator,
      num2: currentExample.num2,
      correctAnswer: correctAnswerText,
      userAnswer: userAnswerText,
    });
  }

  stats.total++;
  updateStats();
  saveStudentResults();
  submitBtn.style.display = "none";
  nextBtn.classList.add("show");
}

// Следующий пример
function nextExample() {
  userAnswer = "";
  generateNewExample();
}

// Обновление статистики
function updateStats() {
  correctCount.textContent = stats.correct;
  wrongCount.textContent = stats.wrong;
  totalCount.textContent = stats.total;

  if (stats.total > 0) {
    const percentage = Math.round((stats.correct / stats.total) * 100);
    percentageCount.textContent = percentage + "%";
  } else {
    percentageCount.textContent = "0%";
  }
}

// Сохранение неправильного примера
function saveMistake(mistake) {
  if (!currentStudent.fullName) return;

  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  if (!allResults[currentStudent.fullName]) {
    allResults[currentStudent.fullName] = {
      correct: 0,
      wrong: 0,
      total: 0,
      mistakes: [],
      date: new Date().toLocaleDateString("ru-RU"),
    };
  }

  if (!allResults[currentStudent.fullName].mistakes) {
    allResults[currentStudent.fullName].mistakes = [];
  }

  allResults[currentStudent.fullName].mistakes.push(mistake);
  localStorage.setItem("mathResults", JSON.stringify(allResults));
}

// Показать неправильные примеры для ученика
function showMistakes(studentName) {
  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};
  const studentData = allResults[studentName];

  if (
    !studentData ||
    !studentData.mistakes ||
    studentData.mistakes.length === 0
  ) {
    mistakesContainer.innerHTML =
      '<p style="text-align: center; color: #999; padding: 20px;">Нет ошибок</p>';
  } else {
    mistakesContainer.innerHTML = "";

    studentData.mistakes.forEach((mistake, index) => {
      const mistakeCard = document.createElement("div");
      mistakeCard.className = "mistake-card";

      // Скобки только для деления и умножения
      let num2Display;
      if (
        (mistake.operator === "÷" || mistake.operator === "×") &&
        mistake.num2 < 0
      ) {
        num2Display = `(${mistake.num2})`;
      } else {
        num2Display = mistake.num2;
      }

      mistakeCard.innerHTML = `
        <div class="mistake-number">#${index + 1}</div>
        <div class="mistake-example">
          <span class="mistake-num">${mistake.num1}</span>
          <span class="mistake-op">${mistake.operator}</span>
          <span class="mistake-num">${num2Display}</span>
          <span class="mistake-equals">=</span>
          <span class="mistake-answer">?</span>
        </div>
        <div class="mistake-details">
          <div class="mistake-detail-row">
            <span>Правильный ответ: <strong>${mistake.correctAnswer}</strong></span>
          </div>
          <div class="mistake-detail-row">
            <span>Твой ответ: <strong style="color: #e74c3c;">${mistake.userAnswer}</strong></span>
          </div>
        </div>
      `;

      mistakesContainer.appendChild(mistakeCard);
    });
  }

  mistakesTitle.textContent = `❌ Неправильные примеры (${studentName})`;
  mistakesModal.classList.remove("hidden");
}

// Скрыть модальное окно с ошибками
function hideMistakes() {
  mistakesModal.classList.add("hidden");
}

// Фокус на поле ввода при загрузке
window.addEventListener("load", () => {
  studentLastName.focus();
});
