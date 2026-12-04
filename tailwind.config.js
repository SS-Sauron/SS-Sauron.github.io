/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './landing_page_projects.html', './project-detail.html', './project-details-template.html', './project-details/**/*.html', './timeline.html', './main.js'],
  theme: {
    extend: {
      colors: {
        alabaster: 'rgb(var(--color-alabaster-rgb) / <alpha-value>)',
        paper: 'rgb(var(--color-paper-rgb) / <alpha-value>)',
        nested: 'rgb(var(--color-nested-rgb) / <alpha-value>)',
        hairline: 'rgb(var(--color-hairline-rgb) / <alpha-value>)',
        'ink-primary': 'rgb(var(--color-ink-primary-rgb) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--color-ink-secondary-rgb) / <alpha-value>)',
        'ink-muted': 'rgb(var(--color-ink-muted-rgb) / <alpha-value>)',
        'teal-accent': 'rgb(var(--color-teal-accent-rgb) / <alpha-value>)',
        'teal-hover': 'rgb(var(--color-teal-hover-rgb) / <alpha-value>)',
        'teal-tint': 'rgb(var(--color-teal-tint-rgb) / <alpha-value>)',
        'teal-border': 'rgb(var(--color-teal-border-rgb) / <alpha-value>)',
      },
      fontFamily: {
        brand: ['Unbounded', 'Montserrat', 'sans-serif'],
        display: ['Montserrat', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  safelist: [
    'bg-teal-tint',
    'text-teal-hover',
    'font-semibold',
    'border-teal-border',
    'text-ink-secondary',
    'border-transparent',
  ],
  plugins: [],
};
