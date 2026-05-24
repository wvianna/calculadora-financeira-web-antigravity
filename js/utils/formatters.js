/**
 * Formatters - Utilitários de formatação monetária e numérica (pt-BR)
 */
const Formatters = (() => {
  const currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2
  });

  const numberFormatter = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  });

  function formatCurrency(value) {
    return currencyFormatter.format(value);
  }

  function formatPercent(value) {
    return numberFormatter.format(value) + '%';
  }

  function formatNumber(value, decimals = 2) {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals
    }).format(value);
  }

  function formatInteger(value) {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(value);
  }

  /**
   * Parse a Brazilian formatted currency string to a number.
   * "1.234,56" -> 1234.56
   * "1234.56" -> 1234.56 (fallback)
   */
  function parseCurrencyInput(str) {
    if (!str || typeof str !== 'string') return 0;
    str = str.trim().replace(/^R\$\s*/, '');
    // Brazilian format: dots as thousands, comma as decimal
    if (str.includes(',')) {
      str = str.replace(/\./g, '').replace(',', '.');
    }
    const val = parseFloat(str);
    return isNaN(val) ? 0 : val;
  }

  /**
   * Apply currency mask to input element in real-time
   */
  function applyCurrencyMask(input) {
    input.addEventListener('input', function () {
      let val = this.value.replace(/\D/g, '');
      if (val === '') { this.value = ''; return; }
      val = (parseInt(val, 10) / 100).toFixed(2);
      this.value = numberFormatter.format(parseFloat(val));
    });
  }

  /**
   * Apply percentage mask to input
   */
  function applyPercentMask(input) {
    input.addEventListener('input', function () {
      let val = this.value.replace(/[^\d,\.]/g, '');
      this.value = val;
    });
  }

  /**
   * Parse a percentage input string to a number
   * "1,5" -> 1.5
   */
  function parsePercentInput(str) {
    if (!str || typeof str !== 'string') return 0;
    str = str.trim().replace(/%/g, '');
    if (str.includes(',')) {
      str = str.replace(/\./g, '').replace(',', '.');
    }
    const val = parseFloat(str);
    return isNaN(val) ? 0 : val;
  }

  /**
   * Parse integer input
   */
  function parseIntegerInput(str) {
    if (!str) return 0;
    const val = parseInt(String(str).replace(/\D/g, ''), 10);
    return isNaN(val) ? 0 : val;
  }

  return {
    formatCurrency,
    formatPercent,
    formatNumber,
    formatInteger,
    parseCurrencyInput,
    parsePercentInput,
    parseIntegerInput,
    applyCurrencyMask,
    applyPercentMask
  };
})();
