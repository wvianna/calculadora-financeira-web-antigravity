/**
 * Módulo: Financiamento (SAC e Price)
 */
const Financing = (() => {
  function init() {
    Formatters.applyCurrencyMask(document.getElementById('fin-amount'));
    Formatters.applyCurrencyMask(document.getElementById('fin-down'));
    document.getElementById('fin-calculate').addEventListener('click', calculate);
    document.querySelectorAll('#module-financing .form-input').forEach(input => {
      input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    });
  }

  function calculate() {
    const amount = Formatters.parseCurrencyInput(document.getElementById('fin-amount').value);
    const down = Formatters.parseCurrencyInput(document.getElementById('fin-down').value);
    const rateRaw = Formatters.parsePercentInput(document.getElementById('fin-rate').value);
    const ratePeriod = document.getElementById('fin-rate-period').value;
    const term = Formatters.parseIntegerInput(document.getElementById('fin-term').value);
    const system = document.getElementById('fin-system').value;

    let valid = true;
    if (!Validators.validatePositive('fin-amount', amount)) valid = false;
    if (!Validators.validateRate('fin-rate', rateRaw)) valid = false;
    if (!Validators.validatePeriod('fin-term', term)) valid = false;
    if (!valid) return;

    let monthlyRate;
    if (ratePeriod === 'yearly') {
      monthlyRate = Math.pow(1 + rateRaw / 100, 1 / 12) - 1;
    } else {
      monthlyRate = rateRaw / 100;
    }

    const principal = amount - down;
    if (principal <= 0) {
      Validators.showError('fin-amount', 'O valor financiado deve ser positivo');
      return;
    }

    const data = system === 'sac' ? calculateSAC(principal, monthlyRate, term) : calculatePrice(principal, monthlyRate, term);
    renderResults(data, system);
  }

  function calculatePrice(principal, rate, term) {
    const pmt = principal * (rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1);
    const rows = [];
    let balance = principal;
    let totalPaid = 0;
    let totalInterest = 0;

    for (let m = 1; m <= term; m++) {
      const interest = balance * rate;
      const amort = pmt - interest;
      balance -= amort;
      if (balance < 0.01) balance = 0;
      totalPaid += pmt;
      totalInterest += interest;
      rows.push({ month: m, payment: pmt, amort, interest, balance });
    }

    return { rows, totalPaid, totalInterest, firstPayment: pmt, lastPayment: pmt };
  }

  function calculateSAC(principal, rate, term) {
    const amortConst = principal / term;
    const rows = [];
    let balance = principal;
    let totalPaid = 0;
    let totalInterest = 0;

    for (let m = 1; m <= term; m++) {
      const interest = balance * rate;
      const payment = amortConst + interest;
      balance -= amortConst;
      if (balance < 0.01) balance = 0;
      totalPaid += payment;
      totalInterest += interest;
      rows.push({ month: m, payment, amort: amortConst, interest, balance });
    }

    return {
      rows, totalPaid, totalInterest,
      firstPayment: rows[0].payment,
      lastPayment: rows[rows.length - 1].payment
    };
  }

  function renderResults(data, system) {
    const resultsEl = document.getElementById('fin-results');
    resultsEl.classList.add('visible');

    const summaryHtml = `
      <div class="result-card highlight">
        <div class="result-label">${system === 'sac' ? '1ª Parcela' : 'Parcela Fixa'}</div>
        <div class="result-value">${Formatters.formatCurrency(data.firstPayment)}</div>
      </div>
      ${system === 'sac' ? `<div class="result-card">
        <div class="result-label">Última Parcela</div>
        <div class="result-value">${Formatters.formatCurrency(data.lastPayment)}</div>
      </div>` : ''}
      <div class="result-card">
        <div class="result-label">Total Pago</div>
        <div class="result-value">${Formatters.formatCurrency(data.totalPaid)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Total de Juros</div>
        <div class="result-value">${Formatters.formatCurrency(data.totalInterest)}</div>
      </div>
    `;
    document.getElementById('fin-summary').innerHTML = summaryHtml;

    // Chart
    const step = Math.max(1, Math.floor(data.rows.length / 24));
    const filtered = data.rows.filter((_, i) => i % step === 0 || i === data.rows.length - 1);
    const labels = filtered.map(d => d.month);

    Charts.createLineChart('fin-chart', labels, [
      Charts.makeDataset('Saldo Devedor', filtered.map(d => d.balance), Charts.colors.primary),
      Charts.makeDataset('Parcela', filtered.map(d => d.payment), Charts.colors.secondary, false)
    ]);

    // Table
    let rows = `<thead><tr>
      <th>Nº</th><th>Amortização</th><th>Juros</th><th>Parcela</th><th>Saldo Devedor</th>
    </tr></thead><tbody>`;
    data.rows.forEach(d => {
      rows += `<tr>
        <td>${d.month}</td>
        <td>${Formatters.formatCurrency(d.amort)}</td>
        <td>${Formatters.formatCurrency(d.interest)}</td>
        <td>${Formatters.formatCurrency(d.payment)}</td>
        <td>${Formatters.formatCurrency(d.balance)}</td>
      </tr>`;
    });
    rows += '</tbody>';
    document.getElementById('fin-table').innerHTML = rows;
  }

  return { init };
})();
