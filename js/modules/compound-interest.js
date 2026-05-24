/**
 * Módulo: Juros Compostos
 * M = C × (1 + i)^n + PMT × [((1+i)^n - 1) / i]
 */
const CompoundInterest = (() => {
  function init() {
    // Currency masks
    Formatters.applyCurrencyMask(document.getElementById('ci-capital'));
    Formatters.applyCurrencyMask(document.getElementById('ci-contribution'));

    // Calculate button
    document.getElementById('ci-calculate').addEventListener('click', calculate);

    // Enter key
    document.querySelectorAll('#module-compound-interest .form-input').forEach(input => {
      input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    });
  }

  function calculate() {
    const capital = Formatters.parseCurrencyInput(document.getElementById('ci-capital').value);
    const rateRaw = Formatters.parsePercentInput(document.getElementById('ci-rate').value);
    const ratePeriod = document.getElementById('ci-rate-period').value;
    const periodRaw = Formatters.parseIntegerInput(document.getElementById('ci-period').value);
    const periodType = document.getElementById('ci-period-type').value;
    const contribution = Formatters.parseCurrencyInput(document.getElementById('ci-contribution').value);

    // Validations
    let valid = true;
    if (!Validators.validatePositive('ci-capital', capital)) valid = false;
    if (!Validators.validateRate('ci-rate', rateRaw)) valid = false;
    if (!Validators.validatePeriod('ci-period', periodRaw)) valid = false;
    if (!valid) return;

    // Convert to monthly rate and months
    let monthlyRate;
    if (ratePeriod === 'yearly') {
      monthlyRate = Math.pow(1 + rateRaw / 100, 1 / 12) - 1;
    } else {
      monthlyRate = rateRaw / 100;
    }

    const months = periodType === 'years' ? periodRaw * 12 : periodRaw;

    // Build monthly data
    const data = [];
    let balance = capital;
    let totalInvested = capital;
    let totalInterest = 0;

    data.push({ month: 0, balance, invested: capital, interestMonth: 0, interestAccum: 0 });

    for (let m = 1; m <= months; m++) {
      const interestMonth = balance * monthlyRate;
      balance += interestMonth + contribution;
      totalInvested += contribution;
      totalInterest += interestMonth;

      data.push({
        month: m,
        balance,
        invested: totalInvested,
        interestMonth,
        interestAccum: totalInterest
      });
    }

    renderResults(data, balance, totalInvested, totalInterest, months);
  }

  function renderResults(data, montante, totalInvested, totalInterest, months) {
    const resultsEl = document.getElementById('ci-results');
    resultsEl.classList.add('visible');

    // Summary cards
    document.getElementById('ci-summary').innerHTML = `
      <div class="result-card highlight">
        <div class="result-label">Montante Final</div>
        <div class="result-value">${Formatters.formatCurrency(montante)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Total Investido</div>
        <div class="result-value">${Formatters.formatCurrency(totalInvested)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Juros Ganhos</div>
        <div class="result-value">${Formatters.formatCurrency(totalInterest)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Rendimento</div>
        <div class="result-value">${Formatters.formatPercent(((montante / totalInvested) - 1) * 100)}</div>
      </div>
    `;

    // Chart - show only selected labels to avoid crowding
    const step = Math.max(1, Math.floor(data.length / 24));
    const labels = data.filter((_, i) => i % step === 0 || i === data.length - 1).map(d => d.month);
    const balanceData = data.filter((_, i) => i % step === 0 || i === data.length - 1).map(d => d.balance);
    const investedData = data.filter((_, i) => i % step === 0 || i === data.length - 1).map(d => d.invested);

    Charts.createLineChart('ci-chart', labels, [
      Charts.makeDataset('Montante', balanceData, Charts.colors.primary),
      Charts.makeDataset('Total Investido', investedData, Charts.colors.secondary)
    ]);

    // Table
    const tableEl = document.getElementById('ci-table');
    let rows = `<thead><tr>
      <th>Mês</th><th>Aporte</th><th>Juros do Mês</th><th>Juros Acumulados</th><th>Montante</th>
    </tr></thead><tbody>`;

    data.forEach(d => {
      if (d.month === 0) return;
      rows += `<tr>
        <td>${d.month}</td>
        <td>${Formatters.formatCurrency(d.month === 1 ? d.invested : d.invested - data[d.month - 1].invested)}</td>
        <td>${Formatters.formatCurrency(d.interestMonth)}</td>
        <td>${Formatters.formatCurrency(d.interestAccum)}</td>
        <td>${Formatters.formatCurrency(d.balance)}</td>
      </tr>`;
    });

    rows += '</tbody>';
    tableEl.innerHTML = rows;
  }

  return { init };
})();
