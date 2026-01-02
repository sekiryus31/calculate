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
    const dens = [2, 3, 4, 5, 6, 7, 8, 9];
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
    let pattern, a, b, c, expr, ans;

    while (true) {
      pattern = Math.floor(Math.random() * 4) + 1;
    
      if (pattern === 1) {
        // a ÷ b（0除算は絶対避ける）
        a = randFraction();
        b = randFraction();
        expr = `${fracToHtml(a)} ÷ ${fracToHtml(b)}`;
        ans = divv(a, b);
    
      } else if (pattern === 2) {
        // a ÷ b ÷ c
        a = randFraction();
        b = randFraction();
        c = randFraction();
        expr = `${fracToHtml(a)} ÷ ${fracToHtml(b)} ÷ ${fracToHtml(c)}`;
        ans = divv(divv(a, b), c);
    
      } else if (pattern === 3) {
        // a ÷ b × c
        a = randFraction();
        b = randFraction();
        c = randFraction();
        expr = `${fracToHtml(a)} ÷ ${fracToHtml(b)} × ${fracToHtml(c)}`;
        ans = mul(divv(a, b), c);
    
      } else {
        // a × b ÷ c（答えマイナスは発生しない）
        a = randFraction();
        b = randFraction();
        c = randFraction();
        expr = `${fracToHtml(a)} × ${fracToHtml(b)} ÷ ${fracToHtml(c)}`;
        ans = divv(mul(a, b), c);
      }

      // ★ 約分後の答えが分子/分母ともに2桁以内なら採用
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
    
      return { exprHtml: expr, answer: ans };
    }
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

    // ★ 分母が1なら整数で返す
    if (d === 1) {
      return negative ? `−${n}` : `${n}`;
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
      // 【問題】ページ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      // 2ページ目以降に章タイトル
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 4章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      const sigp = document.createElement("div");
      sigp.className = "signature-box";
      sigp.innerHTML = `受験コーチゆうた作成`;
      problemPageDiv.appendChild(sigp);

      problemsRoot.appendChild(problemPageDiv);

      // 【答え】ページ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 4章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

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
    const { exprHtml, answer } = makeOneProblem();

    // 問題側
    const liQ = document.createElement("li");
    liQ.innerHTML = `(${num}) ${exprHtml} ＝`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え側（★元の仕様を維持）
    const liA = document.createElement("li");
    liA.innerHTML =
      `(${num}) ${exprHtml} ＝ ` +
      `<span class="answer-red">${improperFracToHtml(answer)}</span>`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liA.classList.add("no-min-height");
    }
    if (i >= 0 && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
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