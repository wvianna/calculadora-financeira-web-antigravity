/**
 * Charts - Wrapper para Chart.js com tema escuro
 */
const Charts = (() => {
  const instances = {};

  const colors = {
    primary: '#00d4aa',
    secondary: '#4facfe',
    tertiary: '#a855f7',
    warning: '#f59e0b',
    danger: '#ef4444',
    primaryAlpha: 'rgba(0, 212, 170, 0.15)',
    secondaryAlpha: 'rgba(79, 172, 254, 0.15)',
    tertiaryAlpha: 'rgba(168, 85, 247, 0.15)',
    warningAlpha: 'rgba(245, 158, 11, 0.15)',
    grid: 'rgba(255, 255, 255, 0.05)',
    text: '#a0a0b8'
  };

  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        labels: { color: colors.text, font: { family: "'Inter', sans-serif", size: 12 }, usePointStyle: true, padding: 20 }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 15, 30, 0.95)',
        titleColor: '#f0f0f5',
        bodyColor: '#a0a0b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        titleFont: { family: "'Inter', sans-serif", weight: '600' },
        bodyFont: { family: "'Inter', sans-serif" },
        callbacks: {
          label: function(ctx) {
            let label = ctx.dataset.label || '';
            if (label) label += ': ';
            label += Formatters.formatCurrency(ctx.parsed.y);
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { color: colors.grid },
        ticks: { color: colors.text, font: { family: "'Inter', sans-serif", size: 11 } }
      },
      y: {
        grid: { color: colors.grid },
        ticks: {
          color: colors.text,
          font: { family: "'Inter', sans-serif", size: 11 },
          callback: function(value) { return Formatters.formatCurrency(value); }
        }
      }
    }
  };

  function destroy(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  function createLineChart(canvasId, labels, datasets, customOptions = {}) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;

    const config = {
      type: 'line',
      data: { labels, datasets },
      options: mergeDeep({}, defaultOptions, customOptions)
    };

    instances[canvasId] = new Chart(ctx, config);
    return instances[canvasId];
  }

  function createBarChart(canvasId, labels, datasets, customOptions = {}) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;

    const config = {
      type: 'bar',
      data: { labels, datasets },
      options: mergeDeep({}, defaultOptions, customOptions)
    };

    instances[canvasId] = new Chart(ctx, config);
    return instances[canvasId];
  }

  function makeDataset(label, data, color, fill = true) {
    return {
      label,
      data,
      borderColor: color,
      backgroundColor: fill ? color.replace(')', ', 0.15)').replace('rgb', 'rgba') : 'transparent',
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: color,
      tension: 0.3,
      fill
    };
  }

  function makeBarDataset(label, data, color) {
    return {
      label,
      data,
      backgroundColor: color.replace(')', ', 0.7)').replace('rgb', 'rgba'),
      borderColor: color,
      borderWidth: 1,
      borderRadius: 6,
      borderSkipped: false
    };
  }

  // Deep merge utility
  function mergeDeep(target, ...sources) {
    for (const source of sources) {
      for (const key in source) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          if (!target[key]) target[key] = {};
          mergeDeep(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
    }
    return target;
  }

  return { createLineChart, createBarChart, destroy, makeDataset, makeBarDataset, colors };
})();
