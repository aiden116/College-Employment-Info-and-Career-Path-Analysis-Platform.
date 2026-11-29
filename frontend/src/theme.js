import { computed, reactive } from 'vue'

const STORAGE_KEY = 'employment-theme'

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
export const theme = reactive({
  mode: stored === 'dark' ? 'dark' : 'light'
})

export function applyTheme() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('dark', theme.mode === 'dark')
  root.dataset.theme = theme.mode
  localStorage.setItem(STORAGE_KEY, theme.mode)
}

export function toggleTheme() {
  theme.mode = theme.mode === 'dark' ? 'light' : 'dark'
  applyTheme()
  window.dispatchEvent(new CustomEvent('theme-change', { detail: theme.mode }))
}

export const isDark = computed(() => theme.mode === 'dark')

// Aurora Violet — 图表配色与界面主色同源
export const chartTheme = computed(() => {
  if (theme.mode === 'dark') {
    return {
      text: '#a49ecb',
      textStrong: '#f0edff',
      axis: '#39335c',
      split: '#2a2650',
      surface: 'rgba(24, 21, 42, 0.96)',
      border: '#39335c',
      accent: '#8b7cf8',
      accentRgb: '139, 124, 248',
      cyan: '#52d0c8',
      cyanRgb: '82, 208, 200',
      purple: '#b39bff',
      orange: '#f5a25c',
      pink: '#f4728f',
      green: '#4ad295',
      palette: ['#8b7cf8', '#52d0c8', '#f4728f', '#f5a25c', '#4ad295', '#b39bff']
    }
  }
  return {
    text: '#7c7894',
    textStrong: '#221e3d',
    axis: '#e3e0f2',
    split: '#eeecf8',
    surface: 'rgba(255, 255, 255, 0.98)',
    border: '#e7e4f6',
    accent: '#6c5ce7',
    accentRgb: '108, 92, 231',
    cyan: '#0ea5b5',
    cyanRgb: '14, 165, 181',
    purple: '#9066f0',
    orange: '#d98a2b',
    pink: '#e05580',
    green: '#1f9e63',
    palette: ['#6c5ce7', '#0ea5b5', '#e05580', '#d98a2b', '#1f9e63', '#9066f0']
  }
})

applyTheme()
