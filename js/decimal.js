/* ===== 共通ユーティリティ ===== */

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
  
  /* ===== 分数の縦表示 (仮分数) ===== */
  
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
  
  /* ===== 小数オペランド生成（0.01〜9.99, 表示は2.6形式） ===== */
  
  function makeDecimalOperand() {
    let raw, fr, value;
    while (true) {
      raw = randInt(2, 999);       // 1〜999 → 0.01〜9.99
      value = raw / 100;
  
      // 約分後の分数をチェック
      fr = simplify(frac(raw, 100));
  
      // 分母が1桁（1〜9）のときだけ採用
      if (fr.d <= 9) {
        break;
      }
    }
  
    // 表示用文字列：2.60 → 2.6, 3.00 → 3
    let display = value.toFixed(2);
    display = String(parseFloat(display));
  
    const isInteger = Number.isInteger(value);
  
    return {
      fr,       // ここは約分後の分数をそのまま使ってもOK
      display,
      isInteger
    };

  }
  /* × と ÷ をランダムで並べる */
  function generateOperators(n) {
    const ops = [];
    let hasDiv = false;  // ÷ が1つでも出たかどうか

    const opSymbols = ["＋", "−", "×", "÷"];


    for (let i = 0; i < n - 1; i++) {
      const op = opSymbols[randInt(0, opSymbols.length - 1)];
      if (op === "÷") {
        hasDiv = true;
      }
      ops.push(op);
    }

    // 1つも ÷ がなかった場合は、どこか1つを ÷ に差し替える
    if (!hasDiv && ops.length > 0) {
      const idx = Math.floor(Math.random() * ops.length);
      ops[idx] = "÷";
    }

    return ops;
  }


  // operands: [{n, d}, ...] 形式の分数配列
// ops: ["＋", "−", "×", "÷"] の配列
function evaluateWithPriority(frOperands, ops) {
  let newOperands = [frOperands[0]];
  let newOps = [];
  
  // Step1: × ÷
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const next = frOperands[i + 1];

    if (op === "×" || op === "÷") {
      const prev = newOperands.pop();
      const res = (op === "×") ? mul(prev, next) : divv(prev, next);

      // 計算中のマイナス値を回避（一応）
      if (res.n < 0) return { invalid: true };

      newOperands.push(res);
    } else {
      newOps.push(op);
      newOperands.push(next);
    }
  }

  // Step2: ＋ −
  let cur = newOperands[0];
  if (cur.n < 0) return { invalid: true };

  for (let i = 0; i < newOps.length; i++) {
    const op = newOps[i];
    const next = newOperands[i + 1];

    cur = (op === "＋") ? add(cur, next) : sub(cur, next);

    // 計算中のマイナス値を回避
    if (cur.n < 0) return { invalid: true };
  }

  return { value: simplify(cur) };
}



  /* ===== 式1つを生成（項数3〜4, 加減乗除混合） ===== */
  function makeOneDecimalProblem() {
    while (true) {
      const termCount = randInt(3, 4); // 項数3〜4
  
      // ★ ここは普通にオペランド配列を作る
      const operands = [];
      for (let i = 0; i < termCount; i++) {
        operands.push(makeDecimalOperand());
      }
  
      // 全て整数だけの式は避けたい場合は↓を有効化
      // if (operands.every(op => op.isInteger)) continue;
  
      // 加減乗除混合
      const ops = generateOperators(termCount);
      // const opSymbols = ["＋", "−", "×", "÷"];
      // for (let i = 0; i < termCount - 1; i++) {
      //   const sym = opSymbols[randInt(0, opSymbols.length - 1)];
      //   ops.push(sym);
      // }
  
      // ★ 乗除（× または ÷）が1つもなければ作り直し
      const hasMulOrDiv = ops.some(op => op === "×" || op === "÷");
      if (!hasMulOrDiv) continue;
  
      // ▼ 分数だけの配列を作って、優先順位付きで評価
      const frOperands = operands.map(o => o.fr);
      const res = evaluateWithPriority(frOperands, ops);
      if (res.invalid) continue;   // 式を作り直す
      const ans = res.value;

      // 条件チェック
      // 1) 答えが正の数
      if (ans.n <= 0) continue;
  
      // 2) 答えが整数（分母1）はNG → 再作成
      if (ans.d === 1) continue;
  
      // 3) 分子・分母とも最大2桁まで
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
  
      // 問題文作成（表示用小数で式を作る）
      let expr = operands[0].display;
      for (let i = 0; i < ops.length; i++) {
        expr += ` ${ops[i]} ${operands[i + 1].display}`;
      }
  
      return {
        exprHtml: expr,
        answer: ans
      };
    }
  }
  

/* 小数（1.125 の倍数）オペランドを作る */
function makeDecimalOperand1125() {
  // 1.125 * k, k = 1〜8 → 1.125〜9.000
  const k = randInt(1, 8);

  // 内部計算用は 9k/8
  let n = 9 * k;
  let d = 8;

  const fr = simplify({ n, d });

  const value = 1.125 * k; // 表示用小数
  // 小数第3位まで表示しつつ、末尾の0と小数点は削る
  const display = value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");

  return {
    fr,               // 計算用分数
    display,          // 例: "1.125" / "9"
    isInteger: (fr.n % fr.d === 0),
    kind: "decimal"
  };
}

/* 混合用の「分数」オペランド（表示は improperFracToHtml） */
function makeFractionOperandForMix() {
    while (true) {
      // ★ 分母は 2〜12 のどれでも
      const d = randInt(2, 12);
  
      // 値が 10 未満になるように分子を決める
      const maxN = 10 * d - 1;
      const n = randInt(1, maxN);
  
      let fr = simplify({ n, d });
  
      // 約分後に分母が 1 になったら（整数になったら）やり直し
      if (fr.d === 1) continue;
  
      // ★ 表示は必ず縦分数で
      const display = improperFracToHtml(fr);
  
      return {
        fr,              // 計算用分数
        display,         // HTML（縦分数）
        isInteger: false,
        kind: "fraction"
      };
    }
  }

/* 小数(1.125の倍数)＋分数の混合問題を1つ作る */
function makeOneDecimalFractionProblem() {
  while (true) {
    const termCount = randInt(3, 4); // 項数3〜4

    const operands = [];
    let decimalCount = 0;
    let fractionCount = 0;

    // 小数 or 分数をランダム生成（両方1つ以上必須）
    for (let i = 0; i < termCount; i++) {
      const useDecimal = Math.random() < 0.5;
      let op;

      if (useDecimal) {
        op = makeDecimalOperand1125();
        decimalCount++;
      } else {
        op = makeFractionOperandForMix();
        fractionCount++;
      }
      operands.push(op);
    }

    const valueSet = new Set();
    let duplicated = false;

    for (const op of operands) {
      const s = simplify(op.fr);      // 約分して正規化
      const key = `${s.n}/${s.d}`;    // 値を文字列に
      if (valueSet.has(key)) {
        duplicated = true;
        break;
      }
      valueSet.add(key);
    }
    if (duplicated) continue; // → 式を作り直し


    // ★ 「1」 が含まれる式はスキップ（簡単すぎるので除外）
    const hasOneOperand = operands.some(op => {
      const s = simplify(op.fr);   // 約分して値をそろえる
      return s.n === s.d;          // 分子 = 分母 → 値が 1
    });
    if (hasOneOperand) continue;

    // 小数だけ／分数だけの式はスキップ
    if (decimalCount === 0 || fractionCount === 0) continue;

    // 加減乗除混合（既存の generateOperators を流用）
    const ops = generateOperators(termCount);

    // × or ÷ が最低1つは入るように
    const hasMulOrDiv = ops.some(op => op === "×" || op === "÷");
    if (!hasMulOrDiv) continue;

    // 分数として評価
    const frOperands = operands.map(o => o.fr);
    const res = evaluateWithPriority(frOperands, ops);
    if (res.invalid) continue;   // 式を作り直す
    const ans = res.value;

    // 1) 答えが正の数
    if (ans.n <= 0) continue;

    // 2) 答えが整数（分母1）はNG
    if (ans.d === 1) continue;

    // 3) 分子・分母とも最大2桁まで
    if (String(Math.abs(ans.n)).length > 2) continue;
    if (String(Math.abs(ans.d)).length > 2) continue;

    // 問題文（小数は「1.125」、分数は縦分数HTML）
    let exprHtml = operands[0].display;
    for (let i = 0; i < ops.length; i++) {
      exprHtml += ` ${ops[i]} ${operands[i + 1].display}`;
    }

    return {
      exprHtml,  // 小数＋縦分数混合の式HTML
      answer: ans // 答えは fr オブジェクト（表示時に improperFracToHtml を使う）
    };
  }
}



function makeOneProblem() {
  const type = randInt(2, 2);

  if (type === 1) return makeOneDecimalProblem(); 
  return makeOneDecimalFractionProblem();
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
  if (answerSection) answerSection.style.display = "none";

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
        headerP.textContent = "ーー 5章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 問題 2カラム UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      // ページ末尾フッター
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
      headerA.textContent = "ーー 5章(こたえ) ーー";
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

    // --- 問題を生成 ---
    const { exprHtml, answer } = makeOneProblem();

    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ最後の問題2つは高さ詰め（元仕様踏襲）
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }

    // 新しいページの先頭1〜2問に余白（元仕様）
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // --- 答え（★指定どおり変更しない） ---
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
  