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
  

  function isOneToOne(frX, frY) {
    // frX / frY を計算して 1 になるかどうか
    const ratio = simplify(divFrac(frX, frY)); // A/B など
    // 1 = 1/1 なので、n と d が等しければ 1
    return ratio.n === ratio.d;
  }

  function fracEqual(fr1, fr2) {
    const a = simplify(fr1);
    const b = simplify(fr2);
    return a.n === b.n && a.d === b.d;
  }
  

  // 分数 → 帯分数HTML（今のドリルと同じ見た目）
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
      parts.push("−");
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
        parts.push("&nbsp;" + fracHtml);
      } else {
        parts.push(fracHtml);
      }
    }
  
    if (whole === 0 && rem === 0) {
      parts.push("0");
    }
  
    return parts.join("");
  }
  
  
  // 0. 汎用：整数乱数
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  // 1. 分数ユーティリティ
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a;
  }
  
  function simplify(fr) {
    if (fr.d < 0) {
      fr.n = -fr.n;
      fr.d = -fr.d;
    }
    const g = gcd(fr.n, fr.d);
    return { n: fr.n / g, d: fr.d / g };
  }
  
  function addFrac(a, b) {
    return simplify({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
  }
  function subFrac(a, b) {
    return simplify({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
  }
  function mulFrac(a, b) {
    return simplify({ n: a.n * b.n, d: a.d * b.d });
  }
  function divFrac(a, b) {
    return simplify({ n: a.n * b.d, d: a.d * b.n });
  }
  
  // 2. 表示制約をチェックして display を決める
  //   - 分子・分母は20以下
  //   - 整数(1〜10) or 0.2刻み or 1/2,1/3,2/3 のどれか
  function classifyFrac(fr) {
    const s = simplify({ n: fr.n, d: fr.d });
    if (s.d === 0) return { ok: false };
  
    const n = s.n;
    const d = s.d;
  
    if (n <= 0) return { ok: false };
    if (Math.abs(n) > 20 || Math.abs(d) > 20) return { ok: false };
  
    const value = n / d;
    if (value > 10) return { ok: false };
  
    // ① 整数 1〜10
    if (d === 1 && n >= 1 && n <= 10) {
      return { ok: true, display: String(n) };
    }
  
    // ② 0.2刻みの小数
    const v5 = value * 5; // 0.2刻みなら5倍が整数
    if (Number.isInteger(v5) && v5 >= 1 && v5 <= 20) {
      // 小数として表示（無駄な 0 は最低限）
      const dec = (Math.round(value * 10) / 10).toString();
      return { ok: true, display: dec };
    }
  
    // ③ 分数 1/2, 1/3, 2/3
    const allowedFracs = [
        { n: 1, d: 2 },
        { n: 1, d: 3 },
        { n: 1, d: 4 },
        { n: 1, d: 5 },
        { n: 2, d: 3 },
        { n: 3, d: 4 },
        { n: 2, d: 5 },
        { n: 4, d: 5 },
    ];
    
    for (const f of allowedFracs) {
        if (n === f.n && d === f.d) {
        // ★ ここで縦分数HTMLを返す
        return { ok: true, display: fracToHtml({ n, d }) };
        }
    }
  
    // どれにも当てはまらない
    return { ok: false };
  }
  
  // 3. ランダムな値（整数・0.2刻み小数・分数）を作る
  function makeRandomValue() {
    while (true) {
      const t = randInt(1, 3); // 1:int, 2:decimal, 3:fraction
  
      let fr;
      if (t === 1) {
        // 整数 1〜10
        const n = randInt(1, 10);
        fr = { n, d: 1 };
      } else if (t === 2) {
        // 0.2刻み小数（0.2〜4.0 くらいに抑える）
        const k = randInt(1, 20); // 0.2〜4.0
        fr = { n: k, d: 5 }; // k/5 = 0.2k
      } else {
        const cand = [
            { n: 1, d: 2 },
            { n: 1, d: 3 },
            { n: 1, d: 4 },
            { n: 1, d: 5 },
            { n: 2, d: 3 },
            { n: 3, d: 4 },
            { n: 2, d: 5 },
            { n: 4, d: 5 },
        ];
        fr = { ...cand[randInt(0, cand.length - 1)] };
      }
  
      const c = classifyFrac(fr);
      if (c.ok) {
        return { fr: simplify(fr), display: c.display };
      }
    }
  }
  
  // 4. メイン：比の□問題を1問作る
  //   戻り値：{ exprHtml, answer }
  function makeSolveRatioProblem() {
    while (true) {
      // 30%くらいで（）ありパターン
      const useParen = Math.random() < 0.6;
  
      if (!useParen) {
        // ----- シンプルパターン（□は単独） -----
        const A = makeRandomValue();
        const B = makeRandomValue();
        const C = makeRandomValue();
        const D = makeRandomValue();

        // 1：1 を排除
        if (isOneToOne(A.fr, B.fr) || isOneToOne(C.fr, D.fr)) continue;
        
  
        const pattern = randInt(1, 4);
        let exprHtml;
        let xFrac;
  
        if (pattern === 1) {
          // A：B ＝ □：D → A/B = X/D → X = A*D/B
          if (fracEqual(B.fr, D.fr)) continue;
          xFrac = divFrac(mulFrac(A.fr, D.fr), B.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：${B.display} ＝ □：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 2) {
          // A：B ＝ C：□ → A/B = C/X → X = B*C/A
          if (fracEqual(B.fr, D.fr)) continue;
          xFrac = divFrac(mulFrac(B.fr, C.fr), A.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：${B.display} ＝ ${C.display}：□`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 3) {
          // □：B ＝ C：D → X/B = C/D → X = B*C/D
          if (fracEqual(A.fr, C.fr)) continue; 
          xFrac = divFrac(mulFrac(B.fr, C.fr), D.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `□：${B.display} ＝ ${C.display}：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 4) {
          // A：□ ＝ C：D → A/X = C/D → X = A*D/C
          if (fracEqual(A.fr, C.fr)) continue;
          xFrac = divFrac(mulFrac(A.fr, D.fr), C.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：□ ＝ ${C.display}：${D.display}`;
          return { exprHtml, answer: c.display };
        }
      } else {
        // ----- （）ありパターン（□は必ず中） -----
        const A = makeRandomValue();
        const B = makeRandomValue();
        const C = makeRandomValue();
        const D = makeRandomValue();
        const K = makeRandomValue(); // （K ± □）

        // 1：1 を排除
        if (isOneToOne(A.fr, B.fr) || isOneToOne(C.fr, D.fr)) continue;
  
        const pattern = randInt(1, 5);
        let exprHtml;
        let xFrac;
  
        // 共通で使う「右辺の内積」 = A/B * D or C/D * ... みたいなやつ
        if (pattern === 1) {
          // A：B ＝ （K＋□）：D
          // A/B = (K + X)/D → K + X = A*D/B → X = A*D/B − K
          if (fracEqual(B.fr, D.fr)) continue;
          const right = divFrac(mulFrac(A.fr, D.fr), B.fr);
          xFrac = subFrac(right, K.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：${B.display} ＝ （${K.display}＋□）：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 2) {
          // A：B ＝ （K−□）：D
          // A/B = (K − X)/D → K − X = A*D/B → X = K − A*D/B
          if (fracEqual(B.fr, D.fr)) continue;
          const right = divFrac(mulFrac(A.fr, D.fr), B.fr);
          xFrac = subFrac(K.fr, right);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：${B.display} ＝ （${K.display}−□）：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 3) {
          // A：（K＋□）＝ C：D
          // A/(K+X) = C/D → K+X = A*D/C → X = A*D/C − K
          if (fracEqual(A.fr, C.fr)) continue;
          const right = divFrac(mulFrac(A.fr, D.fr), C.fr);
          xFrac = subFrac(right, K.fr);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：（${K.display}＋□）＝ ${C.display}：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 4) {
          // A：（K−□）＝ C：D
          // A/(K−X) = C/D → K−X = A*D/C → X = K − A*D/C
          if (fracEqual(A.fr, C.fr)) continue;
          const right = divFrac(mulFrac(A.fr, D.fr), C.fr);
          xFrac = subFrac(K.fr, right);
          const c = classifyFrac(xFrac);
          if (!c.ok) continue;
          exprHtml = `${A.display}：（${K.display}−□）＝ ${C.display}：${D.display}`;
          return { exprHtml, answer: c.display };

        } else if (pattern === 5) {
            // ★ 新パターン：
            // 小数比：整数比 ＝ （C−□）：R
            // 例）1.8：2.4＝（17−□）：16
  
            // 1. ベースとなるきれいな整数比 a：b
            const basePairs = [
              { a: 2, b: 3 },
              { a: 3, b: 4 },
              { a: 3, b: 5 },
              { a: 4, b: 5 }
            ];
            const { a, b } = basePairs[randInt(0, basePairs.length - 1)];
  
            // 2. 小数倍率 m をかけて左辺の小数比を作る
            //    0.2〜2.0 くらいの0.2刻み（例：0.6→ 1.8：2.4）
            const kMul = randInt(1, 10);      // 1〜10
            const m = kMul / 5;               // 0.2,0.4,...,2.0
  
            const left1Val = a * m;
            const left2Val = b * m;
  
            // 表示は小数第1位固定
            const left1Disp = formatRatioDecimal(left1Val);
            const left2Disp = formatRatioDecimal(left2Val);
  
            // 3. 右辺の R（分母）を決める：b の倍数
            const kR = randInt(2, 5);         // 2〜5倍
            const R = b * kR;                 // 例：b=4,kR=4→16
  
            // 4. □の答え x を決める
            const x = randInt(1, 9);          // 1〜9
            const Cnum = a * kR + x;          // C = a*kR + x → (C−x) = a*kR
  
            // C が大きすぎるものは排除
            if (Cnum > 50) continue;
  
            // 答えを分数型で扱う（整数 x）
            xFrac = { n: x, d: 1 };
            const cAns = classifyFrac(xFrac);
            if (!cAns.ok) continue;
  
            exprHtml = `${left1Disp}：${left2Disp} ＝ （${Cnum}−□）：${R}`;
            return { exprHtml, answer: cAns.display };
        }
      }
    }
  }
  

function formatRatioDecimal(x) {
    // 整数なら "8"
    if (Number.isInteger(x)) {
      return String(x);
    }
    // それ以外は小数第1位まで "4.8"
    return x.toFixed(1);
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
  if (answerSection) answerSection.style.display = "none";

  let problemPageDiv = null;
  let problemUl = null;
  let answerPageDiv = null;
  let answerUl = null;

  for (let i = 0; i < n; i++) {
    const num = i + 1;

    // ---- 新ページ開始 ----
    if (i % PAGE_SIZE === 0) {
      // ★ 問題ページ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 14章 ーー";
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

      // ★ 答えページ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 14章(こたえ) ーー";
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

    // ---- 1問生成 ----
    const { exprHtml, answer } = makeSolveRatioProblem();

    // 問題
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml}`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1)
      liQ.classList.add("no-min-height");

    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1))
      liQ.classList.add("first-on-page");

    problemUl.appendChild(liQ);

    // ---- 答え（★元のまま） ----
    const liA = document.createElement("li");
    liA.innerHTML =
      `(${num}) ${exprHtml} <br>` +
      `<span class="answer-red">　こたえ　${answer}</span>`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1)
      liA.classList.add("no-min-height");

    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1))
      liA.classList.add("first-on-page");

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
  