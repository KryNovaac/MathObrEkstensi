console.log("Quiz Auto Solver aktif! (Fix Pembagian ÷ dan Parentheses)");

// Fungsi hitung ekspresi math lengkap
function calculateExpression(expression) {
  // Clean: hapus spasi, unicode minus, =
  let expr = expression.replace(/ /g, '').replace(/−/g, '-').replace(/=$/, '').trim();

  // FIX OPERATOR SPESIAL MathJax
  expr = expr.replace(/×/g, '*');  // Perkalian × → *
  expr = expr.replace(/:/g, '/');   // Pembagian : → /
  expr = expr.replace(/÷/g, '/');   // Pembagian ÷ → / (fix baru)

  // Tokenizer
  const tokens = [];
  let i = 0;
  const n = expr.length;
  while (i < n) {
    let char = expr[i];
    if (/\d|\./.test(char)) {
      // Parse angka (bisa desimal)
      let num = '';
      while (i < n && (/\d|\./.test(expr[i]))) {
        num += expr[i];
        i++;
      }
      tokens.push(parseFloat(num));
      continue;
    } else if (/[+\-*/()]/.test(char)) {
      // Handle unary minus/plus (di awal atau setelah operator/( )
      if (/[+-]/.test(char) && (i === 0 || /[+\-*/(]/.test(expr[i - 1]))) {
        let unary = char;
        i++;
        let numStr = unary;
        while (i < n && (/\d|\./.test(expr[i]))) {
          numStr += expr[i];
          i++;
        }
        tokens.push(parseFloat(numStr));
        continue;
      } else {
        tokens.push(char);
        i++;
      }
    } else {
      i++; // Skip karakter invalid
    }
  }

  // Infix to Postfix (Shunting-yard algorithm)
  function infixToPostfix(tokens) {
    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const output = [];
    const operators = [];
    for (let token of tokens) {
      if (typeof token === 'number') {
        output.push(token);
      } else if (token in precedence) {
        while (operators.length && operators[operators.length - 1] !== '(' &&
               precedence[operators[operators.length - 1]] >= precedence[token]) {
          output.push(operators.pop());
        }
        operators.push(token);
      } else if (token === '(') {
        operators.push(token);
      } else if (token === ')') {
        while (operators.length && operators[operators.length - 1] !== '(') {
          output.push(operators.pop());
        }
        if (operators.length && operators[operators.length - 1] === '(') operators.pop();
      }
    }
    while (operators.length) output.push(operators.pop());
    return output;
  }

  // Evaluate Postfix
  function evaluatePostfix(postfix) {
    const stack = [];
    for (let token of postfix) {
      if (typeof token === 'number') {
        stack.push(token);
      } else {
        const b = stack.pop();
        const a = stack.pop();
        if (token === '+') stack.push(a + b);
        else if (token === '-') stack.push(a - b);
        else if (token === '*') stack.push(a * b);
        else if (token === '/') stack.push(a / b);
      }
    }
    return stack.length ? stack[0] : NaN;
  }

  const postfix = infixToPostfix(tokens);
  let result = evaluatePostfix(postfix);

  // Jika hasil integer, hilangkan .0 (untuk negatif juga)
  if (Number.isInteger(result)) result = Math.floor(result);

  return result;
}

// Fungsi utama proses soal
function processQuestion() {
  const activeItem = document.querySelector('.question-item:not([style*="display: none"])');
  if (!activeItem) return;

  const mathElement = activeItem.querySelector('mjx-assistive-mml math');
  const inputField = activeItem.querySelector('input.answer-input');

  if (!mathElement || !inputField) return;

  let equation = mathElement.textContent.trim();

  console.log("Soal terdeteksi:", equation);

  const result = calculateExpression(equation);

  if (isNaN(result)) {
    console.error("Gagal hitung soal:", equation);
    return;
  }

  console.log("Jawaban dihitung:", result);

  const resultStr = result.toString();
  if (inputField.value !== resultStr) {
    inputField.value = resultStr;

    inputField.dispatchEvent(new Event('input', { bubbles: true }));
    inputField.dispatchEvent(new Event('change', { bubbles: true }));
    inputField.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
  }

  // Auto klik Lanjut
  const nextButton = activeItem.querySelector('button.btn-next');
  if (nextButton && !nextButton.disabled && !nextButton.classList.contains('btn-next-disabled')) {
    setTimeout(() => {
      nextButton.click();
      console.log("Otomatis klik Lanjut");
    }, 600);
  }
}

// Observer & initial run (sama seperti sebelumnya)
const observer = new MutationObserver((mutations) => {
  let shouldProcess = false;
  for (const mutation of mutations) {
    if (mutation.type === 'childList' || mutation.type === 'attributes') {
      shouldProcess = true;
      break;
    }
  }
  if (shouldProcess) setTimeout(processQuestion, 400);
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['style', 'class']
});

setTimeout(processQuestion, 1500);