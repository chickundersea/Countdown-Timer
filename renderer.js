// ── 狀態 ──
let mode = 'countdown'      // 'countdown' | 'stopwatch'
let totalSeconds = 0        // 倒數：剩餘秒數；碼錶：已過秒數
let targetSeconds = 0       // 倒數：設定的目標秒數
let running = false
let intervalId = null

// ── DOM ──
const timeValue     = document.getElementById('time-value')
const timeInput     = document.getElementById('time-input')
const btnSet        = document.getElementById('btn-set')
const btnStart      = document.getElementById('btn-start')
const btnReset      = document.getElementById('btn-reset')
const tabCountdown  = document.getElementById('tab-countdown')
const tabStopwatch  = document.getElementById('tab-stopwatch')
const timeInputRow  = document.getElementById('time-input-row')
const settingsPanel = document.getElementById('settings-panel')
const btnSettings   = document.getElementById('btn-settings')
const btnCloseSettings = document.getElementById('btn-close-settings')
const btnMinimize   = document.getElementById('btn-minimize')
const btnClose      = document.getElementById('btn-close')

// ── 設定面板 DOM ──
const setBgColor    = document.getElementById('set-bg-color')
const setBgOpacity  = document.getElementById('set-bg-opacity')
const opacityVal    = document.getElementById('opacity-val')
const setTextColor  = document.getElementById('set-text-color')
const setFont       = document.getElementById('set-font')
const setFontSize   = document.getElementById('set-font-size')
const fontsizeVal   = document.getElementById('fontsize-val')

// ── 格式化時間顯示 ──
function formatTime(secs) {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  const pad = n => String(n).padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

function updateDisplay() {
  timeValue.textContent = formatTime(totalSeconds)
}

// ── 解析輸入時間 ──
function parseTimeInput(str) {
  const parts = str.trim().split(':').map(Number)
  if (parts.some(isNaN)) return null
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return null
}

// ── 計時邏輯 ──
function startTimer() {
  if (running) return
  if (mode === 'countdown' && totalSeconds <= 0) return
  running = true
  btnStart.textContent = '⏸ 暫停'
  btnStart.classList.add('running')

  intervalId = setInterval(() => {
    if (mode === 'countdown') {
      totalSeconds--
      updateDisplay()
      if (totalSeconds <= 0) {
        totalSeconds = 0
        updateDisplay()
        stopTimer()
        onCountdownFinished()
      }
    } else {
      totalSeconds++
      updateDisplay()
    }
  }, 1000)
}

function stopTimer() {
  running = false
  clearInterval(intervalId)
  intervalId = null
  btnStart.textContent = '▶ 開始'
  btnStart.classList.remove('running')
}

function resetTimer() {
  stopTimer()
  timeValue.classList.remove('finished')
  if (mode === 'countdown') {
    totalSeconds = targetSeconds
  } else {
    totalSeconds = 0
  }
  updateDisplay()
}

function onCountdownFinished() {
  timeValue.classList.add('finished')
  playBeep()
  if (Notification.permission === 'granted') {
    new Notification('計時結束！', { body: '倒數計時已到 0', silent: true })
  }
}

// ── Beep 音效（Web Audio API） ──
function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.5, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.start()
    osc.stop(ctx.currentTime + 0.8)
  } catch (e) { /* ignore */ }
}

// ── 模式切換 ──
function switchMode(newMode) {
  if (mode === newMode) return
  stopTimer()
  mode = newMode
  totalSeconds = 0
  targetSeconds = 0
  timeValue.classList.remove('finished')
  updateDisplay()

  if (mode === 'countdown') {
    tabCountdown.classList.add('active')
    tabStopwatch.classList.remove('active')
    timeInputRow.style.display = 'flex'
  } else {
    tabStopwatch.classList.add('active')
    tabCountdown.classList.remove('active')
    timeInputRow.style.display = 'none'
  }
}

// ── 設定面板：套用樣式 ──
function applyStyles(cfg) {
  const r = document.documentElement
  const hex = cfg.bgColor || '#141414'
  const opacity = (cfg.bgOpacity ?? 88) / 100
  const rgb = hexToRgb(hex)
  r.style.setProperty('--bg-color', `rgba(${rgb.r},${rgb.g},${rgb.b},${opacity})`)
  r.style.setProperty('--text-color', cfg.textColor || '#ffffff')
  r.style.setProperty('--font-family', cfg.fontFamily || "'Courier New', monospace")
  timeValue.style.fontSize = (cfg.fontSize || 40) + 'px'
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 20, g: 20, b: 20 }
}

function saveStyles() {
  const cfg = {
    bgColor: setBgColor.value,
    bgOpacity: parseInt(setBgOpacity.value),
    textColor: setTextColor.value,
    fontFamily: setFont.value,
    fontSize: parseInt(setFontSize.value)
  }
  localStorage.setItem('timerStyles', JSON.stringify(cfg))
  applyStyles(cfg)
}

function loadStyles() {
  const raw = localStorage.getItem('timerStyles')
  if (!raw) return
  try {
    const cfg = JSON.parse(raw)
    setBgColor.value = cfg.bgColor || '#141414'
    setBgOpacity.value = cfg.bgOpacity ?? 88
    opacityVal.textContent = (cfg.bgOpacity ?? 88) + '%'
    setTextColor.value = cfg.textColor || '#ffffff'
    if (cfg.fontFamily) setFont.value = cfg.fontFamily
    setFontSize.value = cfg.fontSize || 40
    fontsizeVal.textContent = (cfg.fontSize || 40) + 'px'
    applyStyles(cfg)
  } catch (e) { /* ignore */ }
}

// ── 事件綁定 ──
tabCountdown.addEventListener('click', () => switchMode('countdown'))
tabStopwatch.addEventListener('click', () => switchMode('stopwatch'))

btnSet.addEventListener('click', () => {
  const secs = parseTimeInput(timeInput.value)
  if (secs === null || secs <= 0) {
    timeInput.style.borderColor = '#ff6b6b'
    setTimeout(() => { timeInput.style.borderColor = '' }, 1000)
    return
  }
  stopTimer()
  timeValue.classList.remove('finished')
  totalSeconds = secs
  targetSeconds = secs
  updateDisplay()
  timeInput.value = ''
})

timeInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') btnSet.click()
})

btnStart.addEventListener('click', () => {
  if (running) stopTimer()
  else startTimer()
})

btnReset.addEventListener('click', resetTimer)

btnSettings.addEventListener('click', () => {
  settingsPanel.classList.add('visible')
})

btnCloseSettings.addEventListener('click', () => {
  settingsPanel.classList.remove('visible')
  saveStyles()
})

btnMinimize.addEventListener('click', () => window.electronAPI.minimizeApp())
btnClose.addEventListener('click', () => window.electronAPI.closeApp())

// 設定面板即時預覽
setBgOpacity.addEventListener('input', () => {
  opacityVal.textContent = setBgOpacity.value + '%'
  saveStyles()
})
setBgColor.addEventListener('input', saveStyles)
setTextColor.addEventListener('input', saveStyles)
setFont.addEventListener('change', saveStyles)
setFontSize.addEventListener('input', () => {
  fontsizeVal.textContent = setFontSize.value + 'px'
  saveStyles()
})

// ── 啟動 ──
Notification.requestPermission()
loadStyles()
updateDisplay()
