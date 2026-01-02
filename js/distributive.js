/* ===== 基本ユーティリティ（分数計算） ===== */

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a || 1;
}

function simplify(fr) {
  let n = fr.n;
  let d = fr.d;
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function frac(n, d) {
  return simplify({ n, d });
}

function add(a, b) {
  return simplify({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
}

function sub(a, b) {
  return simplify({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
}

function mul(a, b) {
  return simplify({ n: a.n * b.n, d: a.d * b.d });
}

function divv(a, b) {
  return simplify({ n: a.n * b.d, d: a.d * b.n });
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* ===== 表示用：分数（答えは仮分数） ===== */

function improperFracToHtml(fr) {
  fr = simplify(fr);
  let n = fr.n;
  const d = fr.d;

  const negative = n < 0;
  n = Math.abs(n);

  // ★ 分母が1なら整数で返す
  if (d === 1) {
    return negative ? `−${n}` : `${n}`;
  }

  let html = "";
  if (negative) html += "−";

  html += `
    <span class="frac">
      <span class="top">${n}</span>
      <span class="bottom">${d}</span>
    </span>
  `;
  return html;
}

/* ===== 表示用：分数・帯分数（問題中の見た目） ===== */

function properFracToHtml(fr) {
  fr = simplify(fr);
  const n = Math.abs(fr.n);
  const d = fr.d;
  return `
    <span class="frac">
      <span class="top">${n}</span>
      <span class="bottom">${d}</span>
    </span>
  `;
}

function mixedNumberToHtml(whole, fracPart) {
  const fracHtml = properFracToHtml(fracPart);
  return `${whole}&nbsp;${fracHtml}`;
}

/* ===== オペランド生成（整数／小数／分数／帯分数） ===== */
/*
  type: "int" | "dec" | "frac" | "mixed"
  fr:   {n, d}  … 計算用分数
  display: string（HTML入り）
*/

function makeIntOperand() {
  const value = randInt(1, 15);  // 1〜20
  return {
    type: "int",
    fr: frac(value, 1),
    display: String(value)
  };
}

function makeDecimalOperand() {
  let raw, fr, value;
  while (true) {
    raw = randInt(1, 999);       // 1〜999 → 0.01〜9.99
    value = raw / 100;

    // 約分後の分数をチェック
    fr = simplify(frac(raw, 100));

    // 分母が1桁（1〜9）のときだけ採用
    if (fr.d <= 9) {
      break;
    }
  }

  // 0.01〜9.99（小数第2位まで）、表示は2.6, 3など
  let display = value.toFixed(2);  // "2.60"
  display = String(parseFloat(display)); // "2.6" or "3"
  return {
    type: "dec",
    fr: frac(raw, 100),
    display
  };
}

function makeFractionOperand() {
  while (true) {
    const d = randInt(2, 15);
    const n = randInt(1, d - 1);
    if (gcd(n, d) !== 1) continue;
    return {
      type: "frac",
      fr: frac(n, d),
      display: properFracToHtml(frac(n, d))
    };
  }
}

function makeMixedOperand() {
  const whole = randInt(2, 9);
  while (true) {
    const d = randInt(2, 15);
    const n = randInt(2, d - 1);
    if (gcd(n, d) !== 1) continue;
    const total = frac(whole * d + n, d);
    return {
      type: "mixed",
      fr: total,
      display: mixedNumberToHtml(whole, frac(n, d))
    };
  }
}

function randomOperand() {
  // 混合比率：mixed 30%, dec 30%, frac 25%, int 15% くらい
  const r = Math.random();
  if (r < 0.30) return makeMixedOperand();
  if (r < 0.60) return makeDecimalOperand();
  if (r < 0.85) return makeFractionOperand();
  return makeIntOperand();
}



function evaluateWithPriority(frOperands, ops) {
  // --- Step1: 乗除を先に処理 ---
  const newOperands = [frOperands[0]];
  const newOps = [];

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const next = frOperands[i + 1];

    if (op === "×" || op === "÷") {
      const prev = newOperands.pop(); // 直前の値（分数）
      const res = (op === "×") ? mul(prev, next) : divv(prev, next);
      newOperands.push(res);
    } else {
      // ＋ / − は後で処理するためにそのまま保持
      newOps.push(op);
      newOperands.push(next);
    }
  }

  // --- Step2: 残った + / - を左から順に処理 ---
  let cur = newOperands[0];

  for (let i = 0; i < newOps.length; i++) {
    const op = newOps[i];
    const next = newOperands[i + 1];
    if (op === "＋") cur = add(cur, next);
    else cur = sub(cur, next);
  }

  return simplify(cur);
}


// function randomOperand() {
//   if (Math.random() < 0.5) {
//     return makeDecimalOperand();
//   } else {
//     return makeFractionOperand();
//   }
// }





/* ===== まとめドリル用：1問生成 ===== */
function makeDistributeMixedProblem() {
    while (true) {
      // ─────────────────
      // 1. operand の生成（整数・小数・分数ミックス）
      // ─────────────────
      const A = randomOperand();
      const B = randomOperand();
      const C = randomOperand();   // 共通因数になる候補
  
      // ＋/− ランダム
      const op = Math.random() < 0.5 ? "＋" : "−";
  
      // ─────────────────
      // 2. パターンの決定（前共通 or 後共通）
      // ─────────────────
      const pattern = Math.random() < 0.5 ? "rear" : "front";
  
      let exprHtml;
      let ans;
  
      if (pattern === "rear") {
        // A×C ± B×C
        exprHtml = `${A.display}×${C.display} ${op} ${B.display}×${C.display}`;
  
        // (A ± B) × C
        const inner = (op === "＋") ? add(A.fr, B.fr) : sub(A.fr, B.fr);
        ans = mul(inner, C.fr);
  
      } else {
        // C×A ± C×B
        exprHtml = `${C.display}×${A.display} ${op} ${C.display}×${B.display}`;
  
        // C × (A ± B)
        const inner = (op === "＋") ? add(A.fr, B.fr) : sub(A.fr, B.fr);
        ans = mul(C.fr, inner);
      }
  
      ans = simplify(ans);
  
      // ─────────────────
      // 3. 品質チェック
      // ─────────────────
      if (ans.n <= 0) continue;
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
  
      return {
        exprHtml,
        answer: ans
      };
    }
  }
  

// 高度な分配問題：1.1×34＋2.2×60＋3.3×42 型
function makeDistributeAdvancedProblem() {
  while (true) {
    // 共通小数係数 k = baseInt / 10  （例：11 → 1.1）
    const baseInt = randInt(11, 19);       // 1.1〜1.9
    const kFrac = simplify({ n: baseInt, d: 10 });  // 計算用分数

    // A, B, C は 整数 / 小数 / 分数 ミックス
    const A = randomOperand();
    const B = randomOperand();
    const C = randomOperand();

    // 全部整数だけの式は避けたいなら（任意）
    // if (A.isInteger && B.isInteger && C.isInteger) continue;

    // 表示用の係数（1k, 2k, 3k）を小数にする
    function coefDisplay(mult) {
      const v = (baseInt * mult) / 10; // 例: baseInt=11, mult=2 → 2.2
      return String(parseFloat(v.toFixed(1))); // 2.20 → 2.2
    }

    const d1 = coefDisplay(1);
    const d2 = coefDisplay(2);
    const d3 = coefDisplay(3);

    // ▼ 問題文（表示用）
    const exprHtml =
      `${d1}×${A.display} ＋ ${d2}×${B.display} ＋ ${d3}×${C.display}`;

    // ▼ 分配法則で計算：k × (A + 2B + 3C)

    const two = { n: 2, d: 1 };
    const three = { n: 3, d: 1 };

    const termB = mul(two, B.fr);     // 2B
    const termC = mul(three, C.fr);   // 3C

    let inner = add(A.fr, termB);     // A + 2B
    inner = add(inner, termC);        // A + 2B + 3C

    let ans = mul(kFrac, inner);      // k × (A + 2B + 3C)
    ans = simplify(ans);

    // ▼ 品質チェック
    if (ans.n <= 0) continue;                            // 正の答えに限定
    if (String(Math.abs(ans.n)).length > 2) continue;    // 分子3桁まで
    if (String(Math.abs(ans.d)).length > 2) continue;    // 分母2桁まで

    return {
      exprHtml,
      answer: ans
    };
  }
}



function makeOneDistributeProblem() {
  return Math.random() < 0.5
    ? makeDistributeMixedProblem()        // 2項（整数・小数・分数ミックス）
    : makeDistributeAdvancedProblem();    // 3項・係数付き小数
}

/* ===== 表示処理 ===== */

function generateQuestions() {
  let n = parseInt(document.getElementById("questionCount").value, 10);
  if (isNaN(n) || n < 1) n = 20;
  if (n > 100) n = 100;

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
      // 【問題】側 1ページブロック
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      // 2ページ目以降だけヘッダー表示
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 8章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 問題 2カラム UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      // 各ページ末尾フッター（問題）
      const sigp = document.createElement("div");
      sigp.className = "signature-box";
      sigp.innerHTML = `受験コーチゆうた作成`;
      problemPageDiv.appendChild(sigp);

      problemsRoot.appendChild(problemPageDiv);

      // 【答え】側 1ページブロック
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 8章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

      // 答え 2カラム UL
      answerUl = document.createElement("ul");
      answerUl.className = "answer-grid";
      answerPageDiv.appendChild(answerUl);

      const sig = document.createElement("div");
      sig.className = "signature-box";
      sig.innerHTML = `受験コーチゆうた作成`;
      answerPageDiv.appendChild(sig);

      answersRoot.appendChild(answerPageDiv);
    }

    // --- 1問分生成 ---
    const { exprHtml, answer } = makeOneDistributeProblem();

    // 問題側
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ最後の問題2つを高さ調整
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }

    // 新しいページの最初の1〜2問に余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え側（★ここは元の仕様どおり）
    const liA = document.createElement("li");
    liA.innerHTML =
      `<span class="qnum">(${num})</span> ${exprHtml} ＝ ` +
      `<span class="answer-red">${improperFracToHtml(answer)}</span>`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liA.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liA.classList.add("first-on-page");
    }

    answerUl.appendChild(liA);
  }
}




document.getElementById("generateBtn").addEventListener("click", generateQuestions);

document.getElementById("showAnswerBtn").addEventListener("click", () => {
  const sec = document.getElementById("answerSection");
  sec.style.display = "block";
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
});

window.addEventListener("load", generateQuestions);
