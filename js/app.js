/**
 * App.js - Entry point e navegação SPA
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize modules
  CompoundInterest.init();
  Financing.init();
  Investments.init();
  Amortization.init();

  // Navigation
  initNavigation();
  initToggleGroups();
});

/**
 * SPA navigation between modules
 */
function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.module-section');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetModule = btn.dataset.module;

      // Update nav buttons
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update sections with re-animation
      sections.forEach(section => {
        section.classList.remove('active');
        section.style.animation = 'none';
      });

      const targetSection = document.getElementById('module-' + targetModule);
      if (targetSection) {
        // Force reflow for animation restart
        void targetSection.offsetWidth;
        targetSection.style.animation = '';
        targetSection.classList.add('active');
      }
    });
  });
}

/**
 * Toggle group buttons (e.g., monthly/yearly, SAC/Price)
 */
function initToggleGroups() {
  document.querySelectorAll('.toggle-option').forEach(option => {
    option.addEventListener('click', () => {
      const toggleId = option.dataset.toggle;
      if (!toggleId) return;

      // Update visual state in this group
      const parent = option.parentElement;
      parent.querySelectorAll('.toggle-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');

      // Update hidden input value
      const hiddenInput = document.getElementById(toggleId);
      if (hiddenInput) {
        hiddenInput.value = option.dataset.value;
      }

      // Update period suffix if applicable
      if (toggleId === 'ci-period-type') {
        const suffix = document.getElementById('ci-period-suffix');
        if (suffix) suffix.textContent = option.dataset.value === 'months' ? 'meses' : 'anos';
      }
    });
  });
}
