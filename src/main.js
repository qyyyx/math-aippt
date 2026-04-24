import { Chart, registerables } from 'chart.js'
import runnerMascot from './assets/runner-mascot.png'
import './style.css'
import { getScenarioById, scenarios } from './data/scenarios.js'

Chart.register(...registerables)

const INTERSECTION_CONFIG = {
  'dual-st-intersection': {
    time: 20 / 6,
    stPoint: { x: 20 / 6, y: 100 / 3 },
    pauseMessage: '已到 S-T 交点：这一刻两人的位置相同。',
  },
  'dual-vt-intersection': {
    time: 5,
    vtPoint: { x: 5, y: 6 },
    pauseMessage: '已到 V-T 交点：这一刻两人的速度相同。',
  },
}

const app = document.querySelector('#app')

app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <div>
        <span class="eyebrow">Motion Graphs</span>
        <h1>S-T 图与 V-T 图交互课件</h1>
      </div>
      <p class="topbar__lead">先预测，再看动态演示，最后对照两张图像的变化特征。</p>
    </header>

    <section class="scene-strip" id="scene-strip"></section>

    <section class="workspace">
      <article class="glass-card learning-panel">
        <section class="stage-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Motion Stage</span>
              <h2 id="scene-title"></h2>
            </div>
            <p id="scene-summary"></p>
          </div>

          <div class="controls">
            <button class="control-button control-button--primary" id="play-toggle" type="button">播放</button>
            <button class="control-button" id="reset-button" type="button">重置</button>
            <label class="speed-control">
              <span>播放速度</span>
              <select id="speed-select">
                <option value="0.5">0.5x</option>
                <option value="1" selected>1.0x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2.0x</option>
              </select>
            </label>
          </div>

          <div class="motion-metrics">
            <div class="metric-card">
              <span class="metric-card__label">当前时刻</span>
              <strong class="metric-card__value" id="stage-time-metric">0.0 s</strong>
            </div>
            <div class="metric-card">
              <span class="metric-card__label" id="stage-position-label">S-T 当前点</span>
              <strong class="metric-card__value" id="stage-position-metric">(0.0 s, 0.0 m)</strong>
            </div>
            <div class="metric-card">
              <span class="metric-card__label" id="stage-velocity-label">V-T 当前点</span>
              <strong class="metric-card__value" id="stage-velocity-metric">(0.0 s, 0.0 m/s)</strong>
            </div>
            <div class="metric-card metric-card--accent">
              <span class="metric-card__label">曲线变化</span>
              <strong class="metric-card__value" id="stage-trend-metric">等待播放</strong>
            </div>
          </div>

          <div class="timeline-panel">
            <div class="timeline-panel__meta">
              <span id="time-label">0.0 s</span>
              <span id="state-label"></span>
            </div>
            <input id="time-slider" type="range" min="0" max="10" step="0.05" value="0" />
          </div>

          <div class="stage-view">
            <div class="stage-track" id="stage-track">
              <div class="stage-grid"></div>
              <div class="stage-axis">
                <span>0 m</span>
                <span>终点</span>
              </div>
            </div>
          </div>
        </section>

        <aside class="inquiry-panel">
          <div>
            <span class="eyebrow">先预测</span>
            <p class="inquiry-panel__question" id="scene-question"></p>
          </div>

          <div class="option-list" id="option-list"></div>

          <div class="action-row">
            <button class="control-button control-button--primary" id="check-answer" type="button">开始验证</button>
          </div>

          <div class="feedback-box" id="feedback-box">选择答案后，系统会先播放动态演示，结束后再显示解释。</div>

          <div>
            <span class="eyebrow">关键观察</span>
            <div class="focus-list" id="focus-list"></div>
          </div>

          <div class="compare-box is-hidden" id="compare-box"></div>
        </aside>
      </article>

      <section class="graphs-row">
        <article class="glass-card graph-card">
          <div class="panel-heading panel-heading--compact">
            <div>
              <span class="eyebrow">S-T Graph</span>
              <h2>位置 - 时间图像</h2>
            </div>
            <p>重点看位置怎么随时间变化。</p>
          </div>
          <div class="graph-status">
            <span class="status-pill" id="current-time-pill">当前时刻 0.0 s</span>
            <span class="status-pill" id="st-current-pill">当前点 0.0 m</span>
          </div>
          <canvas id="st-chart"></canvas>
        </article>

        <article class="glass-card graph-card">
          <div class="panel-heading panel-heading--compact">
            <div>
              <span class="eyebrow">V-T Graph</span>
              <h2>速度 - 时间图像</h2>
            </div>
            <p>重点看速度怎么随时间变化。</p>
          </div>
          <div class="graph-status">
            <span class="status-pill">与当前时刻同步</span>
            <span class="status-pill" id="vt-current-pill">当前点 0.0 m/s</span>
          </div>
          <canvas id="vt-chart"></canvas>
        </article>
      </section>

      <article class="glass-card practice-card">
        <div class="panel-heading panel-heading--compact">
          <div>
            <span class="eyebrow">Practice 1</span>
            <h2>分段运动辨析</h2>
          </div>
          <p>用一句判断检查自己是否真的看懂了图像。</p>
        </div>
        <p class="practice-card__question" id="practice-question"></p>
        <div class="option-list" id="practice-option-list"></div>
        <div class="action-row">
          <button class="control-button control-button--emphasis" id="practice-check" type="button">提交练习</button>
        </div>
        <div class="feedback-box" id="practice-feedback">看完当前场景后，再做这道练习题。</div>
      </article>

      <article class="glass-card practice-card">
        <div class="panel-heading panel-heading--compact">
          <div>
            <span class="eyebrow">Practice 2</span>
            <h2>看图选图</h2>
          </div>
          <p>按讲义题型判断哪种图像特征最符合当前运动。</p>
        </div>
        <p class="practice-card__question" id="graph-choice-question"></p>
        <div class="option-list" id="graph-choice-option-list"></div>
        <div class="action-row">
          <button class="control-button control-button--emphasis" id="graph-choice-check" type="button">提交选图</button>
        </div>
        <div class="feedback-box" id="graph-choice-feedback">先观察本场景的动态图像，再完成这道选图题。</div>
      </article>
    </section>
  </div>
`

const sceneStrip = document.querySelector('#scene-strip')
const sceneTitle = document.querySelector('#scene-title')
const sceneSummary = document.querySelector('#scene-summary')
const sceneQuestion = document.querySelector('#scene-question')
const optionList = document.querySelector('#option-list')
const checkAnswer = document.querySelector('#check-answer')
const feedbackBox = document.querySelector('#feedback-box')
const focusList = document.querySelector('#focus-list')
const playToggle = document.querySelector('#play-toggle')
const resetButton = document.querySelector('#reset-button')
const speedSelect = document.querySelector('#speed-select')
const timeSlider = document.querySelector('#time-slider')
const timeLabel = document.querySelector('#time-label')
const stateLabel = document.querySelector('#state-label')
const stageTrack = document.querySelector('#stage-track')
const compareBox = document.querySelector('#compare-box')
const practiceQuestion = document.querySelector('#practice-question')
const practiceOptionList = document.querySelector('#practice-option-list')
const practiceCheck = document.querySelector('#practice-check')
const practiceFeedback = document.querySelector('#practice-feedback')
const graphChoiceQuestion = document.querySelector('#graph-choice-question')
const graphChoiceOptionList = document.querySelector('#graph-choice-option-list')
const graphChoiceCheck = document.querySelector('#graph-choice-check')
const graphChoiceFeedback = document.querySelector('#graph-choice-feedback')
const currentTimePill = document.querySelector('#current-time-pill')
const stCurrentPill = document.querySelector('#st-current-pill')
const vtCurrentPill = document.querySelector('#vt-current-pill')
const stageTimeMetric = document.querySelector('#stage-time-metric')
const stagePositionLabel = document.querySelector('#stage-position-label')
const stagePositionMetric = document.querySelector('#stage-position-metric')
const stageVelocityLabel = document.querySelector('#stage-velocity-label')
const stageVelocityMetric = document.querySelector('#stage-velocity-metric')
const stageTrendMetric = document.querySelector('#stage-trend-metric')

const state = {
  scenario: getScenarioById('uniform-single'),
  currentTime: 0,
  playing: false,
  playbackRate: 1,
  lastFrame: 0,
  actors: [],
  selectedOption: null,
  selectedPracticeOption: null,
  selectedGraphChoiceOption: null,
  pendingResult: null,
  intersectionPauseUntil: null,
  intersectionAutoPaused: false,
}

sceneStrip.innerHTML = scenarios
  .map(
    (scenario, index) => `
      <button class="scene-chip" type="button" data-scene-id="${scenario.id}">
        <span class="scene-chip__index">0${index + 1}</span>
        <span class="scene-chip__title">${scenario.title}</span>
      </button>
    `,
  )
  .join('')

const stChart = createGraph('st-chart', '位置 / m')
const vtChart = createGraph('vt-chart', '速度 / m/s')

sceneStrip.addEventListener('click', (event) => {
  const target = event.target.closest('[data-scene-id]')
  if (!target) return
  loadScenario(target.dataset.sceneId)
})

optionList.addEventListener('click', (event) => {
  const target = event.target.closest('[data-option-index]')
  if (!target) return
  state.selectedOption = Number(target.dataset.optionIndex)
  renderOptions()
})

practiceOptionList.addEventListener('click', (event) => {
  const target = event.target.closest('[data-practice-option-index]')
  if (!target) return
  state.selectedPracticeOption = Number(target.dataset.practiceOptionIndex)
  renderPracticeOptions()
})

graphChoiceOptionList.addEventListener('click', (event) => {
  const target = event.target.closest('[data-graph-choice-index]')
  if (!target) return
  state.selectedGraphChoiceOption = Number(target.dataset.graphChoiceIndex)
  renderGraphChoiceOptions()
})

checkAnswer.addEventListener('click', () => {
  if (state.selectedOption === null) {
    feedbackBox.textContent = '先选择一个答案。'
    feedbackBox.className = 'feedback-box'
    return
  }

  state.pendingResult = state.selectedOption === state.scenario.answerIndex
  state.currentTime = 0
  state.playing = true
  state.intersectionPauseUntil = null
  state.intersectionAutoPaused = false
  state.lastFrame = performance.now()
  feedbackBox.textContent = '正在播放动态演示，请观察运动过程、S-T 图和 V-T 图。'
  feedbackBox.className = 'feedback-box is-pending'
  syncView()
  updatePlaybackButton()
})

practiceCheck.addEventListener('click', () => {
  if (state.selectedPracticeOption === null) {
    practiceFeedback.textContent = '先选择一个答案。'
    practiceFeedback.className = 'feedback-box'
    return
  }

  const isCorrect = state.selectedPracticeOption === state.scenario.practiceAnswerIndex
  practiceFeedback.textContent = formatPracticeFeedback(isCorrect)
  practiceFeedback.className = `feedback-box ${isCorrect ? 'is-correct' : 'is-wrong'}`
})

graphChoiceCheck.addEventListener('click', () => {
  if (state.selectedGraphChoiceOption === null) {
    graphChoiceFeedback.textContent = '先选择一个答案。'
    graphChoiceFeedback.className = 'feedback-box'
    return
  }

  const isCorrect = state.selectedGraphChoiceOption === state.scenario.graphChoiceAnswerIndex
  graphChoiceFeedback.textContent = formatGraphChoiceFeedback(isCorrect)
  graphChoiceFeedback.className = `feedback-box ${isCorrect ? 'is-correct' : 'is-wrong'}`
})

playToggle.addEventListener('click', () => {
  state.playing = !state.playing
  state.intersectionPauseUntil = null
  state.lastFrame = performance.now()
  updatePlaybackButton()
})

resetButton.addEventListener('click', () => {
  state.playing = false
  state.currentTime = 0
  state.pendingResult = null
  state.intersectionPauseUntil = null
  state.intersectionAutoPaused = false
  feedbackBox.textContent = '选择答案后，系统会先播放动态演示，结束后再显示解释。'
  feedbackBox.className = 'feedback-box'
  syncView()
  updatePlaybackButton()
})

speedSelect.addEventListener('change', () => {
  state.playbackRate = Number(speedSelect.value)
})

timeSlider.addEventListener('input', () => {
  state.currentTime = Number(timeSlider.value)
  state.intersectionPauseUntil = null
  syncView()
})

loadScenario(state.scenario.id)
requestAnimationFrame(tick)

function createGraph(canvasId, yTitle) {
  const canvas = document.getElementById(canvasId)
  return new Chart(canvas, {
    type: 'line',
    data: { datasets: [] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { intersect: false, mode: 'nearest' },
      scales: {
        x: {
          type: 'linear',
          min: 0,
          max: 10,
          title: { display: true, text: '时间 / s', color: '#617086' },
          grid: { color: 'rgba(29, 53, 87, 0.08)' },
          ticks: { color: '#617086' },
        },
        y: {
          min: 0,
          title: { display: true, text: yTitle, color: '#617086' },
          grid: { color: 'rgba(29, 53, 87, 0.08)' },
          ticks: { color: '#617086' },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
      },
      elements: {
        line: { tension: 0.24, borderWidth: 3 },
        point: { radius: 0, hitRadius: 8 },
      },
    },
  })
}

function loadScenario(scenarioId) {
  state.scenario = getScenarioById(scenarioId)
  state.currentTime = 0
  state.playing = false
  state.lastFrame = performance.now()
  state.selectedOption = null
  state.selectedPracticeOption = null
  state.selectedGraphChoiceOption = null
  state.pendingResult = null
  state.intersectionPauseUntil = null
  state.intersectionAutoPaused = false
  timeSlider.max = String(state.scenario.duration)
  timeSlider.value = '0'

  sceneTitle.textContent = state.scenario.title
  sceneSummary.textContent = state.scenario.summary
  sceneQuestion.textContent = state.scenario.question
  feedbackBox.textContent = '选择答案后，系统会先播放动态演示，结束后再显示解释。'
  feedbackBox.className = 'feedback-box'

  renderSceneChips()
  renderStageActors()
  renderCompareTips()
  renderFocusPoints()
  renderOptions()
  renderPractice()
  renderGraphChoice()
  configureCharts()
  syncView()
  updatePlaybackButton()
}

function renderSceneChips() {
  document.querySelectorAll('.scene-chip').forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.sceneId === state.scenario.id)
  })
}

function renderOptions() {
  optionList.innerHTML = state.scenario.options
    .map(
      (option, index) => `
        <button class="option-button ${state.selectedOption === index ? 'is-selected' : ''}" type="button" data-option-index="${index}">
          ${option}
        </button>
      `,
    )
    .join('')
}

function renderPractice() {
  practiceQuestion.textContent = state.scenario.practiceQuestion
  practiceFeedback.textContent = '看完当前场景后，再做这道练习题。'
  practiceFeedback.className = 'feedback-box'
  renderPracticeOptions()
}

function renderPracticeOptions() {
  practiceOptionList.innerHTML = state.scenario.practiceOptions
    .map(
      (option, index) => `
        <button class="option-button ${state.selectedPracticeOption === index ? 'is-selected' : ''}" type="button" data-practice-option-index="${index}">
          ${option}
        </button>
      `,
    )
    .join('')
}

function renderGraphChoice() {
  graphChoiceQuestion.textContent = state.scenario.graphChoiceQuestion
  graphChoiceFeedback.textContent = '先观察本场景的动态图像，再完成这道选图题。'
  graphChoiceFeedback.className = 'feedback-box'
  renderGraphChoiceOptions()
}

function renderGraphChoiceOptions() {
  graphChoiceOptionList.innerHTML = state.scenario.graphChoiceOptions
    .map(
      (option, index) => `
        <button class="option-button ${state.selectedGraphChoiceOption === index ? 'is-selected' : ''}" type="button" data-graph-choice-index="${index}">
          ${option}
        </button>
      `,
    )
    .join('')
}

function renderFocusPoints() {
  focusList.innerHTML = state.scenario.focusPoints
    .map((item) => `<div class="focus-item">${item}</div>`)
    .join('')
}

function renderStageActors() {
  stageTrack.querySelectorAll('.runner').forEach((runner) => runner.remove())
  state.actors = state.scenario.actors.map((actor) => {
    const element = document.createElement('div')
    element.className = 'runner'
    element.innerHTML = `
      <span class="runner__label">${actor.label}</span>
      <img class="runner__body" src="${runnerMascot}" alt="${actor.label}" />
    `
    stageTrack.appendChild(element)
    return { ...actor, element }
  })
}

function renderCompareTips() {
  if (!state.scenario.compareTips.length) {
    compareBox.innerHTML = ''
    compareBox.className = 'compare-box is-hidden'
    return
  }

  compareBox.className = 'compare-box'
  compareBox.innerHTML = `
    <span class="eyebrow">交点提醒</span>
    <div class="focus-list">
      ${state.scenario.compareTips.map((tip) => `<div class="focus-item">${tip}</div>`).join('')}
    </div>
  `
}

function configureCharts() {
  stChart.options.scales.x.max = state.scenario.duration
  stChart.options.scales.y.max = state.scenario.yMaxPosition
  vtChart.options.scales.x.max = state.scenario.duration
  vtChart.options.scales.y.max = state.scenario.yMaxVelocity

  stChart.data.datasets = buildDatasets('positionAt', state.scenario.yMaxPosition, 'st')
  vtChart.data.datasets = buildDatasets('velocityAt', state.scenario.yMaxVelocity, 'vt')
  stChart.update()
  vtChart.update()
}

function buildDatasets(sampleKey, guideMax, graphType) {
  const intersection = INTERSECTION_CONFIG[state.scenario.id]
  const hasMarker = graphType === 'st' ? Boolean(intersection?.stPoint) : Boolean(intersection?.vtPoint)
  const markerPoint = graphType === 'st' ? intersection?.stPoint : intersection?.vtPoint

  return [
    ...state.actors.flatMap((actor) => [
      {
        label: actor.label,
        data: [{ x: 0, y: actor[sampleKey](0) }],
        borderColor: actor.color,
        backgroundColor: actor.color,
        pointRadius: 0,
      },
      {
        label: `${actor.label} 当前点`,
        data: [{ x: 0, y: actor[sampleKey](0) }],
        borderColor: actor.color,
        backgroundColor: '#ffffff',
        pointBorderColor: actor.color,
        pointBorderWidth: 3,
        pointRadius: 9,
        pointHoverRadius: 9,
        showLine: false,
      },
    ]),
    {
      label: '当前时刻',
      data: [
        { x: 0, y: 0 },
        { x: 0, y: guideMax },
      ],
      borderColor: 'rgba(29, 53, 87, 0.32)',
      borderDash: [6, 6],
      borderWidth: 2,
      pointRadius: 0,
    },
    {
      label: '交点高亮',
      data: hasMarker && markerPoint ? [markerPoint] : [],
      borderColor: '#e63946',
      backgroundColor: '#ffffff',
      pointBorderColor: '#e63946',
      pointBorderWidth: 4,
      pointRadius: 0,
      pointHoverRadius: 0,
      showLine: false,
    },
  ]
}

function syncView() {
  const { currentTime, scenario } = state
  timeSlider.value = String(currentTime)
  timeLabel.textContent = `${currentTime.toFixed(1)} s`
  stateLabel.textContent = `总时长 ${scenario.duration.toFixed(0)} s`
  currentTimePill.textContent = `当前时刻 ${currentTime.toFixed(1)} s`
  stageTimeMetric.textContent = `${currentTime.toFixed(1)} s`

  updateCurrentValueMetrics(currentTime)

  state.actors.forEach((actor, index) => {
    const position = actor.positionAt(currentTime)
    const velocity = actor.velocityAt(currentTime)
    const leftPercent = (position / scenario.yMaxPosition) * 100
    actor.element.style.left = `calc(${leftPercent}% - 22px)`
    actor.element.querySelector('.runner__label').textContent = `${actor.label} ${position.toFixed(1)} m`

    const baseIndex = index * 2
    stChart.data.datasets[baseIndex].data = actor.stPoints.filter((point) => point.x <= currentTime)
    stChart.data.datasets[baseIndex + 1].data = [{ x: currentTime, y: position }]

    vtChart.data.datasets[baseIndex].data = actor.vtPoints.filter((point) => point.x <= currentTime)
    vtChart.data.datasets[baseIndex + 1].data = [{ x: currentTime, y: velocity }]
  })

  const guideIndex = state.actors.length * 2
  stChart.data.datasets[guideIndex].data = [
    { x: currentTime, y: 0 },
    { x: currentTime, y: scenario.yMaxPosition },
  ]
  vtChart.data.datasets[guideIndex].data = [
    { x: currentTime, y: 0 },
    { x: currentTime, y: scenario.yMaxVelocity },
  ]

  updateIntersectionHighlight(currentTime)

  stChart.update('none')
  vtChart.update('none')
}

function updateCurrentValueMetrics(currentTime) {
  if (state.actors.length === 1) {
    const actor = state.actors[0]
    const position = actor.positionAt(currentTime)
    const velocity = actor.velocityAt(currentTime)

    stCurrentPill.textContent = `当前点 ${position.toFixed(1)} m`
    vtCurrentPill.textContent = `当前点 ${velocity.toFixed(1)} m/s`
    stagePositionLabel.textContent = 'S-T 当前点'
    stageVelocityLabel.textContent = 'V-T 当前点'
    stagePositionMetric.textContent = `(${currentTime.toFixed(1)} s, ${position.toFixed(1)} m)`
    stageVelocityMetric.textContent = `(${currentTime.toFixed(1)} s, ${velocity.toFixed(1)} m/s)`
  } else {
    const positionLines = state.actors
      .map((actor) => `${actor.label}: (${currentTime.toFixed(1)} s, ${actor.positionAt(currentTime).toFixed(1)} m)`)
      .join('\n')
    const velocityLines = state.actors
      .map((actor) => `${actor.label}: ${actor.velocityAt(currentTime).toFixed(1)} m/s`)
      .join('\n')

    stCurrentPill.textContent = 'A/B 当前点同步'
    vtCurrentPill.textContent = 'A/B 当前速度同步'
    stagePositionLabel.textContent = '双人 S-T 当前点'
    stageVelocityLabel.textContent = '双人 V-T 当前值'
    stagePositionMetric.textContent = positionLines
    stageVelocityMetric.textContent = velocityLines
  }

  stageTrendMetric.textContent = getMotionCueText(state.scenario.id, currentTime)
}

function updateIntersectionHighlight(currentTime) {
  const intersection = INTERSECTION_CONFIG[state.scenario.id]
  const stMarkerIndex = state.actors.length * 2 + 1
  const vtMarkerIndex = state.actors.length * 2 + 1
  const isNearIntersection = intersection ? Math.abs(currentTime - intersection.time) <= 0.25 : false

  stChart.data.datasets[stMarkerIndex].pointRadius = intersection?.stPoint && isNearIntersection ? 10 : 0
  vtChart.data.datasets[vtMarkerIndex].pointRadius = intersection?.vtPoint && isNearIntersection ? 10 : 0

  if (state.scenario.compareTips.length) {
    compareBox.classList.toggle('is-emphasis', isNearIntersection)
  }
}

function getMotionCueText(scenarioId, currentTime) {
  const intersection = INTERSECTION_CONFIG[scenarioId]
  if (intersection && Math.abs(currentTime - intersection.time) <= 0.25) {
    return intersection.pauseMessage
  }

  if (currentTime <= 0.1) {
    return '先观察动画，再判断图像'
  }

  switch (scenarioId) {
    case 'uniform-single':
      return 'S-T 斜率稳定，V-T 保持水平'
    case 'pause-single':
      if (currentTime <= 4) return '正在前进，S-T 是上升斜线'
      if (currentTime <= 6) return '正在静止，S-T 水平，V-T 落到 0'
      return '重新前进，图像进入新的分段'
    case 'accelerate-single':
      return 'S-T 越来越陡，V-T 向上倾斜'
    case 'decelerate-single':
      return 'S-T 逐渐变缓，V-T 向下倾斜'
    case 'dual-speed-diff':
      return '比较两条线的高低和陡峭程度'
    case 'dual-st-intersection':
      return currentTime < 3.33 ? '交点前：两人位置不同' : '交点后：两人的前后顺序改变'
    case 'dual-vt-intersection':
      return currentTime < 5 ? '当前速度还不同' : '交点后：速度再次变成不同'
    default:
      return '把当前动画和两张图一起对照'
  }
}

function formatPracticeFeedback(isCorrect) {
  if (isCorrect) {
    return `回答正确。${state.scenario.practiceExplanation}`
  }

  const selected = state.scenario.practiceOptions[state.selectedPracticeOption]
  const correct = state.scenario.practiceOptions[state.scenario.practiceAnswerIndex]
  return `再想一想。你选了“${selected}”，但这和当前图像不符；正确应是“${correct}”。${state.scenario.practiceExplanation}`
}

function formatGraphChoiceFeedback(isCorrect) {
  if (isCorrect) {
    return `回答正确。${state.scenario.graphChoiceExplanation}`
  }

  const selected = state.scenario.graphChoiceOptions[state.selectedGraphChoiceOption]
  const correct = state.scenario.graphChoiceOptions[state.scenario.graphChoiceAnswerIndex]
  return `再想一想。你选了“${selected}”，但关键特征没有对上；正确应是“${correct}”。${state.scenario.graphChoiceExplanation}`
}

function updatePlaybackButton() {
  playToggle.textContent = state.playing ? '暂停' : '播放'
}

function resolvePendingFeedback() {
  if (state.pendingResult === null) return

  const isCorrect = state.pendingResult
  const selected = state.scenario.options[state.selectedOption]
  const correct = state.scenario.options[state.scenario.answerIndex]
  feedbackBox.textContent = isCorrect
    ? `回答正确。${state.scenario.explanation}`
    : `再想一想。你选了“${selected}”，正确应是“${correct}”。${state.scenario.explanation}`
  feedbackBox.className = `feedback-box ${isCorrect ? 'is-correct' : 'is-wrong'}`
  state.pendingResult = null
}

function maybePauseAtIntersection(now) {
  const intersection = INTERSECTION_CONFIG[state.scenario.id]
  if (!intersection || state.intersectionAutoPaused) return false
  if (state.currentTime < intersection.time) return false

  state.currentTime = intersection.time
  state.intersectionPauseUntil = now + 950
  state.intersectionAutoPaused = true
  syncView()
  return true
}

function tick(now) {
  if (state.playing) {
    if (state.intersectionPauseUntil && now < state.intersectionPauseUntil) {
      state.lastFrame = now
      requestAnimationFrame(tick)
      return
    }

    if (state.intersectionPauseUntil && now >= state.intersectionPauseUntil) {
      state.intersectionPauseUntil = null
      state.lastFrame = now
    }

    const delta = ((now - state.lastFrame) / 1000) * state.playbackRate
    state.currentTime += delta

    if (maybePauseAtIntersection(now)) {
      state.lastFrame = now
      requestAnimationFrame(tick)
      return
    }

    if (state.currentTime >= state.scenario.duration) {
      state.currentTime = state.scenario.duration
      state.playing = false
      resolvePendingFeedback()
      updatePlaybackButton()
    }

    syncView()
  }

  state.lastFrame = now
  requestAnimationFrame(tick)
}
