(() => {
  const STORAGE_KEY = 'finq_flask_sessions_v1';
  const SUGGESTED_QUESTIONS = [
    'How does compound interest work?',
    'Calculate EMI for a ₹5 lakh loan.',
    'What is the difference between SIP and lump sum?',
    'How can I create a monthly budget?',
    'Explain credit scores.',
    'What is an emergency fund?',
  ];

  const CALCULATORS = [
    {
      id: 'emi',
      label: 'EMI Calculator',
      desc: 'Monthly loan installment & total interest',
      fields: [
        { key: 'principal', label: 'Loan Amount', value: '500000' },
        { key: 'rate', label: 'Annual Interest Rate (%)', value: '9' },
        { key: 'months', label: 'Loan Tenure (Months)', value: '60' },
      ],
    },
    {
      id: 'compound-interest',
      label: 'Compound Interest',
      desc: 'Compounded growth over time',
      fields: [
        { key: 'principal', label: 'Principal Amount', value: '100000' },
        { key: 'rate', label: 'Annual Interest Rate (%)', value: '8' },
        { key: 'years', label: 'Time Period (Years)', value: '5' },
        { key: 'freq', label: 'Compounding / Year (1, 2, 4, 12)', value: '4' },
      ],
    },
    {
      id: 'simple-interest',
      label: 'Simple Interest',
      desc: 'Linear interest on principal',
      fields: [
        { key: 'principal', label: 'Principal Amount', value: '100000' },
        { key: 'rate', label: 'Annual Interest Rate (%)', value: '7.5' },
        { key: 'years', label: 'Time Period (Years)', value: '3' },
      ],
    },
    {
      id: 'sip',
      label: 'SIP Calculator',
      desc: 'Monthly mutual fund wealth projection',
      fields: [
        { key: 'monthly', label: 'Monthly SIP Amount', value: '10000' },
        { key: 'rate', label: 'Expected Annual Return (%)', value: '12' },
        { key: 'years', label: 'Duration (Years)', value: '10' },
      ],
    },
    {
      id: 'savings-goal',
      label: 'Savings Goal',
      desc: 'Monthly saving needed for a target',
      fields: [
        { key: 'target', label: 'Target Goal Amount', value: '1000000' },
        { key: 'current', label: 'Current Savings', value: '150000' },
        { key: 'rate', label: 'Expected Annual Return (%)', value: '7' },
        { key: 'years', label: 'Years', value: '4' },
      ],
    },
    {
      id: 'profit-loss',
      label: 'Profit & Loss',
      desc: 'Net profit, loss & margin',
      fields: [
        { key: 'cost', label: 'Cost Price / Unit', value: '1200' },
        { key: 'sell', label: 'Selling Price / Unit', value: '1500' },
        { key: 'qty', label: 'Quantity', value: '10' },
      ],
    },
    {
      id: 'percentage',
      label: 'Percentage',
      desc: 'X% of Y calculation',
      fields: [
        { key: 'pct', label: 'Percentage (%)', value: '18' },
        { key: 'base', label: 'Base Value', value: '25000' },
      ],
    },
  ];

  function createSession() {
    return {
      id: 'chat-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: 'New Finance Chat',
      messages: [],
      updatedAt: Date.now(),
    };
  }

  function loadSessions() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_) {}
    return [createSession()];
  }

  let sessions = loadSessions();
  let activeSessionId = sessions[0].id;
  let activeCalcId = 'emi';
  let isSending = false;

  const sidebar = document.getElementById('sidebar');
  const sessionListEl = document.getElementById('session-list');
  const sessionCountEl = document.getElementById('session-count');
  const topbarTitleEl = document.getElementById('topbar-title');
  const welcomePanel = document.getElementById('welcome-panel');
  const messageListEl = document.getElementById('message-list');
  const suggestedGridEl = document.getElementById('suggested-grid');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatError = document.getElementById('chat-error');
  const charCount = document.getElementById('char-count');
  const calcTabsEl = document.getElementById('calc-tabs');
  const calcFieldsEl = document.getElementById('calc-fields');
  const calcResultsEl = document.getElementById('calc-results');
  const calcCurrencyEl = document.getElementById('calc-currency');

  function saveSessions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }

  function getActiveSession() {
    return sessions.find((s) => s.id === activeSessionId) || sessions[0];
  }

  function switchView(view) {
    document.getElementById('chat-view').hidden = view !== 'chat';
    document.getElementById('calculators-view').hidden = view !== 'calculators';
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });
    topbarTitleEl.textContent =
      view === 'chat' ? getActiveSession().title : 'Finance Calculators';
  }

  function renderSessions() {
    sessionCountEl.textContent = String(sessions.length);
    sessionListEl.replaceChildren();
    sessions.forEach((session) => {
      const row = document.createElement('div');
      row.className = 'session-item' + (session.id === activeSessionId ? ' active' : '');

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'session-select';
      const titleP = document.createElement('p');
      titleP.textContent = session.title;
      selectBtn.appendChild(titleP);
      selectBtn.addEventListener('click', () => {
        activeSessionId = session.id;
        switchView('chat');
        renderAll();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'session-delete';
      delBtn.textContent = '✕';
      delBtn.setAttribute('aria-label', 'Delete ' + session.title);
      delBtn.addEventListener('click', () => {
        sessions = sessions.filter((s) => s.id !== session.id);
        if (sessions.length === 0) sessions = [createSession()];
        if (activeSessionId === session.id) activeSessionId = sessions[0].id;
        saveSessions();
        renderAll();
      });

      row.append(selectBtn, delBtn);
      sessionListEl.appendChild(row);
    });
  }

  function renderSafeContent(container, text) {
    const lines = String(text || '').split('\n');
    lines.forEach((line) => {
      const p = document.createElement('p');
      p.textContent = line || '\u00A0';
      p.style.margin = '4px 0';
      container.appendChild(p);
    });
  }

  function renderMessages() {
    const session = getActiveSession();
    topbarTitleEl.textContent = session.title;
    const hasMessages = session.messages.length > 0;
    welcomePanel.hidden = hasMessages;
    messageListEl.replaceChildren();

    session.messages.forEach((msg, index) => {
      const row = document.createElement('div');
      row.className = 'msg-row ' + msg.role;

      if (msg.role === 'user') {
        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble-user';
        bubble.textContent = msg.content;
        row.appendChild(bubble);
      } else {
        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble-assistant';

        const header = document.createElement('div');
        header.className = 'msg-header';
        const label = document.createElement('span');
        label.textContent = msg.refused ? 'FinQ · Finance-only guardrail' : 'FinQ · Qwen3';

        const actions = document.createElement('div');
        actions.className = 'msg-actions';

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn-secondary';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', async () => {
          await navigator.clipboard.writeText(msg.content).catch(() => {});
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
        });

        const regenBtn = document.createElement('button');
        regenBtn.type = 'button';
        regenBtn.className = 'btn-secondary';
        regenBtn.textContent = 'Regenerate';
        regenBtn.addEventListener('click', () => regenerateAt(index));

        actions.append(copyBtn, regenBtn);
        header.append(label, actions);

        const body = document.createElement('div');
        renderSafeContent(body, msg.content);
        bubble.append(header, body);
        row.appendChild(bubble);
      }
      messageListEl.appendChild(row);
    });
  }

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    const session = getActiveSession();
    const history = session.messages.map((m) => ({ role: m.role, content: m.content }));

    if (session.messages.length === 0) {
      session.title = trimmed.length > 40 ? trimmed.slice(0, 40) + '...' : trimmed;
    }
    session.messages.push({ role: 'user', content: trimmed });
    session.updatedAt = Date.now();
    saveSessions();
    renderAll();

    isSending = true;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const data = await res.json();
      if (!res.ok) {
        session.messages.push({ role: 'assistant', content: data.error || 'Server error.' });
      } else {
        session.messages.push({
          role: 'assistant',
          content: data.reply,
          refused: Boolean(data.refused),
        });
      }
    } catch (_) {
      session.messages.push({
        role: 'assistant',
        content: 'Network error communicating with Flask server.',
      });
    } finally {
      isSending = false;
      saveSessions();
      renderAll();
    }
  }

  function regenerateAt(assistantIndex) {
    if (isSending) return;
    const session = getActiveSession();
    const userMsg = session.messages[assistantIndex - 1];
    if (!userMsg || userMsg.role !== 'user') return;
    session.messages = session.messages.slice(0, assistantIndex - 1);
    saveSessions();
    sendMessage(userMsg.content);
  }

  function renderCalculators() {
    calcTabsEl.replaceChildren();
    CALCULATORS.forEach((calc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calc-tab' + (calc.id === activeCalcId ? ' active' : '');
      btn.textContent = calc.label;
      btn.addEventListener('click', () => {
        activeCalcId = calc.id;
        renderCalculators();
        runCalculator();
      });
      calcTabsEl.appendChild(btn);
    });

    const active = CALCULATORS.find((c) => c.id === activeCalcId);
    document.getElementById('calc-form-title').textContent = active.label;
    document.getElementById('calc-form-desc').textContent = active.desc;
    calcFieldsEl.replaceChildren();

    active.fields.forEach((f) => {
      const group = document.createElement('div');
      group.className = 'field-group';
      const label = document.createElement('label');
      label.setAttribute('for', 'field-' + f.key);
      label.textContent = f.label;
      const input = document.createElement('input');
      input.id = 'field-' + f.key;
      input.type = 'number';
      input.step = 'any';
      input.value = f.value;
      input.dataset.key = f.key;
      group.append(label, input);
      calcFieldsEl.appendChild(group);
    });
  }

  function runCalculator() {
    const sym = calcCurrencyEl.value;
    const values = {};
    calcFieldsEl.querySelectorAll('input').forEach((inp) => {
      values[inp.dataset.key] = Number(inp.value);
    });

    const fmt = (n) => sym + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let metrics = [];
    let formula = '';
    let explanation = '';

    if (activeCalcId === 'emi') {
      const { principal: P, rate, months: n } = values;
      if (!(P > 0 && rate >= 0 && n > 0)) return showCalcError('Enter positive loan amount and tenure.');
      const r = rate / 12 / 100;
      const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      metrics = [
        { label: 'Monthly EMI', value: fmt(emi) },
        { label: 'Total Interest', value: fmt(total - P) },
        { label: 'Total Payment', value: fmt(total) },
      ];
      formula = 'EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]';
      explanation = 'Equated Monthly Installment keeps loan payments uniform across the tenure.';
    } else if (activeCalcId === 'simple-interest') {
      const { principal: P, rate: R, years: T } = values;
      if (!(P > 0 && R >= 0 && T > 0)) return showCalcError('Enter valid positive values.');
      const si = (P * R * T) / 100;
      metrics = [
        { label: 'Simple Interest', value: fmt(si) },
        { label: 'Maturity Amount', value: fmt(P + si) },
      ];
      formula = 'SI = (P × R × T) / 100';
      explanation = 'Interest earned strictly on the original principal.';
    } else if (activeCalcId === 'compound-interest') {
      const { principal: P, rate: R, years: t, freq: n } = values;
      if (!(P > 0 && R >= 0 && t > 0 && n > 0)) return showCalcError('Enter valid positive values.');
      const A = P * Math.pow(1 + R / 100 / n, n * t);
      metrics = [
        { label: 'Final Amount', value: fmt(A) },
        { label: 'Compound Interest', value: fmt(A - P) },
      ];
      formula = 'A = P × (1 + r / n)^(n × t)';
      explanation = 'Interest compounds on both principal and previously accumulated interest.';
    } else if (activeCalcId === 'sip') {
      const { monthly: P, rate, years } = values;
      if (!(P > 0 && rate >= 0 && years > 0)) return showCalcError('Enter valid positive SIP inputs.');
      const n = Math.round(years * 12);
      const i = rate / 12 / 100;
      const fv = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      metrics = [
        { label: 'Estimated Future Value', value: fmt(fv) },
        { label: 'Wealth Gain', value: fmt(fv - P * n) },
        { label: 'Total Invested', value: fmt(P * n) },
      ];
      formula = 'FV = P × [((1 + i)^n − 1) / i] × (1 + i)';
      explanation = 'Projected corpus assuming constant monthly SIP returns (market returns vary).';
    } else if (activeCalcId === 'savings-goal') {
      const { target, current, rate, years } = values;
      if (!(target > 0 && current >= 0 && rate >= 0 && years > 0)) return showCalcError('Enter valid goal inputs.');
      const n = Math.round(years * 12);
      const i = rate / 12 / 100;
      const grown = current * Math.pow(1 + i, n);
      const gap = Math.max(0, target - grown);
      const pmt = gap === 0 ? 0 : i === 0 ? gap / n : gap / (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
      metrics = [
        { label: 'Required Monthly Saving', value: fmt(pmt) },
        { label: 'Future Value of Current', value: fmt(grown) },
      ];
      formula = 'PMT = (Goal − P₀(1 + i)^n) / [((1 + i)^n − 1) / i × (1 + i)]';
      explanation = 'Monthly contribution needed to achieve your savings target.';
    } else if (activeCalcId === 'profit-loss') {
      const { cost, sell, qty } = values;
      if (!(cost > 0 && sell >= 0 && qty > 0)) return showCalcError('Cost price and quantity must be positive.');
      const diff = (sell - cost) * qty;
      const pct = (diff / (cost * qty)) * 100;
      metrics = [
        { label: diff >= 0 ? 'Net Profit' : 'Net Loss', value: fmt(Math.abs(diff)) },
        { label: diff >= 0 ? 'Profit %' : 'Loss %', value: Math.abs(pct).toFixed(2) + '%' },
      ];
      formula = 'Profit/Loss = (SP − CP) × Qty';
      explanation = 'Measures absolute and percentage gain or loss relative to cost.';
    } else {
      const { pct, base } = values;
      if (!Number.isFinite(pct) || !Number.isFinite(base)) return showCalcError('Enter numeric values.');
      const res = (pct / 100) * base;
      metrics = [
        { label: pct + '% of ' + base, value: res.toFixed(2) },
        { label: 'Remaining', value: (base - res).toFixed(2) },
      ];
      formula = 'Result = (Percentage / 100) × Base Value';
      explanation = 'Computes proportional financial shares, discounts, or tax amounts.';
    }

    calcResultsEl.replaceChildren();
    const grid = document.createElement('div');
    grid.className = 'metrics-grid';
    metrics.forEach((m) => {
      const box = document.createElement('div');
      box.className = 'metric-box';
      const lbl = document.createElement('div');
      lbl.className = 'metric-label';
      lbl.textContent = m.label;
      const val = document.createElement('div');
      val.className = 'metric-value tabular-nums';
      val.textContent = m.value;
      box.append(lbl, val);
      grid.appendChild(box);
    });

    const fBox = document.createElement('pre');
    fBox.className = 'formula-box';
    fBox.textContent = formula;

    const exp = document.createElement('p');
    exp.textContent = explanation;
    exp.style.color = '#475569';
    exp.style.fontSize = '14px';

    calcResultsEl.append(grid, fBox, exp);
  }

  function showCalcError(msg) {
    calcResultsEl.replaceChildren();
    const p = document.createElement('p');
    p.className = 'form-error';
    p.textContent = msg;
    calcResultsEl.appendChild(p);
  }

  function renderAll() {
    renderSessions();
    renderMessages();
  }

  SUGGESTED_QUESTIONS.forEach((q) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggested-btn';
    btn.textContent = q;
    btn.addEventListener('click', () => sendMessage(q));
    suggestedGridEl.appendChild(btn);
  });

  document.getElementById('new-chat-btn').addEventListener('click', () => {
    const fresh = createSession();
    sessions.unshift(fresh);
    activeSessionId = fresh.id;
    saveSessions();
    switchView('chat');
    renderAll();
  });

  document.getElementById('clear-chat-btn').addEventListener('click', () => {
    const s = getActiveSession();
    s.messages = [];
    s.title = 'New Finance Chat';
    saveSessions();
    renderAll();
  });

  document.getElementById('jump-calc-btn').addEventListener('click', () => switchView('calculators'));
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
  });

  document.getElementById('open-sidebar-btn').addEventListener('click', () => sidebar.classList.add('open'));
  document.getElementById('close-sidebar-btn').addEventListener('click', () => sidebar.classList.remove('open'));

  chatInput.addEventListener('input', () => {
    charCount.textContent = chatInput.value.length + '/2000';
    chatError.hidden = true;
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput.value.trim()) {
      chatError.textContent = 'Please enter a finance-related question.';
      chatError.hidden = false;
      return;
    }
    const text = chatInput.value;
    chatInput.value = '';
    charCount.textContent = '0/2000';
    sendMessage(text);
  });

  document.getElementById('calc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runCalculator();
  });
  document.getElementById('calc-reset-btn').addEventListener('click', () => {
    renderCalculators();
    runCalculator();
  });
  calcCurrencyEl.addEventListener('change', runCalculator);

  renderAll();
  renderCalculators();
  runCalculator();
})();
