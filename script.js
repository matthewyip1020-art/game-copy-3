function spriteImg(baseName, className, altText, fallbackEmoji = "✨") {
  return `<img class="${className}" src="${baseName}.jpg" alt="${altText}"
    onerror="if(this.src.endsWith('.jpg')){this.src='${baseName}.jpeg';}else if(this.src.endsWith('.jpeg')){this.src='${baseName}.png';}else{this.outerHTML='<span class=&quot;fallback-emoji&quot;>${fallbackEmoji}</span>';}" />`;
}

const SEEDS = {
  lotus: {
    seedName: "爱莲宝宝",
    seedBase: "seed-lotus",
    seedEmoji: "🪷",
    stage1Name: "莲芽宝宝",
    stage1Base: "stage1-lotus",
    stage1Emoji: "🌱",
    cost: 30,
    hatchTime: 6,
    mutationChance: 0.45,
    failed: {
      id: "lotus_fail",
      name: "艾克里安",
      imgBase: "lotus-fail",
      emoji: "🥀",
      income: 3,
      status: "fail",
      label: "变异失败",
      source: "爱莲宝宝"
    },
    success: {
      id: "lotus_win",
      name: "爱莲娜",
      imgBase: "lotus-win",
      emoji: "🌸",
      income: 12,
      status: "success",
      label: "变异成功",
      source: "爱莲宝宝"
    }
  },
  nini: {
    seedName: "尼尼莫莫瓜",
    seedBase: "seed-nini",
    seedEmoji: "🍈",
    stage1Name: "绿芽小虫",
    stage1Base: "stage1-nini",
    stage1Emoji: "🐛",
    cost: 50,
    hatchTime: 8,
    mutationChance: 0.45,
    failed: {
      id: "nini_fail",
      name: "尼莫哒",
      imgBase: "nini-fail",
      emoji: "🐝",
      income: 6,
      status: "fail",
      label: "变异失败",
      source: "尼尼莫莫瓜"
    },
    success: {
      id: "nini_win",
      name: "尼尼莫莫",
      imgBase: "nini-win",
      emoji: "🦋",
      income: 18,
      status: "success",
      label: "变异成功",
      source: "尼尼莫莫瓜"
    }
  },
  starball: {
    seedName: "斯达球",
    seedBase: "seed-starball",
    seedEmoji: "⭐",
    stage1Name: "星耳小兔",
    stage1Base: "stage1-starball",
    stage1Emoji: "🐰",
    cost: 80,
    hatchTime: 10,
    mutationChance: 0.40,
    failed: {
      id: "star_fail",
      name: "斯达爷爷",
      imgBase: "star-fail",
      emoji: "🧔",
      income: 10,
      status: "fail",
      label: "变异失败",
      source: "斯达球"
    },
    success: {
      id: "star_win",
      name: "茸茸斯达",
      imgBase: "star-win",
      emoji: "✨",
      income: 28,
      status: "success",
      label: "变异成功",
      source: "斯达球"
    }
  },
  snowbunny: {
    seedName: "雪兔星",
    seedBase: "seed-snowbunny",
    seedEmoji: "🌟",
    stage1Name: "红星雪兔",
    stage1Base: "stage1-snowbunny",
    stage1Emoji: "🐇",
    cost: 120,
    hatchTime: 12,
    mutationChance: 0.40,
    failed: {
      id: "snow_fail",
      name: "雪兔仔",
      imgBase: "snow-fail",
      emoji: "🎀",
      income: 15,
      status: "fail",
      label: "变异失败",
      source: "雪兔星"
    },
    success: {
      id: "snow_win",
      name: "雪雪",
      imgBase: "snow-win",
      emoji: "❄️",
      income: 40,
      status: "success",
      label: "变异成功",
      source: "雪兔星"
    }
  }
};

const ALL_ANGELS = Object.values(SEEDS).flatMap(seed => [seed.failed, seed.success]);

let coins = 150;
let plots = [null, null, null, null];
let myAngels = [];
let unlockedCodex = new Set();

function showMessage(text) {
  document.getElementById("log").textContent = text;
}

function openCodex() {
  document.getElementById("codexModal").classList.add("open");
  document.getElementById("bookBtn").classList.remove("has-new");
}

function closeCodex() {
  document.getElementById("codexModal").classList.remove("open");
}

function handleOverlayClick(event) {
  if (event.target.id === "codexModal") closeCodex();
}

function plantSeed(seedKey) {
  const seed = SEEDS[seedKey];
  const emptyIndex = plots.findIndex(p => p === null);

  if (emptyIndex === -1) {
    showMessage("4个培育泡泡都满啦！等一只孵化后再种吧。");
    return;
  }
  if (coins < seed.cost) {
    showMessage("摩尔豆不够啦！等天使们多赚一点吧。");
    return;
  }

  coins -= seed.cost;
  plots[emptyIndex] = {
    seedKey: seedKey,
    elapsed: 0,
    total: seed.hatchTime,
    ready: false
  };
  showMessage(`种下了【${seed.seedName}】！将先长成【${seed.stage1Name}】再进入变异分支。`);
  renderAll();
}

function blessPlot(index, event) {
  if (event) event.stopPropagation();
  const plot = plots[index];
  if (!plot) return;
  plot.elapsed = Math.min(plot.total, plot.elapsed + 2);
  if (plot.elapsed >= plot.total) {
    plot.ready = true;
    renderPlot(index);
  } else {
    updateProgressBar(index);
  }
}

function hatchPlot(index) {
  const plot = plots[index];
  if (!plot || plot.elapsed < plot.total) return;

  const seed = SEEDS[plot.seedKey];
  const isSuccess = Math.random() < seed.mutationChance;
  const angel = isSuccess ? seed.success : seed.failed;

  const isNewAngel = !unlockedCodex.has(angel.id);
  myAngels.push(angel);
  unlockedCodex.add(angel.id);
  plots[index] = null;

  if (isNewAngel) {
    document.getElementById("bookBtn").classList.add("has-new");
  }

  if (isSuccess) {
    showMessage(`✨ ${seed.seedName}（${seed.stage1Name}）变异成功！进化为【${angel.name}】！`);
  } else {
    showMessage(`💫 ${seed.seedName}（${seed.stage1Name}）变异失败，变成了【${angel.name}】。`);
  }
  renderAll();
}

function updateProgressBar(index) {
  const plot = plots[index];
  const fill = document.getElementById(`progress-${index}`);
  if (plot && fill) {
    const percent = Math.min(100, (plot.elapsed / plot.total) * 100);
    fill.style.width = percent + "%";
  }
}

function renderPlot(index) {
  const el = document.getElementById(`plot-${index}`);
  const plot = plots[index];

  if (!plot) {
    el.className = "bubble-plot";
    el.onclick = null;
    el.innerHTML = "";
    return;
  }

  const seed = SEEDS[plot.seedKey];
  const percent = Math.min(100, (plot.elapsed / plot.total) * 100);

  if (plot.elapsed >= plot.total) {
    el.className = "bubble-plot ready";
    el.onclick = () => hatchPlot(index);
    el.innerHTML = `
      ${spriteImg(seed.stage1Base, "plot-sprite", seed.stage1Name, seed.stage1Emoji)}
      <button class="action-btn hatch">进化判定</button>
    `;
  } else {
    el.className = "bubble-plot";
    el.onclick = null;
    el.innerHTML = `
      ${spriteImg(seed.seedBase, "plot-sprite", seed.seedName, seed.seedEmoji)}
      <div class="progress-bg">
        <div class="progress-fill" id="progress-${index}" style="width:${percent}%"></div>
      </div>
      <button class="action-btn" onclick="blessPlot(${index}, event)">✨ 祝福</button>
    `;
  }
}

function renderShop() {
  const shopBar = document.getElementById("shopBar");
  shopBar.innerHTML = Object.keys(SEEDS).map(key => {
    const s = SEEDS[key];
    return `
      <button class="seed-btn" onclick="plantSeed('${key}')">
        ${spriteImg(s.seedBase, "seed-icon", s.seedName, s.seedEmoji)}
        <span>${s.seedName} (${s.cost}🪙)</span>
      </button>
    `;
  }).join("");
}

function renderAll() {
  document.getElementById("coins").textContent = coins;
  document.getElementById("angelCount").textContent = myAngels.length;
  document.getElementById("codexCount").textContent = `${unlockedCodex.size}`;
  document.getElementById("modalCount").textContent = `${unlockedCodex.size}`;

  renderShop();

  for (let i = 0; i < 4; i++) {
    renderPlot(i);
  }

  // 左页：2x2 分组展示每种种子对应的“变异失败”与“变异成功”
  const codexGrid = document.getElementById("codexGrid");
  codexGrid.innerHTML = Object.keys(SEEDS).map(key => {
    const seed = SEEDS[key];
    const forms = [seed.failed, seed.success];

    const formsHtml = forms.map(a => {
      const unlocked = unlockedCodex.has(a.id);
      const isSuccess = a.status === "success";
      return `
        <div class="codex-card ${isSuccess ? "mutated" : ""} ${unlocked ? "" : "locked"}">
          ${unlocked
            ? spriteImg(a.imgBase, "codex-sprite", a.name, a.emoji)
            : `<div style="font-size:22px; line-height:46px;">❓</div>`}
          <strong>${unlocked ? a.name : "未解锁"}</strong><br/>
          <small>${isSuccess ? "✨ 成功" : "🥀 失败"} +${a.income}🪙</small>
        </div>
      `;
    }).join("");

    return `
      <div class="species-block">
        <div class="species-header">
          ${spriteImg(seed.seedBase, "species-seed-thumb", seed.seedName, seed.seedEmoji)}
          <span>${seed.seedName}</span>
        </div>
        <div class="species-forms">
          ${formsHtml}
        </div>
      </div>
    `;
  }).join("");

  // 右页：种子 -> 初阶形态 -> 左：变异失败 / 右：变异成功
  const pathContainer = document.getElementById("pathContainer");
  pathContainer.innerHTML = Object.keys(SEEDS).map(key => {
    const seed = SEEDS[key];
    const failUnlocked = unlockedCodex.has(seed.failed.id);
    const winUnlocked = unlockedCodex.has(seed.success.id);

    return `
      <div class="path-row">
        <div class="path-seed">
          ${spriteImg(seed.seedBase, "path-sprite", seed.seedName, seed.seedEmoji)}
          <span>${seed.seedName}</span>
          <small style="color:#8c6239; font-weight:normal;">${seed.stage1Name}</small>
        </div>
        <div class="path-branch">
          <div class="path-evolve">
            <small style="color:#6c757d; margin-bottom:2px;">⬅ 变异失败</small>
            <div class="evolve-dest">
              ${failUnlocked ? spriteImg(seed.failed.imgBase, "path-sprite-sm", seed.failed.name, seed.failed.emoji) : `<span>❓</span>`}
              <strong>${failUnlocked ? seed.failed.name : "???"}</strong>
              <span style="color:#777; font-size:10px;">+${seed.failed.income}🪙</span>
            </div>
          </div>
          <div class="path-evolve">
            <small style="color:#d97706; margin-bottom:2px;">变异成功 ➡</small>
            <div class="evolve-dest mutated">
              ${winUnlocked ? spriteImg(seed.success.imgBase, "path-sprite-sm", seed.success.name, seed.success.emoji) : `<span>❓</span>`}
              <strong>${winUnlocked ? seed.success.name : "???"}</strong>
              <span style="color:#f59f00; font-size:10px;">+${seed.success.income}🪙</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

setInterval(() => {
  plots.forEach((plot, i) => {
    if (plot && !plot.ready) {
      plot.elapsed += 0.1;
      if (plot.elapsed >= plot.total) {
        plot.ready = true;
        renderPlot(i);
      } else {
        updateProgressBar(i);
      }
    }
  });
}, 100);

setInterval(() => {
  if (myAngels.length === 0) return;
  coins += myAngels.reduce((sum, a) => sum + a.income, 0);
  document.getElementById("coins").textContent = coins;
}, 2000);

renderAll();