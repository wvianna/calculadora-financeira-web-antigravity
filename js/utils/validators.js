/**
 * Validators - Validação de campos de formulário
 */
const Validators = (() => {
  const messages = {
    required: 'Este campo é obrigatório',
    positive: 'O valor deve ser maior que zero',
    rateRange: 'A taxa deve estar entre 0 e 100%',
    periodPositive: 'O período deve ser maior que zero',
    amortExceedsBalance: 'A amortização não pode exceder o saldo devedor'
  };

  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(inputId + '-error');
    if (input) input.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(inputId + '-error');
    if (input) input.classList.remove('error');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  function clearAllErrors(prefix) {
    document.querySelectorAll(`[id^="${prefix}"] .form-input.error`).forEach(el => el.classList.remove('error'));
    document.querySelectorAll(`[id^="${prefix}"].form-error`).forEach(el => {
      el.textContent = '';
      el.classList.remove('visible');
    });
  }

  function validateRequired(inputId, rawValue) {
    if (rawValue <= 0) {
      showError(inputId, messages.required);
      return false;
    }
    clearError(inputId);
    return true;
  }

  function validatePositive(inputId, rawValue) {
    if (rawValue <= 0) {
      showError(inputId, messages.positive);
      return false;
    }
    clearError(inputId);
    return true;
  }

  function validateRate(inputId, rawValue) {
    if (rawValue <= 0 || rawValue > 100) {
      showError(inputId, messages.rateRange);
      return false;
    }
    clearError(inputId);
    return true;
  }

  function validatePeriod(inputId, rawValue) {
    if (rawValue <= 0 || !Number.isInteger(rawValue)) {
      showError(inputId, messages.periodPositive);
      return false;
    }
    clearError(inputId);
    return true;
  }

  return {
    showError,
    clearError,
    clearAllErrors,
    validateRequired,
    validatePositive,
    validateRate,
    validatePeriod,
    messages
  };
})();
