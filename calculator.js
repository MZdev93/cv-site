(() => {
  'use strict';

  const root = document.getElementById('calc-app');
  if (!root) return;

  const lang = document.documentElement.lang === 'nl' ? 'nl' : 'en';
  const messages = {
    nl: {
      empty: 'Voer eerst een berekening in.', invalid: 'Ongeldige expressie. Controleer de getallen en haakjes.',
      division: 'Delen door nul is niet toegestaan.', long: 'De expressie is te lang.',
      historyConfirm: 'Berekeningengeschiedenis wissen?', cleared: 'Invoer gewist.',
      memorySaved: 'Waarde opgeslagen in het geheugen.', memoryEmpty: 'Het geheugen is leeg.',
      historyCleared: 'Geschiedenis gewist.', result: 'Berekening uitgevoerd.', error: 'Berekening kan niet worden uitgevoerd.',
      reuse: 'Expressie terugzetten',
    },
    en: {
      empty: 'Enter a calculation first.', invalid: 'Invalid expression. Check the numbers and parentheses.',
      division: 'Division by zero is not allowed.', long: 'The expression is too long.',
      historyConfirm: 'Clear calculation history?', cleared: 'Expression cleared.',
      memorySaved: 'Value stored in memory.', memoryEmpty: 'Memory is empty.',
      historyCleared: 'History cleared.', result: 'Calculation complete.', error: 'Calculation could not be completed.',
      reuse: 'Restore expression',
    },
  }[lang];

  const expressionOutput = document.getElementById('calc-expression');
  const resultOutput = document.getElementById('calc-result');
  const errorOutput = document.getElementById('calc-error');
  const memoryIndicator = document.getElementById('calc-memory-indicator');
  const memoryValue = document.getElementById('calc-memory-value');
  const historyList = document.getElementById('calc-history-list');
  const historyKey = 'cv-calculator-history-v1';
  const memoryKey = 'cv-calculator-memory-v1';
  const maxHistory = 12;
  let expression = '';
  let result = 0;
  let hasResult = false;
  let memory = 0;
  let hasMemory = false;
  let history = [];

  const numberFormat = new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-US', {
    maximumSignificantDigits: 12,
  });

  function formatNumber(value) {
    if (!Number.isFinite(value)) return '—';
    const clean = Object.is(value, -0) ? 0 : Number.parseFloat(value.toPrecision(12));
    if (clean !== 0 && (Math.abs(clean) >= 1e12 || Math.abs(clean) < 1e-8)) {
      return clean.toExponential(6).replace('.', lang === 'nl' ? ',' : '.');
    }
    return numberFormat.format(clean);
  }

  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function setError(message = '') {
    errorOutput.textContent = message;
    root.classList.toggle('has-error', Boolean(message));
  }

  function updateDisplay() {
    expressionOutput.textContent = expression ? expression.replaceAll('*', '×').replaceAll('/', '÷') : '0';
    resultOutput.textContent = formatNumber(hasResult ? result : 0);
    memoryIndicator.hidden = !hasMemory;
    memoryValue.textContent = hasMemory ? formatNumber(memory) : (lang === 'nl' ? 'Leeg' : 'Empty');
  }

  function tokenize(source) {
    if (!source.trim()) throw new Error('EMPTY');
    if (source.length > 80) throw new Error('LONG');
    const tokens = [];
    let index = 0;

    while (index < source.length) {
      const char = source[index];
      if (/\s/.test(char)) { index += 1; continue; }

      if (/[0-9.]/.test(char)) {
        const start = index;
        let decimalSeen = false;
        while (index < source.length && /[0-9.]/.test(source[index])) {
          if (source[index] === '.') {
            if (decimalSeen) throw new Error('INVALID');
            decimalSeen = true;
          }
          index += 1;
        }
        const raw = source.slice(start, index);
        if (raw === '.' || !Number.isFinite(Number(raw))) throw new Error('INVALID');
        tokens.push({ type: 'number', value: Number(raw) });
        continue;
      }

      if ('+-*/()'.includes(char)) {
        tokens.push({ type: char, value: char });
        index += 1;
        continue;
      }
      throw new Error('INVALID');
    }
    if (tokens.length > 60) throw new Error('LONG');
    return tokens;
  }

  function evaluate(source) {
    const tokens = tokenize(source);
    let position = 0;
    const peek = () => tokens[position];
    const take = () => tokens[position++];

    function primary() {
      const token = take();
      if (!token) throw new Error('INVALID');
      if (token.type === 'number') return token.value;
      if (token.type === '(') {
        const value = expressionRule();
        if (!peek() || take().type !== ')') throw new Error('INVALID');
        return value;
      }
      throw new Error('INVALID');
    }

    function unary() {
      const token = peek();
      if (token && (token.type === '+' || token.type === '-')) {
        take();
        const value = unary();
        return token.type === '-' ? -value : value;
      }
      return primary();
    }

    function term() {
      let value = unary();
      while (peek() && (peek().type === '*' || peek().type === '/')) {
        const operator = take().type;
        const right = unary();
        if (operator === '/' && right === 0) throw new Error('DIVISION');
        value = operator === '*' ? value * right : value / right;
      }
      return value;
    }

    function expressionRule() {
      let value = term();
      while (peek() && (peek().type === '+' || peek().type === '-')) {
        const operator = take().type;
        const right = term();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }

    const output = expressionRule();
    if (position !== tokens.length || !Number.isFinite(output)) throw new Error('INVALID');
    return Number.parseFloat(output.toPrecision(12));
  }

  function renderHistory() {
    historyList.replaceChildren();
    if (!history.length) {
      const empty = document.createElement('li');
      empty.className = 'calc-history-empty';
      empty.textContent = lang === 'nl' ? 'Je berekeningen verschijnen hier.' : 'Your calculations will appear here.';
      historyList.append(empty);
      return;
    }

    history.forEach((entry, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calc-history-entry';
      button.dataset.historyIndex = String(index);
      button.setAttribute('aria-label', `${messages.reuse}: ${entry.expression} = ${formatNumber(entry.result)}`);
      const source = document.createElement('span');
      source.className = 'calc-history-expression';
      source.textContent = entry.expression;
      const value = document.createElement('strong');
      value.className = 'calc-history-value';
      value.textContent = `= ${formatNumber(entry.result)}`;
      button.append(source, value);
      item.append(button);
      historyList.append(item);
    });
  }

  function compute() {
    setError();
    try {
      const value = evaluate(expression);
      result = value;
      hasResult = true;
      history.unshift({ expression, result: value, createdAt: Date.now() });
      history = history.slice(0, maxHistory);
      save(historyKey, history);
      renderHistory();
      updateDisplay();
      errorOutput.textContent = messages.result;
      root.classList.remove('has-error');
      return true;
    } catch (error) {
      const code = error instanceof Error ? error.message : 'INVALID';
      const map = { EMPTY: messages.empty, INVALID: messages.invalid, DIVISION: messages.division, LONG: messages.long };
      setError(map[code] || messages.error);
      return false;
    }
  }

  function append(value) {
    setError();
    if (hasResult && /[0-9.]|\(/.test(value)) expression = '';
    else if (hasResult && ['+', '-', '*', '/'].includes(value)) expression = String(result);
    hasResult = false;
    if (expression.length >= 80) { setError(messages.long); return; }
    expression += value;
    updateDisplay();
  }

  function clear() {
    expression = '';
    result = 0;
    hasResult = false;
    setError();
    updateDisplay();
    errorOutput.textContent = messages.cleared;
  }

  function backspace() {
    setError();
    if (hasResult) { expression = String(result); hasResult = false; }
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function currentValue() {
    if (hasResult) return result;
    return evaluate(expression);
  }

  function doMemory(action) {
    setError();
    if (action === 'memory-clear') {
      memory = 0; hasMemory = false; save(memoryKey, { memory, hasMemory });
      updateDisplay(); return;
    }
    if (action === 'memory-recall') {
      if (!hasMemory) { setError(messages.memoryEmpty); return; }
      append(String(memory)); return;
    }
    let value;
    try { value = currentValue(); }
    catch (error) {
      const code = error instanceof Error ? error.message : 'INVALID';
      setError(code === 'DIVISION' ? messages.division : code === 'EMPTY' ? messages.empty : messages.invalid);
      return;
    }
    if (action === 'memory-store') memory = value;
    if (action === 'memory-add') memory = (hasMemory ? memory : 0) + value;
    if (action === 'memory-subtract') memory = (hasMemory ? memory : 0) - value;
    hasMemory = true;
    save(memoryKey, { memory, hasMemory });
    updateDisplay();
    errorOutput.textContent = messages.memorySaved;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.calcValue !== undefined) {
      append(button.dataset.calcValue);
      return;
    }

    const action = button.dataset.calcAction;
    if (action === 'clear') clear();
    else if (action === 'backspace') backspace();
    else if (action === 'calculate') compute();
    else if (action === 'answer') append(String(result));
    else if (action?.startsWith('memory-')) doMemory(action);
  });

  historyList.addEventListener('click', event => {
    const button = event.target.closest('[data-history-index]');
    if (!button) return;
    const entry = history[Number(button.dataset.historyIndex)];
    if (!entry) return;
    expression = entry.expression;
    hasResult = false;
    setError();
    updateDisplay();
  });

  document.getElementById('calc-history-clear').addEventListener('click', () => {
    if (!history.length) return;
    if (!window.confirm(messages.historyConfirm)) return;
    history = [];
    save(historyKey, history);
    renderHistory();
    errorOutput.textContent = messages.historyCleared;
  });

  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
    const key = event.key;
    if (/^[0-9.]$/.test(key)) { event.preventDefault(); append(key); }
    else if (key === ',') { event.preventDefault(); append('.'); }
    else if (['+', '-', '*', '/', '(', ')'].includes(key)) { event.preventDefault(); append(key); }
    else if (key === 'Enter' || key === '=') { event.preventDefault(); compute(); }
    else if (key === 'Backspace') { event.preventDefault(); backspace(); }
    else if (key === 'Escape') { event.preventDefault(); clear(); }
  });

  const savedMemory = load(memoryKey, null);
  if (savedMemory && Number.isFinite(savedMemory.memory)) {
    memory = savedMemory.memory;
    hasMemory = Boolean(savedMemory.hasMemory);
  }
  const savedHistory = load(historyKey, []);
  if (Array.isArray(savedHistory)) {
    history = savedHistory.filter(entry => entry && typeof entry.expression === 'string' && Number.isFinite(entry.result)).slice(0, maxHistory);
  }
  renderHistory();
  updateDisplay();
})();
