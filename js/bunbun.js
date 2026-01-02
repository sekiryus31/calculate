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
  
  
  
  function fracTextHtml(topText, bottomText) {
    return `
      <span class="frac">
        <span class="top">${topText}</span>
        <span class="bottom">${bottomText}</span>
      </span>
    `;
  }
  
  
  
  /* ===== まとめドリル用：1問生成 ===== */
    function makePartialFractionProblemType1() {
      while (true) {
        const start = randInt(3, 15);   // 例：8 なら 1/(8×9) から始まる
        const terms = randInt(3, 5);    // 3〜5項くらい
    
        const termHtmlList = [];
    
        for (let i = 0; i < terms; i++) {
          const a = start + i;
          // 1 / (a×(a+1)) を縦分数で表示
          const termHtml = fracTextHtml("1", `${a}×${a + 1}`);
          termHtmlList.push(termHtml);
        }
    
        // 和の計算： telescoping で 1/start − 1/(start+terms)
        const t1 = frac(1, start);
        const t2 = frac(1, start + terms);
        let ans = simplify(sub(t1, t2));
    
        // 分子・分母を2桁以内などに制限したいなら
        if (Math.abs(ans.n) > 99) continue;
        if (ans.d > 99) continue;
    
        // 問題文：1/(8×9) ＋ 1/(9×10) … ＝ の形
        const exprHtml = termHtmlList.join(" ＋ ");
    
        return {
          exprHtml,
          answer: ans   // 表示は improperFracToHtml(ans) でOK
        };
      }
    }

    function makePartialFractionProblemType2() {
      while (true) {
        // 係数 k（2〜5くらいで見やすく）
        const k = randInt(2, 5);
    
        // 分母の開始値 n と項数
        const start = randInt(3, 10);   // 例：4 → 3/(4×5) から
        const terms = randInt(3, 4);    // 2〜4項
    
        // 問題文用のHTMLリスト
        const termHtmlList = [];
        for (let i = 0; i < terms; i++) {
          const a = start + i;
          // k / (a×(a+1)) を縦分数で表示
          const termHtml = fracTextHtml(String(k), `${a}×${a + 1}`);
          termHtmlList.push(termHtml);
        }
    
        // ---- 和の計算（部分分数で消える）----
        // k/(n(n+1)) = k(1/n - 1/(n+1))
        // Σ = k(1/start - 1/(start+terms))
        const t1 = frac(k, start);           // k/start
        const t2 = frac(k, start + terms);   // k/(start+terms)
        let ans = simplify(sub(t1, t2));
    
        // 分子・分母をちょうどいい大きさに制限
        if (Math.abs(ans.n) > 99) continue;  // 2桁まで
        if (ans.d > 50) continue;
    
        // 問題文HTML（最後に「＝」だけ付けておく）
        const exprHtml = termHtmlList.join(" ＋ ");
    
        return {
          exprHtml,   // 例：3/(4×5)+3/(5×6)+3/(6×7) の縦分数HTML
          answer: ans // 例：9/28 → improperFracToHtml(ans) で赤字表示
        };
      }
    }
    
    
  
    function makePartialFractionProblemType3() {
      while (true) {
        // n のスタート：1〜5くらい
        const start = randInt(1, 5);
        const terms = randInt(4, 5);   // 4〜6項（例の 6個も含める）
    
        const termHtmlList = [];
    
        for (let i = 0; i < terms; i++) {
          const n = start + i;
          const denom = n * (n + 1);   // 2,6,12,20,... の部分
    
          // 1 / denom を縦分数で表示
          const termHtml = fracTextHtml("1", String(denom));
          termHtmlList.push(termHtml);
        }
    
        // 和の計算
        // 1/(n(n+1)) = 1/n - 1/(n+1)
        // Σ_{i=0}^{terms-1} 1/[(start+i)(start+i+1)]
        // = 1/start - 1/(start+terms)
        const t1 = frac(1, start);
        const t2 = frac(1, start + terms);
        let ans = simplify(sub(t1, t2));   // = 1/start - 1/(start+terms)
    
        // 分子・分母の大きさを制限
        if (Math.abs(ans.n) > 99) continue;
        if (ans.d > 50) continue;
    
        // 問題文（最後に ＝ を付ける）
        const exprHtml = termHtmlList.join(" ＋ ");
    
        return {
          exprHtml,   // 1/2＋1/6＋1/12… の縦分数HTML
          answer: ans // 例：6/7 → improperFracToHtml(ans) で赤字表示
        };
      }
    }
    
    
  
  
  
    function makePartialFractionProblem() {
      const r = randInt(1, 6);
      if (r <= 3) return makePartialFractionProblemType1();
      if (r <= 5) return makePartialFractionProblemType2();
      return makePartialFractionProblemType3();
    }
  
  /* ===== 表示処理 ===== */
  
function generateQuestions() {
  let n = parseInt(document.getElementById("questionCount").value, 10);
  if (isNaN(n) || n < 1) n = 20;
  if (n > 100) n = 100;

  const PAGE_SIZE = 8;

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
      // 【問題】ページコンテナ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      // 2ページ目以降だけヘッダー表示
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 9章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 2カラム問題リスト
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid";
      problemPageDiv.appendChild(problemUl);

      // 各ページ末尾の署名（問題）
      const sigp = document.createElement("div");
      sigp.className = "signature-box";
      sigp.innerHTML = `受験コーチゆうた作成`;
      problemPageDiv.appendChild(sigp);

      problemsRoot.appendChild(problemPageDiv);

      // ★★★【答えページ】★★★
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 9章(こたえ) ーー";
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

    // --- 問題生成 ---
    const { exprHtml, answer } = makePartialFractionProblem();

    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ末尾の調整2問
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    // 新ページ1〜2問目の余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // --- 答え側 ---
    const liA = document.createElement("li");
    // ★ ここは変更禁止（指定通り残す）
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
  