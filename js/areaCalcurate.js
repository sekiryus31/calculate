// 共通ヘルパー
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}


function randomDecimal(min, max, digits = 1) {
    const value = Math.random() * (max - min) + min;
    return parseFloat(value.toFixed(digits));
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


// 面積用：1桁 / 小数第1位 / 10,20,30,40 だけを返す
function pickNiceNumberForArea() {
    while (true) {
      // 小数第1位の数値を作る（例：1.0〜49.9）
      const intPart = randInt(1, 49);         // 1〜49
      const decimalPart = randInt(1, 9);      // 0.1〜0.9
      const v = parseFloat((intPart + decimalPart / 10).toFixed(1));
  
      // 念のため整数排除（1.0 や 10.0 などは出ないが保険）
      if (!Number.isInteger(v)) {
        return { value: v, display: v.toFixed(1) }; 
      }
    }
  }
  
  
  // 小数誤差の丸め用
  function roundTo(value, digits) {
    const p = Math.pow(10, digits);
    return Math.round(value * p) / p;
  }

  




//   複合型（単位を全部 ㎡ に揃えて足す）
// 小数誤差を抑える汎用丸め関数（すでにあれば再定義不要）
function roundTo(value, digits) {
    const p = Math.pow(10, digits);
    return Math.round(value * p) / p;
  }
  




// 倍数 × 単位変換（㎡ → ha）
function makeAreaMultiply() {
    // 優しめの㎡（単位変換を考える教材なので 5〜50 に制限）
    const mCandidates = [5, 10, 20, 30, 40, 50];
    const m = mCandidates[randInt(0, mCandidates.length - 1)];
  
    // かける数も小さめ（2〜30）
    const k = randInt(2, 30);
  
    // ha = ㎡ ÷10000 なので誤差対策
    const haValue = roundTo((m / 10000) * k, 6);
  
    return {
      exprHtml: `${m}㎡ × ${k} ＝ □ha`,
      answer: `${haValue}ha`
    };
  }
  
  
  function randomDecimalExcludeInt(min, max, digits) {
    while (true) {
      const base = Math.random() * (max - min) + min;
      const val = parseFloat(base.toFixed(digits));
      if (!Number.isInteger(val)) return val; // 整数排除
    }
  }

  

// 基本変換（3種類の中からさらにランダム）
function makeAreaBasic() {
    const sub = randInt(1, 3);
  
    // ① a → ㎡（a は小数第一位のみ、整数排除）
    if (sub === 1) {
      const a = randomDecimalExcludeInt(0.1, 20, 1); // 小数第1位、整数なし
      const m2 = a * 100;
      return {
        exprHtml: `${a}a ＝ □㎡`,
        answer: `${m2}㎡`
      };
    }
  
    // ② ㎡ → ㎠（㎡も整数排除、小数第1位）
    if (sub === 2) {
      const m = randomDecimalExcludeInt(0.1, 50, 1); // 小数第1位、整数なし
      const cm2 = m * 10000;
      return {
        exprHtml: `${m}㎡ ＝ □㎠`,
        answer: `${cm2}㎠`
      };
    }
  
    // ③ ha → ㎢（ha は小数第2位、整数排除）
    if (sub === 3) {
      const ha = randomDecimalExcludeInt(0.01, 50, 2); // 小数第2位、整数なし
  
      // ha → km2（四捨五入なし・誤差切り捨て）
      const raw = ha / 100;
      const km2 = Math.floor(raw * 1e6) / 1e6; // 第6位まで切り捨て
  
      return {
        exprHtml: `${ha}ha ＝ □㎢`,
        answer: `${km2}㎢`
      };
    }
  }
  


  
// ha ↔ ㎢ ↔ a の三段階変換
function makeAreaTriple() {
    const ha = pickNiceNumberForArea();   // { value: 119.88, display: "119.88" } みたいな想定
  
    // ha → km2 を誤差なしで文字列生成
    const km2Str = formatKm2FromHa(ha.value);
  
    // ha → a（1ha = 100a）、ここも整数で出す
    const a = Math.round(ha.value * 100); // 119.88ha → 11988a
  
    return {
      exprHtml: `□㎢ ＝ ${ha.display}ha ＝ □a`,
      answer: `${km2Str}㎢ 、 ${a}a`,
      unitHtml: `□㎢ ＝ □a`
    };
  }
  
function randomHa() {
    while (true) {
      const intPart = randInt(1, 200);      // ha の整数部分
      const decimalPart = randInt(1, 99);   // 0.01〜0.99
      const ha = parseFloat((intPart + decimalPart / 100).toFixed(2));
  
      if (!Number.isInteger(ha)) return ha;
    }
  }
function formatKm2FromHa(haValue) {
    // ha は小数第2位までを前提に 100倍して整数化
    const ha100 = Math.round(haValue * 100);  // 119.88 → 11988

    const intPart = Math.floor(ha100 / 10000); // km² の整数部
    const fracInt = ha100 % 10000;             // 小数部（4桁まで）

    if (fracInt === 0) {
        return String(intPart);                  // ちょうどなら整数だけ
    }

    let fracStr = String(fracInt).padStart(4, "0"); // 4桁に揃える
    fracStr = fracStr.replace(/0+$/, "");           // 末尾の0は削る（1.2300 → 1.23）

    return `${intPart}.${fracStr}`;
}



//   複合単位の合算（全部㎡へ統一）

function makeAreaSum() {
    while (true) {
        // --- cm² は「0以外の10000の倍数のランダム」 ---
        let cm2 = randInt(5000, 20000);      // 値はランダム
        cm2 = cm2 - (cm2 % 1000);           // 10000の倍数に矯正
        if (cm2 === 0) cm2 = 1000;          // 0は排除して1㎡以上に

        // --- a の候補（0なし、小数第1位まで） ---
        const aCandidates = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        const a = aCandidates[randInt(0, aCandidates.length - 1)];

        // --- ha の候補（0なし、小数第1位まで） ---
        const haCandidates = [0.1, 0.2, 0.3, 0.4, 0.5];
        const ha = haCandidates[randInt(0, haCandidates.length - 1)];

        // → 全部㎡に変換（必ず整数になる）
        const m2 =
        cm2 / 10000 +     // 10000㎠ = 1㎡
        a * 100 +         // 1a = 100㎡
        ha * 10000;       // 1ha = 10000㎡

        // 自然な範囲の問題だけ採用
        if (m2 > 200 && m2 <= 5000) {
        return {
            exprHtml: `${cm2}㎠ ＋ ${a}a ＋ ${ha}ha ＝ □㎡`,
            answer: `${m2}㎡`
        };
        }
    }
}
  
  
//   倍数 × 面積 → ha
function makeAreaMultiply() {
  // 1. まず「欲しい答えの ha」を決める（全部きれいな数）
  const haTargets = [0.1, 0.2, 0.3, 0.4, 0.5, 0.8, 1.0, 1.2, 1.5, 2.0];
  const ha = haTargets[randInt(0, haTargets.length - 1)];

  // 2. その ha を㎡に直す（必ず整数）
  const totalM2 = ha * 10000; // 例: 0.3ha → 3000㎡

  // 3. m の候補（小さめ＆割り切れるものに絞る）
  const mCandidatesAll = [10, 20, 25, 40, 50, 80, 100, 125, 200, 250];

  const mCandidates = mCandidatesAll.filter(v => totalM2 % v === 0);

  // 念のため保険：万が一割り切れる候補がなかったらやり直し
  if (mCandidates.length === 0) {
    return makeAreaMultiply();
  }

  // 4. その中からランダムに 1つ選ぶ
  const m = mCandidates[randInt(0, mCandidates.length - 1)];

  // 5. 「何回分か」（×の右側）を決める
  const k = totalM2 / m; // 整数になるように設計済み

  // 係数がデカすぎたらやり直し（例：100以上はやめる）
  if (k > 50) {
    return makeAreaMultiply();
  }

  return {
    exprHtml: `${m}㎡ × ${k} ＝ □ha`,
    answer: `${ha}ha`
  };
}


  
  function makeOneProblemChap11() {
    const type = randInt(1, 4); // 1〜4をランダムに
  
    if (type === 1) return makeAreaBasic();
    if (type === 2) return makeAreaTriple();
    if (type === 3) return makeAreaSum();
    if (type === 4) return makeAreaMultiply();
  }
  



// 問題生成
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

    // --- 新しいページの開始 ---
    if (i % PAGE_SIZE === 0) {
      // 【問題】ページ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 12章 ーー";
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
      headerA.textContent = "ーー 12章(こたえ) ーー";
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

    // --- 1問生成 ---
    const { exprHtml, answer } = makeOneProblemChap11();

    // 問題
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml}`;

    // ページ最後の2問は高さ調整
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    // 新しいページの最初の1〜2問に余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え（★元コードのまま）
    const liA = document.createElement("li");
    liA.innerHTML =
      `(${num}) ${exprHtml} <br>` +
      `<span class="answer-red">　こたえ　${answer}</span>`;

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
  