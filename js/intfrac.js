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
  
  function add(a, b) { return simplify({ n: a.n * b.d + b.n * a.d, d: a.d * b.d }); }
  function sub(a, b) { return simplify({ n: a.n * b.d - b.n * a.d, d: a.d * b.d }); }
  function mul(a, b) { return simplify({ n: a.n * b.n, d: a.d * b.d }); }
  function divv(a, b) { return simplify({ n: a.n * b.d, d: a.d * b.n }); }
  
  /* 分数 → 帯分数HTML */
  function fracToHtml(fr) {
    fr = simplify(fr);
    let n = fr.n;
    const d = fr.d;
  
    const negative = n < 0;
    n = Math.abs(n);
  
    const whole = Math.floor(n / d);
    const rem = n % d;
  
    let parts = [];
  
    if (negative) parts.push("−");
  
    if (whole !== 0) parts.push(String(whole));
  
    if (rem !== 0) {
      const fracHtml = `
        <span class="frac">
          <span class="top">${rem}</span>
          <span class="bottom">${d}</span>
        </span>`;
      if (whole !== 0) parts.push("&nbsp;" + fracHtml);
      else parts.push(fracHtml);
    }
  
    if (whole === 0 && rem === 0) parts.push("0");
  
    return parts.join("");
  }
  
  /* 分母制限 + 1を絶対に出さない */
  function randFraction(maxWhole = 2) {
    const dens = [2, 3, 4, 5, 6, 8];
    let den, num;
  
    while (true) {
      den = dens[Math.floor(Math.random() * dens.length)];
      const maxNum = maxWhole * den - 1;
      num = Math.floor(Math.random() * maxNum) + 1;
  
      if (num === den) continue; // 1 を排除
      return frac(num, den);
    }
  }
  
  /* ★ 乗除算パターンだけ生成 ★ */
  function makeOneProblem() {
    const pattern = Math.floor(Math.random() * 4) + 1;
    let a, b, c, expr, ans;
  
    if (pattern === 1) {
      // a × b
      a = randFraction();
      b = randFraction();
      expr = `${fracToHtml(a)} × ${fracToHtml(b)}`;
      ans = mul(a, b);
  
    } else if (pattern === 2) {
      // a ÷ b（0除算は絶対避ける）
      a = randFraction();
      b = randFraction();
      expr = `${fracToHtml(a)} ÷ ${fracToHtml(b)}`;
      ans = divv(a, b);
  
    } else if (pattern === 3) {
      // a × b × c
      a = randFraction();
      b = randFraction();
      c = randFraction();
      expr = `${fracToHtml(a)} × ${fracToHtml(b)} × ${fracToHtml(c)}`;
      ans = mul(mul(a, b), c);
  
    } else {
      // (a × b) ÷ c（答えマイナスは発生しない）
      a = randFraction();
      b = randFraction();
      c = randFraction();
      expr = `(${fracToHtml(a)} × ${fracToHtml(b)}) ÷ ${fracToHtml(c)}`;
      ans = divv(mul(a, b), c);
    }
  
    return { exprHtml: expr, answer: ans };
  }
  

  // 仮分数を問題と同じ見た目（縦分数）で表示する
function improperFracToHtml(fr) {
    fr = simplify(fr);
    let n = fr.n;
    const d = fr.d;
  
    const negative = n < 0;
    n = Math.abs(n);
  
    let parts = [];
  
    if (negative) {
      parts.push("−");
    }
  
    // 仮分数なので整数部は作らず、そのまま分子・分母
    const fracHtml = `
      <span class="frac">
        <span class="top">${n}</span>
        <span class="bottom">${d}</span>
      </span>
    `;
  
    parts.push(fracHtml);
  
    return parts.join("");
  }
  

/* すでに定義されている gcd, simplify, frac, mul, divv を流用 */

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  /* 3〜5個の整数を生成（2〜99） */
  function generateIntOperands() {
    const count = randInt(3, 5);
    const nums = [];
    for (let i = 0; i < count; i++) {
      nums.push(randInt(2, 99));
    }
    return nums;
  }
  
  /* × と ÷ をランダムで並べる */
  function generateOperators(n) {
    const ops = [];
    let hasDiv = false;  // ÷ が1つでも出たかどうか

    for (let i = 0; i < n - 1; i++) {
      const op = Math.random() < 0.5 ? "×" : "÷";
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
  
  /* 計算処理：整数→分数にして、多段の加減乗除 */
  function computeExpression(nums, ops) {
    // 初期値は nums[0]/1
    let cur = frac(nums[0], 1);
  
    for (let i = 0; i < ops.length; i++) {
      const next = frac(nums[i + 1], 1);
  
      if (ops[i] === "×") {
        cur = mul(cur, next);
      } else {
        cur = divv(cur, next);
      }
    }
    return simplify(cur);
  }
  
  /* 問題を 1 つ生成する */
  function makeOneIntFractionProblem() {
    while (true) {
      const nums = generateIntOperands();   // 3〜5個の整数
      const ops = generateOperators(nums.length);
  
      const ans = computeExpression(nums, ops);  // 約分後の分数 {n, d}
  
      // ★ 整数だったら除外（分母1はNG）
      if (ans.d === 1) continue;
  
      // ★ 分子・分母が2桁以内であることを確認
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
  
      // 問題文の整数式を作成
      let expr = `${nums[0]}`;
      for (let i = 0; i < ops.length; i++) {
        expr += ` ${ops[i]} ${nums[i + 1]}`;
      }
  
      return {
        exprHtml: expr,
        answer: ans,
      };
    }
  }
  
  
  /* 答えは仮分数を縦分数表示（問題と同じ look） */
  function improperFracToHtml(fr) {
    fr = simplify(fr);
    let n = fr.n;
    const d = fr.d;
  
    const negative = n < 0;
    n = Math.abs(n);
  
    let html = "";
    if (negative) html += "−";

    // ★ 分母が1なら整数で返す
    if (d === 1) {
      return negative ? `−${n}` : `${n}`;
    }
  
    html += `
      <span class="frac">
        <span class="top">${n}</span>
        <span class="bottom">${d}</span>
      </span>
    `;
    return html;
  }
  
  
  /* ======== 表示処理 ======== */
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
      // 【問題】側 1ページコンテナ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      // 2ページ目以降だけヘッダー表示
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 4章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 問題 2カラム UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      // 各ページ末尾フッター（問題側）
      const sigp = document.createElement("div");
      sigp.className = "signature-box";
      sigp.innerHTML = `受験コーチゆうた作成`;
      problemPageDiv.appendChild(sigp);

      problemsRoot.appendChild(problemPageDiv);

      // 【答え】側 1ページコンテナ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 4章(こたえ) ーー";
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
    const { exprHtml, answer } = makeOneIntFractionProblem();

    // 問題側
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え側
    const liA = document.createElement("li");
    liA.innerHTML =
      `(${num}) ${exprHtml} ＝ ` +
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

