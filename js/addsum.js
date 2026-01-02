// ---- 分数の基本処理 ----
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

  // 分数 → 帯分数HTML（分子・分母を上下表示）
  function fracToHtml(fr) {
    fr = simplify(fr);
    let n = fr.n;
    const d = fr.d;

    const negative = n < 0;
    n = Math.abs(n);

    const whole = Math.floor(n / d);
    const rem = n % d;

    let parts = [];

    if (negative) {
      parts.push("−"); // マイナス
    }

    if (whole !== 0) {
      parts.push(String(whole));
    }

    if (rem !== 0) {
      const fracHtml = `
        <span class="frac">
          <span class="top">${rem}</span>
          <span class="bottom">${d}</span>
        </span>
      `;
      if (whole !== 0) {
        parts.push("&nbsp;" + fracHtml); // 帯分数
      } else {
        parts.push(fracHtml); // 真分数
      }
    }

    if (whole === 0 && rem === 0) {
      parts.push("0");
    }

    return parts.join("");
  }

  // ランダム分数（0と1は出さない）
  function randFraction(maxWhole = 2) {
    const dens = [2, 3, 4, 5, 6, 8]; // 小学生向けに分母を制限
    let den, num;

    while (true) {
      den = dens[Math.floor(Math.random() * dens.length)];
      const maxNum = maxWhole * den - 1;
      num = Math.floor(Math.random() * maxNum) + 1; // 1〜maxNum

      // 1 になる分数は除外（×1, ÷1 を防ぐ）
      if (num === den) continue;

      return frac(num, den);
    }
  }

  // 1問分の問題と答えを作る（＋と−だけ、項は2つか3つ）
  // 1問分の問題と答えを作る（＋と−だけ、項数2 or 3、答えは必ず非負）
  function makeOneProblem() {
    const pattern = Math.floor(Math.random() * 4) + 1; // 1〜4
    let a, b, c, expr, ans;
    while (true) {
      if (pattern === 1) {
          // a ＋ b
          a = randFraction();
          b = randFraction();
          expr = `${fracToHtml(a)} ＋ ${fracToHtml(b)}`;
          ans = add(a, b);

      } else if (pattern === 2) {
          // a ＋ b ＋ c
          a = randFraction();
          b = randFraction();
          c = randFraction();
          expr = `${fracToHtml(a)} ＋ ${fracToHtml(b)} ＋ ${fracToHtml(c)}`;
          ans = add(add(a, b), c);

      } else if (pattern === 3) {
          // a − b（a ≥ b に揃える）
          a = randFraction();
          b = randFraction();
          
          // a < b のときは入れ替えでマイナスを絶対に出さない
          if (a.n * b.d < b.n * a.d) {
            const tmp = a; a = b; b = tmp;
          }

          expr = `${fracToHtml(a)} − ${fracToHtml(b)}`;
          ans = sub(a, b);

      } else {
          // (a ＋ b) − c（結果が0以上になるまで作り直す）
          while (true) {
            a = randFraction();
            b = randFraction();
            c = randFraction();

            const sum = add(a, b);
            const diff = sub(sum, c);

            // ★ 0以上なら採用（小学生向けにマイナスを禁止）
            if (diff.n >= 0) {
                expr = `${fracToHtml(a)} ＋ ${fracToHtml(b)} − ${fracToHtml(c)}`;
                ans = diff;
                break;
            }
          }
      }
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
      
      if(ans.n === '0' || ans.d === '0'){
        continue;
      }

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

  // ★ 分母が1なら整数で返す
  if (d === 1) {
    return negative ? `−${n}` : `${n}`;
  }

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
  // 生成メイン
  // function generateQuestions() {
  //   const countInput = document.getElementById("questionCount");
  //   let n = parseInt(countInput.value, 10);
  //   if (isNaN(n) || n <= 0) n = 20;
  //   if (n > 100) n = 100;

  //   const problemsOl = document.getElementById("problems");
  //   const answersOl = document.getElementById("answers");
  //   problemsOl.innerHTML = "";
  //   answersOl.innerHTML = "";

  //   for (let i = 0; i < n; i++) {
  //     const { exprHtml, answer } = makeOneProblem();
  //     const liQ = document.createElement("li");
  //     liQ.innerHTML = `${exprHtml} ＝`;
  //     problemsOl.appendChild(liQ);

  //     const liA = document.createElement("li");
  //     liA.innerHTML = `${exprHtml} ＝ ${fracToHtml(answer)}`;
  //     answersOl.appendChild(liA);
  //   }
  // }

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
        headerP.textContent = "ーー 3章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 2カラム用 UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid"; // CSS で grid 2列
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
      headerA.textContent = "ーー 3章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

      answerUl = document.createElement("ul");
      answerUl.className = "answer-grid"; // CSS で grid 2列
      answerPageDiv.appendChild(answerUl);

      // 各ページ末尾フッター（答え側）
      const sig = document.createElement("div");
      sig.className = "signature-box";
      sig.innerHTML = `受験コーチゆうた作成`;
      answerPageDiv.appendChild(sig);

      answersRoot.appendChild(answerPageDiv);
    }

    // --- 問題1問分を生成 ---
    const { exprHtml, answer } = makeOneProblem();

    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ最後の2問は高さ調整（必要なら）
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    // 2ページ目以降の先頭1〜2問に余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // --- 答え1問分（★ここは指定どおり変更しない） ---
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
    const s = document.getElementById("answerSection");
    s.style.display = "block";
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });


  window.addEventListener("load", generateQuestions);