// 共通ヘルパー
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// 小数表示をキレイにする（末尾の0や.を削る）
function formatDecimal(x, digits = 2) {
    let s = x.toFixed(digits);
    // 末尾の0を削る
    s = s.replace(/0+$/, "");
    // 末尾の.も削る
    s = s.replace(/\.$/, "");
    return s;
}

// 小数整形
function fmt(x, digit = 3) {
    return parseFloat(x.toFixed(digit)).toString();
}

// 長さ換算
const lengthToM = {
    "cm": v => v / 100,
    "m":  v => v,
    "km": v => v * 1000
};

// 重さ換算
const weightToKg = {
    "g":  v => v / 1000,
    "kg": v => v,
    "t":  v => v * 1000
};

// 【A】長さの混合計算：cm/km/m → m
function generateLengthCalc() {
    const aVal = randInt(5000, 30000); // cm
    const bVal = parseFloat((Math.random() * 0.9 + 0.1).toFixed(2)); // km
    const cVal = parseFloat((Math.random() * 50).toFixed(1));        // m
  
    const aM = aVal / 100;
    const bM = bVal * 1000;
    const cM = cVal; // m のまま
  
    const ans = fmt(aM + bM - cM, 2);
  
    return {
      exprHtml: `${aVal}cm ＋ ${bVal}km − ${cVal}m`,
      answer: `${ans}m`,
      unitHtml: `□m`
    };
  }
  
// 【B】重さの混合計算：t/kg/g → kg
function generateWeightCalc() {
  while (true) {
    const tVal = parseFloat((Math.random() * 0.9 + 0.1).toFixed(2)); // 0.10〜1.00t
    const kgVal = randInt(1, 300);                                  // kg
    const gVal = randInt(1000, 60000);                              // g

    const mid = tVal * 1000 - kgVal;          // 中間計算（t→kg換算後）
    if (mid <= 0) continue;                   // ここでマイナスは即やり直し

    const ansKg = mid + gVal / 1000;          // gをkg換算して足す
    if (ansKg <= 0) continue;                 // 念のため最終チェック

    return {
      exprHtml: `${tVal}t − ${kgVal}kg ＋ ${gVal}g`,
      answer: `${fmt(ansKg, 3)}kg`,
      unitHtml: `□kg`
    };
  }
}




// 【C】直列換算（m → cm → mm / kg → t → g）
function generateLengthChain() {
  while (true) {
    const mVal = parseFloat((Math.random() * 4 + 0.1).toFixed(2)); // 0.10〜4.10m

    // 整数チェック → 例：1.00, 2.00 は排除
    if (Number.isInteger(mVal)) continue;

    const cm = fmt(mVal * 100, 0);
    const mm = fmt(mVal * 1000, 0);

    return {
      exprHtml: `${mVal}m`,
      answer: `${cm}cm、${mm}mm`,
      unitHtml: `□cm ＝ □mm`
    };
  }
}

  

//   kg → t → g
function generateWeightChain() {
  while (true) {
    // 小数第一位の kg（整数排除）
    const intPart = randInt(1, 499);
    const decimalPart = randInt(1, 9);
    const kgVal = parseFloat((intPart + decimalPart / 10).toFixed(1));

    if (Number.isInteger(kgVal)) continue;

    // 元の値は変えず、誤差だけ切り捨てる → 小数第4位まで
    const tRaw = kgVal / 1000;
    const tTrunc = Math.floor(tRaw * 10000) / 10000;  // 第4位まで保持（誤差消える）

    const g = Math.round(kgVal * 1000);

    return {
      exprHtml: `${kgVal}kg`,
      answer: `${tTrunc}t、${g}g`,
      unitHtml: `□t ＝ □g`
    };
  }
}




  

  function makeOneProblemChap11() {
    const p = randInt(1, 3);
  
    if (p === 1) return generateLengthCalc();   // cm + km - m
    if (p === 2) return generateWeightCalc();   // t - kg + g
    if (p === 3) {
      return Math.random() < 0.5
        ? generateLengthChain()                // m = cm = mm
        : generateWeightChain();               // kg = t = g
    }
  }
  

function generateQuestions() {
  const n = Math.min(
    100,
    Math.max(1, parseInt(document.getElementById("questionCount").value, 10))
  );

  const PAGE_SIZE = 10;

  const problemsRoot = document.getElementById("problems-root");
  const answersRoot = document.getElementById("answers-root");
  problemsRoot.innerHTML = "";
  answersRoot.innerHTML = "";

  const answerSection = document.getElementById("answerSection");
  if (answerSection) {
    answerSection.style.display = "none";
  }

  let problemPageDiv = null;
  let problemUl = null;
  let answerPageDiv = null;
  let answerUl = null;

  for (let i = 0; i < n; i++) {
    const num = i + 1;

    // --- 新しいページの開始 ---
    if (i % PAGE_SIZE === 0) {
      // 【問題】側 1ページ分コンテナ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      // 2ページ目以降だけヘッダー表示
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 11章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 問題 2カラム用 UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      // 各ページ末尾フッター（問題側）
      const sigp = document.createElement("div");
      sigp.className = "signature-box";
      sigp.innerHTML = `受験コーチゆうた作成`;
      problemPageDiv.appendChild(sigp);

      problemsRoot.appendChild(problemPageDiv);

      // 【答え】側 1ページ分コンテナ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 11章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

      // 答え 2カラム用 UL
      answerUl = document.createElement("ul");
      answerUl.className = "answer-grid";
      answerPageDiv.appendChild(answerUl);

      // 各ページ末尾フッター（答え側）
      const sig = document.createElement("div");
      sig.className = "signature-box";
      sig.innerHTML = `受験コーチゆうた作成`;
      answerPageDiv.appendChild(sig);

      answersRoot.appendChild(answerPageDiv);
    }

    // --- 1問分生成 ---
    const { exprHtml, answer, unitHtml } = makeOneProblemChap11();

    // 問題 例）(1) 0.5日 ＝ ○○
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝ ${unitHtml}`;

    // ページ最後の2問は高さ調整
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    // 2ページ目以降の先頭1〜2問に余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え 例）(1) 0.5日 ＝ 12時間0分
    const liA = document.createElement("li");
    // ★ここは元コードそのまま維持
    liA.innerHTML =
      `(${num}) ${exprHtml} ＝ ` +
      `<span class="answer-red">${answer}</span>`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liA.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liA.classList.add("first-on-page");
    }

    answerUl.appendChild(liA);
  }
}

  

  // ボタン動作（他の章と同じ想定）
  document.getElementById("generateBtn").addEventListener("click", generateQuestions);
  
  document.getElementById("showAnswerBtn").addEventListener("click", () => {
    const s = document.getElementById("answerSection");
    s.style.display = "block";
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
  
  window.addEventListener("load", generateQuestions);
  