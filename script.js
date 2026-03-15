// Referencias a elementos del DOM
const display = document.getElementById("display");
const miniHistory = document.getElementById("miniHistory");
const historyList = document.getElementById("historyList");
const emptyHistory = document.getElementById("emptyHistory");
const buttons = document.querySelectorAll("button");

// Variables que controlan el estado interno de la calculadora
let currentInput = "0";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;
let history = [];

// Actualiza el valor visible en la pantalla principal
function updateDisplay() {
  display.value = currentInput;
}

// Actualiza el historial visual
function updateHistoryUI() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    emptyHistory.style.display = "block";
    return;
  }

  emptyHistory.style.display = "none";

  history
    .slice()
    .reverse()
    .forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      historyList.appendChild(li);
    });
}

// Introduce un número en pantalla
function inputDigit(digit) {
  if (currentInput === "Error") {
    currentInput = digit;
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (waitingForSecondOperand) {
    currentInput = digit;
    waitingForSecondOperand = false;
  } else {
    currentInput = currentInput === "0" ? digit : currentInput + digit;
  }

  updateDisplay();
}

// Añade un decimal si todavía no existe
function inputDecimal() {
  if (currentInput === "Error") {
    currentInput = "0.";
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (waitingForSecondOperand) {
    currentInput = "0.";
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (!currentInput.includes(".")) {
    currentInput += ".";
    updateDisplay();
  }
}

// Reinicia por completo la calculadora
function clearCalculator() {
  currentInput = "0";
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;
  miniHistory.textContent = "";
  updateDisplay();
}

// Borra el último carácter introducido
function deleteLast() {
  if (currentInput === "Error") {
    clearCalculator();
    return;
  }

  if (waitingForSecondOperand) return;

  if (currentInput.length > 1) {
    currentInput = currentInput.slice(0, -1);
  } else {
    currentInput = "0";
  }

  updateDisplay();
}

// Cambia el signo del número actual
function toggleSign() {
  if (currentInput === "0" || currentInput === "Error") return;

  currentInput = String(parseFloat(currentInput) * -1);
  updateDisplay();
}

// Convierte el número actual en porcentaje
function applyPercent() {
  if (currentInput === "Error") return;

  currentInput = String(parseFloat(currentInput) / 100);
  updateDisplay();
}

// Función que realiza el cálculo matemático
function calculate(first, second, op) {
  switch (op) {
    case "+":
      return first + second;
    case "-":
      return first - second;
    case "*":
      return first * second;
    case "/":
      return second === 0 ? "Error" : first / second;
    default:
      return second;
  }
}

// Gestiona la pulsación de operadores
function handleOperator(nextOperator) {
  if (currentInput === "Error") return;

  const inputValue = parseFloat(currentInput);

  // Si ya había un operador seleccionado pero aún no se escribió el segundo número,
  // simplemente cambia el operador
  if (operator && waitingForSecondOperand) {
    operator = nextOperator;
    miniHistory.textContent = `${trimNumber(firstOperand)} ${formatOperator(operator)}`;
    return;
  }

  // Si no hay primer operando, se guarda
  if (firstOperand === null) {
    firstOperand = inputValue;
  } else if (operator) {
    const result = calculate(firstOperand, inputValue, operator);

    // Control del error al dividir entre cero
    if (result === "Error") {
      currentInput = "Error";
      miniHistory.textContent = "No se puede dividir entre 0";
      firstOperand = null;
      operator = null;
      waitingForSecondOperand = false;
      updateDisplay();
      return;
    }

    // Se guarda la operación resuelta en el historial
    const operationText = `${trimNumber(firstOperand)} ${formatOperator(operator)} ${trimNumber(inputValue)} = ${trimNumber(result)}`;
    history.push(operationText);

    // Solo se conservan las últimas 8 operaciones
    if (history.length > 8) history.shift();

    updateHistoryUI();

    currentInput = String(result);
    firstOperand = result;
  }

  waitingForSecondOperand = true;
  operator = nextOperator;
  miniHistory.textContent = `${trimNumber(firstOperand)} ${formatOperator(operator)}`;
  updateDisplay();
}

// Ejecuta el cálculo final cuando se pulsa "="
function performCalculation() {
  if (currentInput === "Error") return;
  if (operator === null || waitingForSecondOperand) return;

  const secondOperand = parseFloat(currentInput);
  const result = calculate(firstOperand, secondOperand, operator);

  if (result === "Error") {
    currentInput = "Error";
    miniHistory.textContent = "No se puede dividir entre 0";
  } else {
    const operationText = `${trimNumber(firstOperand)} ${formatOperator(operator)} ${trimNumber(secondOperand)} = ${trimNumber(result)}`;
    history.push(operationText);

    if (history.length > 8) history.shift();

    updateHistoryUI();
    miniHistory.textContent = operationText;
    currentInput = String(result);
  }

  // Reinicio parcial tras terminar una operación
  firstOperand = null;
  operator = null;
  waitingForSecondOperand = false;
  updateDisplay();
}

// Convierte los operadores técnicos en símbolos más visuales
function formatOperator(op) {
  if (op === "*") return "×";
  if (op === "/") return "÷";
  if (op === "-") return "−";
  return op;
}

// Limpia decimales innecesarios en resultados
function trimNumber(num) {
  const fixed = Number(num.toFixed(10));
  return String(fixed);
}

// Eventos para todos los botones de la calculadora
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    // Botones que tienen un valor: números, decimal y operadores
    if (value !== undefined) {
      if (/^[0-9]$/.test(value)) {
        inputDigit(value);
      } else if (value === ".") {
        inputDecimal();
      } else {
        handleOperator(value);
      }
      return;
    }

    // Botones que ejecutan acciones concretas
    switch (action) {
      case "clear":
        clearCalculator();
        break;
      case "delete":
        deleteLast();
        break;
      case "percent":
        applyPercent();
        break;
      case "sign":
        toggleSign();
        break;
      case "equals":
        performCalculation();
        break;
    }
  });
});

// Soporte de teclado físico
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(key)) {
    handleOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    performCalculation();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape") {
    clearCalculator();
  } else if (key === "%") {
    applyPercent();
  }
});

// Estado inicial de la calculadora al cargar la página
updateDisplay();
updateHistoryUI();