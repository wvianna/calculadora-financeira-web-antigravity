/**
 * Módulo: Investimentos
 * Compara tipos: CDB, LCI/LCA, Poupança, Tesouro Direto
 * IR regressivo: 22.5% (até 180d), 20% (181-360d), 17.5% (361-720d), 15% (>720d)
 */
const Investments = (() => {
  const IR_BANDS = [
    { maxDays: 180, rate: 0.225 },
    { maxDays: 360, rate: 0.20 },
    { maxDays: 720, rate: 0.175 },
    { maxDays: Infinity, rate: 0.15 }
  ];

  const TYPES = {
    cdb:      { name: 'CDB (100% CDI)',       factor: 1.00, taxable: true },
    lci:      { name: 'LCI/LCA (90% CDI)',     factor: 0.90, taxable: false },
    poupanca: { name: 'Poupança (70% Selic)',   factor: 0.70, taxable: false },
    tesouro:  { name: 'Tesouro (100% Selic)',   factor: 1.00, taxable: true }
  };

  function init() {
    Formatters.applyCurrencyMask(document.getElementById('inv-initial'));
    Formatters.applyCurrencyMask(document.getElementById('inv-contribution'));
    document.getElementById('inv-calculate').addEventListener('click', calculate);
    document.querySelectorAll('#module-investments .form-input').forEach(input => {
      input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    });
  }

  function getIRRate(days) {
    for (const band of IR_BANDS) {
      if (days <= band.maxDays) return band.rate;
    }
    return 0.15;
  }

  function simulateInvestment(initial, contribution, annualRate, months, type) {
    const t = TYPES[type];
    const effectiveAnnual = annualRate * t.factor;
    const monthlyRate = Math.pow(1 + effectiveAnnual / 100, 1 / 12) - 1;

    let balance = initial;
    let totalInvested = initial;
    const monthlyData = [{ month: 0, balance, invested: initial }];

    for (let m = 1; m <= months; m++) {
      balance = balance * (1 + monthlyRate) + contribution;
      totalInvested += contribution;
      monthlyData.push({ month: m, balance, invested: totalInvested });
    }

    const grossProfit = balance - totalInvested;
    const days = months * 30;
    const irRate = t.taxable ? getIRRate(days) : 0;
    const irValue = grossProfit * irRate;
    const netBalance = balance - irValue;
    const netProfit = netBalance - totalInvested;

    return {
      type, name: t.name, monthlyData,
      grossBalance: balance, netBalance, totalInvested,
      grossProfit, netProfit, irRate, irValue
    };
  }

  function calculate() {
    const initial = Formatters.parseCurrencyInput(document.getElementById('inv-initial').value);
    const contribution = Formatters.parseCurrencyInput(document.getElementById('inv-contribution').value);
    const annualRate = Formatters.parsePercentInput(document.getElementById('inv-rate').value);
    const months = Formatters.parseIntegerInput(document.getElementById('inv-period').value);
    const selectedType = document.getElementById('inv-type').value;

    let valid = true;
    if (!Validators.validatePositive('inv-initial', initial)) valid = false;
    if (!Validators.validateRate('inv-rate', annualRate)) valid = false;
    if (!Validators.validatePeriod('inv-period', months)) valid = false;
    if (!valid) return;

    // Main simulation
    const main = simulateInvestment(initial, contribution, annualRate, months, selectedType);

    // Comparative: all types
    const comparisons = Object.keys(TYPES).map(type =>
      simulateInvestment(initial, contribution, annualRate, months, type)
    );

    renderResults(main, comparisons, months);
  }

  function renderResults(main, comparisons, months) {
    const resultsEl = document.getElementById('inv-results');
    resultsEl.classList.add('visible');

    const irLabel = main.irRate > 0
      ? `IR: ${Formatters.formatPercent(main.irRate * 100)} (${Formatters.formatCurrency(main.irValue)})`
      : 'Isento de IR';

    document.getElementById('inv-summary').innerHTML = `
      <div class="result-card highlight">
        <div class="result-label">Valor Líquido</div>
        <div class="result-value">${Formatters.formatCurrency(main.netBalance)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Valor Bruto</div>
        <div class="result-value">${Formatters.formatCurrency(main.grossBalance)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">Rendimento Líquido</div>
        <div class="result-value">${Formatters.formatCurrency(main.netProfit)}</div>
      </div>
      <div class="result-card">
        <div class="result-label">${irLabel}</div>
        <div class="result-value">${Formatters.formatPercent(((main.netBalance / main.totalInvested) - 1) * 100)}</div>
      </div>
    `;

    // Evolution chart
    const step = Math.max(1, Math.floor(main.monthlyData.length / 24));
    const filtered = main.monthlyData.filter((_, i) => i % step === 0 || i === main.monthlyData.length - 1);
    Charts.createLineChart('inv-chart', filtered.map(d => d.month), [
      Charts.makeDataset('Montante Bruto', filtered.map(d => d.balance), Charts.colors.primary),
      Charts.makeDataset('Total Investido', filtered.map(d => d.invested), Charts.colors.secondary)
    ]);

    // Comparison bar chart
    const barColors = [Charts.colors.primary, Charts.colors.secondary, Charts.colors.tertiary, Charts.colors.warning];
    Charts.createBarChart('inv-compare-chart',
      comparisons.map(c => c.name),
      [{
        label: 'Valor Líquido',
        data: comparisons.map(c => c.netBalance),
        backgroundColor: barColors.map(c => c + 'b3'),
        borderColor: barColors,
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false
      }],
      {
        indexAxis: 'y',
        plugins: {
          legend: { display: false }
        }
      }
    );
  }

  return { init };
})();
