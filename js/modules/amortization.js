/**
 * Módulo: Amortização Extra
 * Compara cenários: com e sem amortização extra
 * Modos: reduzir prazo ou reduzir parcela
 */
const Amortization = (() => {
  function init() {
    Formatters.applyCurrencyMask(document.getElementById('amort-balance'));
    Formatters.applyCurrencyMask(document.getElementById('amort-extra'));
    document.getElementById('amort-calculate').addEventListener('click', calculate);
    document.querySelectorAll('#module-amortization .form-input').forEach(input => {
      input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    });
  }

  function calculate() {
    const balance = Formatters.parseCurrencyInput(document.getElementById('amort-balance').value);
    const rateRaw = Formatters.parsePercentInput(document.getElementById('amort-rate').value);
    const term = Formatters.parseIntegerInput(document.getElementById('amort-term').value);
    const extra = Formatters.parseCurrencyInput(document.getElementById('amort-extra').value);
    const type = document.getElementById('amort-type').value;

    let valid = true;
    if (!Validators.validatePositive('amort-balance', balance)) valid = false;
    if (!Validators.validateRate('amort-rate', rateRaw)) valid = false;
    if (!Validators.validatePeriod('amort-term', term)) valid = false;
    if (!Validators.validatePositive('amort-extra', extra)) valid = false;
    if (!valid) return;

    if (extra >= balance) {
      Validators.showError('amort-extra', 'A amortização não pode exceder o saldo devedor');
      return;
    }
    Validators.clearError('amort-extra');

    const monthlyRate = rateRaw / 100;

    // Original scenario (Price system)
    const originalPmt = balance * (monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1);
    const original = simulatePrice(balance, monthlyRate, originalPmt, term);

    // After amortization
    const newBalance = balance - extra;
    let amortized;

    if (type === 'reduce-term') {
      // Keep same payment, reduce term
      amortized = simulatePrice(newBalance, monthlyRate, originalPmt, term);
    } else {
      // Keep same term, reduce payment
      const newPmt = newBalance * (monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1);
      amortized = simulatePrice(newBalance, monthlyRate, newPmt, term);
    }

    renderResults(original, amortized, extra, type, originalPmt);
  }

  function simulatePrice(principal, rate, pmt, maxTerm) {
    const rows = [];
    let bal = principal;
    let totalPaid = 0;
    let totalInterest = 0;

    for (let m = 1; m <= maxTerm; m++) {
      if (bal <= 0.01) break;
      const interest = bal * rate;
      let payment = Math.min(pmt, bal + interest);
      const amort = payment - interest;
      bal -= amort;
      if (bal < 0.01) bal = 0;
      totalPaid += payment;
      totalInterest += interest;
      rows.push({ month: m, payment, amort, interest, balance: bal });
    }

    return { rows, totalPaid, totalInterest, finalTerm: rows.length, pmt };
  }

  function renderResults(original, amortized, extraValue, type, originalPmt) {
    const resultsEl = document.getElementById('amort-results');
    resultsEl.classList.add('visible');

    const savings = original.totalPaid - amortized.totalPaid - extraValue;
    const interestSaved = original.totalInterest - amortized.totalInterest;
    const termReduced = original.finalTerm - amortized.finalTerm;

    let specificCard = '';
    if (type === 'reduce-term') {
      specificCard = `
        <div class="result-card">
          <div class="result-label">Prazo Reduzido</div>
          <div class="result-value">${termReduced} meses</div>
        </div>
        <div class="result-card">
          <div class="result-label">Novo Prazo</div>
          <div class="result-value">${amortized.finalTerm} meses</div>
        </div>
      `;
    } else {
      specificCard = `
        <div class="result-card">
          <div class="result-label">Parcela Original</div>
          <div class="result-value">${Formatters.formatCurrency(originalPmt)}</div>
        </div>
        <div class="result-card">
          <div class="result-label">Nova Parcela</div>
          <div class="result-value">${Formatters.formatCurrency(amortized.pmt)}</div>
        </div>
      `;
    }

    document.getElementById('amort-summary').innerHTML = `
      <div class="result-card highlight">
        <div class="result-label">Economia em Juros</div>
        <div class="result-value">${Formatters.formatCurrency(interestSaved)}</div>
      </div>
      ${specificCard}
      <div class="result-card">
        <div class="result-label">Economia Total</div>
        <div class="result-value">${Formatters.formatCurrency(savings > 0 ? savings : 0)}</div>
      </div>
    `;

    // Chart: balance over time — original vs amortized
    const maxLen = Math.max(original.rows.length, amortized.rows.length);
    const step = Math.max(1, Math.floor(maxLen / 24));
    const labels = [];
    const origData = [];
    const amortData = [];

    for (let i = 0; i < maxLen; i++) {
      if (i % step === 0 || i === maxLen - 1) {
        labels.push(i + 1);
        origData.push(original.rows[i] ? original.rows[i].balance : 0);
        amortData.push(amortized.rows[i] ? amortized.rows[i].balance : 0);
      }
    }

    Charts.createLineChart('amort-chart', labels, [
      Charts.makeDataset('Saldo Original', origData, Charts.colors.danger),
      Charts.makeDataset('Saldo com Amortização', amortData, Charts.colors.primary)
    ]);

    // Comparison table
    let rows = `<thead><tr>
      <th>Cenário</th><th>Total Pago</th><th>Total Juros</th><th>Prazo</th><th>Parcela</th>
    </tr></thead><tbody>`;

    rows += `<tr>
      <td style="text-align:left;font-weight:600;">Original</td>
      <td>${Formatters.formatCurrency(original.totalPaid)}</td>
      <td>${Formatters.formatCurrency(original.totalInterest)}</td>
      <td>${original.finalTerm} meses</td>
      <td>${Formatters.formatCurrency(original.pmt)}</td>
    </tr>`;
    rows += `<tr style="color:var(--accent-primary);">
      <td style="text-align:left;font-weight:600;">Com Amortização</td>
      <td>${Formatters.formatCurrency(amortized.totalPaid + extraValue)}</td>
      <td>${Formatters.formatCurrency(amortized.totalInterest)}</td>
      <td>${amortized.finalTerm} meses</td>
      <td>${Formatters.formatCurrency(amortized.pmt)}</td>
    </tr>`;
    rows += `<tr style="color:var(--accent-secondary);">
      <td style="text-align:left;font-weight:600;">Diferença</td>
      <td>${Formatters.formatCurrency(savings > 0 ? savings : 0)}</td>
      <td>${Formatters.formatCurrency(interestSaved)}</td>
      <td>${termReduced} meses</td>
      <td>${Formatters.formatCurrency(original.pmt - amortized.pmt)}</td>
    </tr>`;

    rows += '</tbody>';
    document.getElementById('amort-table').innerHTML = rows;
  }

  return { init };
})();
