const colors = {
  teal: '#0f8b8d',
  amber: '#f59e0b',
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function sampleTimeline(duration, sampler, steps = 140) {
  const points = []
  for (let index = 0; index <= steps; index += 1) {
    const time = (duration * index) / steps
    points.push({
      x: Number(time.toFixed(2)),
      y: Number(sampler(time).toFixed(2)),
    })
  }
  return points
}

function buildActor(config, duration) {
  const actor = {
    id: config.id,
    label: config.label,
    color: config.color,
    positionAt: (time) => config.positionAt(clamp(time, 0, duration)),
    velocityAt: (time) => config.velocityAt(clamp(time, 0, duration)),
  }

  actor.stPoints = sampleTimeline(duration, actor.positionAt)
  actor.vtPoints = sampleTimeline(duration, actor.velocityAt)
  return actor
}

function createScenario(config) {
  return {
    id: config.id,
    title: config.title,
    summary: config.summary,
    prompt: config.prompt,
    duration: config.duration,
    yMaxPosition: config.yMaxPosition,
    yMaxVelocity: config.yMaxVelocity,
    focusPoints: config.focusPoints,
    question: config.question,
    options: config.options,
    answerIndex: config.answerIndex,
    explanation: config.explanation,
    practiceQuestion: config.practiceQuestion,
    practiceOptions: config.practiceOptions,
    practiceAnswerIndex: config.practiceAnswerIndex,
    practiceExplanation: config.practiceExplanation,
    graphChoiceQuestion: config.graphChoiceQuestion,
    graphChoiceOptions: config.graphChoiceOptions,
    graphChoiceAnswerIndex: config.graphChoiceAnswerIndex,
    graphChoiceExplanation: config.graphChoiceExplanation,
    compareTips: config.compareTips ?? [],
    actors: config.actors.map((actor) => buildActor(actor, config.duration)),
  }
}

export const scenarios = [
  createScenario({
    id: 'uniform-single',
    title: '单人匀速',
    summary: '物体始终以相同速度前进，位置均匀增加。',
    prompt: '观察 S-T 图的斜率保持不变，同时 V-T 图保持同一高度。',
    duration: 10,
    yMaxPosition: 90,
    yMaxVelocity: 12,
    focusPoints: [
      'S-T 图是斜直线，表示位置均匀变化。',
      'V-T 图是水平线，表示速度始终不变。',
      'S-T 图越陡，代表速度越快。',
    ],
    question: '先猜一猜：匀速直线运动在 V-T 图上最像下面哪一种？',
    options: ['水平线', '向上斜线', '向下斜线'],
    answerIndex: 0,
    explanation: '匀速表示速度不变，所以在 V-T 图上会保持同一高度，呈现水平线。',
    practiceQuestion: '如果另一个物体也做匀速运动，但速度更大，那么它的 S-T 图会怎样？',
    practiceOptions: ['更陡', '更平', '变成水平线'],
    practiceAnswerIndex: 0,
    practiceExplanation: '同样是匀速，S-T 图仍是直线；速度更大，斜率更大，所以会更陡。',
    graphChoiceQuestion: '看图选图：哪一种最像匀速运动的 S-T 图？',
    graphChoiceOptions: ['斜直线', '水平线', '越来越陡的曲线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '匀速时位置均匀变化，所以 S-T 图是斜直线。',
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 8 * time,
        velocityAt: () => 8,
      },
    ],
  }),
  createScenario({
    id: 'pause-single',
    title: '中途静止',
    summary: '物体先前进，再停下，最后继续前进。',
    prompt: '观察静止阶段时 S-T 图会出现水平段，V-T 图会落到零轴。',
    duration: 10,
    yMaxPosition: 60,
    yMaxVelocity: 12,
    focusPoints: [
      '静止时位置不变，所以 S-T 图出现水平段。',
      '静止时速度为 0，所以 V-T 图落到零轴。',
      '分段运动会让图像呈现分段特征。',
    ],
    question: '先猜一猜：物体停下不动时，S-T 图最可能出现什么特征？',
    options: ['水平段', '更陡的斜线', '竖直线'],
    answerIndex: 0,
    explanation: '静止时位置不再改变，因此随时间变化的图像会保持同一高度，形成水平段。',
    practiceQuestion: '在静止的那一段时间里，V-T 图上的速度是多少？',
    practiceOptions: ['0', '保持原速度', '越来越大'],
    practiceAnswerIndex: 0,
    practiceExplanation: '静止意味着速度为 0，所以对应 V-T 图会落到零轴。',
    graphChoiceQuestion: '看图选图：哪一种最像“先走一段，再停一会儿”的 S-T 图？',
    graphChoiceOptions: ['先斜后平再斜', '一直斜直线', '一直水平线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '前进时是斜线，静止时是水平段，再前进时又恢复为斜线。',
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => {
          if (time <= 4) return 7 * time
          if (time <= 6) return 28
          return 28 + 5 * (time - 6)
        },
        velocityAt: (time) => {
          if (time <= 4) return 7
          if (time <= 6) return 0
          return 5
        },
      },
    ],
  }),
  createScenario({
    id: 'accelerate-single',
    title: '单人加速',
    summary: '物体越跑越快，单位时间内通过的距离越来越大。',
    prompt: '观察 S-T 图越来越陡，V-T 图则快速向上倾斜。',
    duration: 10,
    yMaxPosition: 150,
    yMaxVelocity: 28,
    focusPoints: [
      '加速时，单位时间通过的路程越来越大。',
      'S-T 图的斜率在变大，所以曲线越来越陡。',
      'V-T 图向上倾斜，表示速度不断增加。',
    ],
    question: '先猜一猜：当物体持续加速时，S-T 图会怎样变化？',
    options: ['越来越陡', '一直水平', '越来越平'],
    answerIndex: 0,
    explanation: '加速意味着速度越来越大，所以位置变化得越来越快，S-T 图会越来越陡。',
    practiceQuestion: '加速过程中，V-T 图更符合下面哪种变化？',
    practiceOptions: ['高度越来越高', '高度保持不变', '高度越来越低'],
    practiceAnswerIndex: 0,
    practiceExplanation: '加速表示速度在增大，所以 V-T 图上的高度会越来越高。',
    graphChoiceQuestion: '看图选图：哪一种最像加速运动的 V-T 图？',
    graphChoiceOptions: ['向上斜线', '水平线', '向下斜线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '加速表示速度越来越大，所以 V-T 图应向上倾斜。',
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 1.2 * time + 1.2 * time * time,
        velocityAt: (time) => 1.2 + 2.4 * time,
      },
    ],
  }),
  createScenario({
    id: 'decelerate-single',
    title: '单人减速',
    summary: '物体开始很快，随后逐渐变慢，但仍继续前进。',
    prompt: '观察 S-T 图逐渐变缓，V-T 图明显向下倾斜。',
    duration: 10,
    yMaxPosition: 120,
    yMaxVelocity: 24,
    focusPoints: [
      '减速时，单位时间通过的路程越来越小。',
      'S-T 图的斜率在变小，所以曲线逐渐变缓。',
      'V-T 图向下倾斜，表示速度不断减小。',
    ],
    question: '先猜一猜：当物体持续减速时，V-T 图最可能是什么样子？',
    options: ['向下斜线', '水平线', '向上斜线'],
    answerIndex: 0,
    explanation: '减速表示速度越来越小，所以在 V-T 图上会从高处向低处倾斜。',
    practiceQuestion: '减速时，S-T 图的斜率会怎样变化？',
    practiceOptions: ['越来越小', '越来越大', '始终不变'],
    practiceAnswerIndex: 0,
    practiceExplanation: '减速说明单位时间内位置变化变慢，因此 S-T 图的斜率会越来越小。',
    graphChoiceQuestion: '看图选图：哪一种最像减速运动的 V-T 图？',
    graphChoiceOptions: ['向下斜线', '向上斜线', '水平线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '减速表示速度越来越小，所以 V-T 图应向下倾斜。',
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 18 * time - 0.9 * time * time,
        velocityAt: (time) => 18 - 1.8 * time,
      },
    ],
  }),
  createScenario({
    id: 'dual-speed-diff',
    title: '双人速度不同',
    summary: '两名物体都做匀速运动，但速度不同，所以图像高低和陡峭程度不同。',
    prompt: '观察谁更快，谁的 S-T 图更陡，谁的 V-T 图更高。',
    duration: 10,
    yMaxPosition: 100,
    yMaxVelocity: 12,
    focusPoints: [
      '更快的物体，对应更陡的 S-T 图。',
      '更快的物体，对应更高的 V-T 图。',
      '速度不同，不代表图像一定相交。',
    ],
    question: '先猜一猜：哪张图最直接体现“谁更快”？',
    options: ['V-T 图高度', 'S-T 图交点', '时间轴长度'],
    answerIndex: 0,
    explanation: 'V-T 图的纵轴直接表示速度，所以看高度最直接。',
    practiceQuestion: '在这个场景里，更快的物体在 S-T 图上会怎样？',
    practiceOptions: ['线更陡', '线更平', '一定水平'],
    practiceAnswerIndex: 0,
    practiceExplanation: 'S-T 图的斜率表示速度，所以更快的物体对应更陡的线。',
    graphChoiceQuestion: '看图选图：哪一种双人 V-T 图最像“速度不同但都匀速”？',
    graphChoiceOptions: ['两条不同高度的水平线', '两条相交斜线', '两条向下斜线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '两人都匀速，所以都是水平线；速度不同，所以高度不同。',
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 6 * time,
        velocityAt: () => 6,
      },
      {
        id: 'runner-b',
        label: '物体 B',
        color: colors.amber,
        positionAt: (time) => 9 * time,
        velocityAt: () => 9,
      },
    ],
  }),
  createScenario({
    id: 'dual-st-intersection',
    title: '双人 S-T 图相交',
    summary: '一名物体起点更靠前但较慢，另一名物体起点靠后但较快，因此 S-T 图会相交。',
    prompt: '观察 S-T 图交点表示同一时刻位置相同，也就是追上或相遇。',
    duration: 10,
    yMaxPosition: 100,
    yMaxVelocity: 12,
    focusPoints: [
      'S-T 图交点：同一时刻位置相同。',
      '交点前后，两人的前后位置关系会变化。',
      'V-T 图不相交时，只表示速度始终不同。',
    ],
    question: '先猜一猜：双人 S-T 图中的交点表示什么？',
    options: ['位置相同', '速度相同', '同时静止'],
    answerIndex: 0,
    explanation: 'S-T 图纵轴表示位置，所以交点表示两人在同一时刻处在同一位置。',
    practiceQuestion: '如果一个人在后面但线更陡，随着时间推移最可能发生什么？',
    practiceOptions: ['追上前面的人', '永远落后', '立即静止'],
    practiceAnswerIndex: 0,
    practiceExplanation: '线更陡说明速度更大，因此后面的物体有可能追上前面的物体。',
    graphChoiceQuestion: '看图选图：哪一种双人 S-T 图最像“后面的人追上前面的人”？',
    graphChoiceOptions: ['两条直线相交', '两条平行直线', '两条水平线'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '追上意味着某一时刻位置相同，所以 S-T 图会相交。',
    compareTips: [
      'S-T 图交点：位置相同。',
      '交点前后：两人的先后顺序会改变。',
    ],
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 20 + 4 * time,
        velocityAt: () => 4,
      },
      {
        id: 'runner-b',
        label: '物体 B',
        color: colors.amber,
        positionAt: (time) => 10 * time,
        velocityAt: () => 10,
      },
    ],
  }),
  createScenario({
    id: 'dual-vt-intersection',
    title: '双人 V-T 图相交',
    summary: '一名物体速度保持不变，另一名物体速度逐渐增大，因此 V-T 图会相交。',
    prompt: '观察 V-T 图交点表示同一时刻速度相同，不一定表示位置相同。',
    duration: 10,
    yMaxPosition: 95,
    yMaxVelocity: 14,
    focusPoints: [
      'V-T 图交点：同一时刻速度相同。',
      '速度相同，不代表两人处在同一位置。',
      '要判断位置关系，仍然要看 S-T 图或运动舞台。',
    ],
    question: '先猜一猜：双人 V-T 图中的交点表示什么？',
    options: ['速度相同', '位置相同', '都停止了'],
    answerIndex: 0,
    explanation: 'V-T 图纵轴表示速度，所以交点表示两人在同一时刻速度相同。',
    practiceQuestion: 'V-T 图相交后，能不能直接说明两人位置也相同？',
    practiceOptions: ['不能', '能', '一定在终点相同'],
    practiceAnswerIndex: 0,
    practiceExplanation: 'V-T 图只告诉我们速度关系，不能直接判断位置关系；位置要看 S-T 图。',
    graphChoiceQuestion: '看图选图：哪一种最像“双人 V-T 图相交”？',
    graphChoiceOptions: ['一条水平线和一条向上斜线相交', '两条平行水平线', '两条水平线重合'],
    graphChoiceAnswerIndex: 0,
    graphChoiceExplanation: '一人匀速、一人加速时，V-T 图很容易出现相交。',
    compareTips: [
      'V-T 图交点：速度相同。',
      '速度相同不等于位置相同，位置仍要看 S-T 图。',
    ],
    actors: [
      {
        id: 'runner-a',
        label: '物体 A',
        color: colors.teal,
        positionAt: (time) => 12 + 6 * time,
        velocityAt: () => 6,
      },
      {
        id: 'runner-b',
        label: '物体 B',
        color: colors.amber,
        positionAt: (time) => 2 * time + 0.4 * time * time,
        velocityAt: (time) => 2 + 0.8 * time,
      },
    ],
  }),
]

export function getScenarioById(id) {
  return scenarios.find((scenario) => scenario.id === id) ?? scenarios[0]
}
