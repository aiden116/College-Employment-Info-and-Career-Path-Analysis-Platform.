import { computed, reactive } from 'vue'

const STORAGE_KEY = 'employment-theme'

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
export const theme = reactive({
  mode: stored === 'light' ? 'light' : 'dark'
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

export const chartTheme = computed(() => {
  if (theme.mode === 'dark') {
    return {
      text: '#9db3d4',
      textStrong: '#e8f2ff',
      axis: '#24405f',
      split: '#1a304b',
      surface: 'rgba(14,29,48,0.86)',
      border: '#24405f',
      accent: '#5b9dff',
      cyan: '#2ee6d6',
      purple: '#a98bff',
      orange: '#ffb45e',
      pink: '#ff7c9c',
      green: '#39d3a4',
      palette: ['#5b9dff', '#2ee6d6', '#a98bff', '#ffb45e', '#39d3a4', '#ff7c9c']
    }
  }
  return {
    text: '#71849f',
    textStrong: '#1d3557',
    axis: '#d9e3f0',
    split: '#eaf0f8',
    surface: 'rgba(255,255,255,0.96)',
    border: '#e1e9f4',
    accent: '#3b7cff',
    cyan: '#16b8c8',
    purple: '#8f6bf0',
    orange: '#f2a445',
    pink: '#f4728f',
    green: '#17b889',
    palette: ['#3b7cff', '#16b8c8', '#8f6bf0', '#f2a445', '#17b889', '#f4728f']
  }
})

applyTheme()
