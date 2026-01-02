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
  
  // -----------------------------
  // 第10章：単位換算（あまりなし）
  // -----------------------------
  
// ① 小数日 → 時間・分
function generateDayToHM() {
    // 小数第1位が 1〜9 のみ（整数排除）
    const intPart = randInt(1, 9);        // 1〜9
    const decimalPart = randInt(1, 9);    // 1〜9 → 0.1〜0.9
  
    const d = intPart + decimalPart / 10; // 例：3 + 0.6 = 3.6日
  
    // 合計分 → 時間＋分
    const totalMinutes = Math.round(d * 24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
  
    // 表示用（小数1桁固定）
    const dStr = d.toFixed(1);
  
    return {
      exprHtml: `${dStr}日`,
      answer: `${hours}時間${minutes}分`,
      unitHtml: `□時間 □分`
    };
  }
  
  
  // ② 小数分 → 秒
  function generateMinuteToSec() {
    // 1: 分→秒（小数のみ） / 2: 時間→分
    const type = randInt(1, 2);

    if (type === 1) {
        // 0.1〜9.9 のうち、小数第1位が必ず1〜9
        const intPart = randInt(0, 9);        // 0〜9
        const decimalPart = randInt(1, 9);    // 1〜9 → 0.1〜0.9
        
        const m = intPart + decimalPart / 10; // 例：2 + 0.4 = 2.4分
    
        // 10.0分以上にならないように制御（9.9までOK）
        if (m > 9.9) return generateMinuteToSec(); 
    
        const sec = Math.round(m * 60);
        const mStr = m.toFixed(1);
    
        return {
        exprHtml: `${mStr}分`,
        answer: `${sec}秒`,
        unitHtml: `□秒`
        };
    }
    if (type === 2) {
        const intPart = randInt(0, 9);      // 0〜9
        const decimalPart = randInt(1, 9);  // 1〜9 → 0.1〜0.9
    
        const h = intPart + decimalPart / 10;
        if (h > 9.9) return generateMinuteToSec();
    
        const min = h * 60;
        if (min % 1 !== 0) return generateMinuteToSec(); // 分が整数でない場合は除外
    
        return {
          exprHtml: `${h.toFixed(1)}時間`,
          answer: `${min}分`,
          unitHtml: `□分`
        };
      }

  }
  

  // ③ 分数の分 → 秒
// ③ 分数の分 → 秒（※整数分は禁止）
function generateFractionMinuteToSec() {
    // 1: 分→秒（分数のみ） / 2: 時間→分
    const type = randInt(1, 2);
    
    // -----------------------------------------
    // ① 分数の分 → 秒（整数の分は禁止）
    // -----------------------------------------
    if (type === 1) {
        const n = randInt(1, 30);   // 分子
        const d = randInt(2, 60);  // 分母
    
        const minute = n / d;
    
        // ★整数の分（1分,2分など）は禁止
        if (minute % 1 === 0) return generateFractionMinuteToSec();
    
        // 秒（整数で割り切れないのも禁止）
        const sec = minute * 60;
        if (sec % 1 !== 0) return generateFractionMinuteToSec();
    
        const fracHtml = improperFracToHtml({ n, d });
    
        return {
        exprHtml: `${fracHtml}分`,
        answer: `${sec}秒`,
        unitHtml: `□秒`
        };
    }
    
    // -----------------------------------------
    // ② 時間 → 分（整数の時間でOK）
    // -----------------------------------------
    if (type === 2) {
        const n = randInt(1, 30);   // 分子
        const d = randInt(2, 60);  // 分母
    
        const hour = n / d;
        const minute = hour * 60;
    
        // ★整数の時間（1時間, 2時間, ...）は禁止
        if (hour % 1 === 0) return generateFractionMinuteToSec();
    
        // ★分は必ず整数
        if (minute % 1 !== 0) return generateFractionMinuteToSec();
    
        const fracHtml = improperFracToHtml({ n, d }); // 例： 3/4
    
        return {
          exprHtml: `${fracHtml}時間`, // 例： 1/2時間
          answer: `${minute}分`,      // 例： 30分
          unitHtml: `□分`
        };
      }
}
  
  
  // ③ 秒 → 時間・分・秒
  function generateSecToHMS() {
    const totalSec = randInt(1000, 40000);
  
    const hours = Math.floor(totalSec / 3600);
    const rest = totalSec % 3600;
    const minutes = Math.floor(rest / 60);
    const seconds = rest % 60;
  
    return {
      exprHtml: `${totalSec}秒`,
      answer: `${hours}時間${minutes}分${seconds}秒`,
      unitHtml: `□時間 □分 □秒`
    };
  }
  
  // ④ 時間・分・秒 → 秒
  function generateHMSToSec() {
    while (true) {
      const h = randInt(0, 5);    // 0〜5時間
      const m = randInt(0, 59);   // 0〜59分
      const s = randInt(0, 59);   // 0〜59秒
  
      // 全部 0 は NG
      if (h === 0 && m === 0 && s === 0) continue;
  
      // 合計秒
      const totalSec = h * 3600 + m * 60 + s;
  
      // 表示用文字列を組み立て
      let expr = "";
      if (h !== 0) expr += `${h}時間`;
      if (m !== 0) expr += `${m}分`;
      if (s !== 0) expr += `${s}秒`;
  
      return {
        exprHtml: expr,
        answer: `${totalSec}秒`,
        unitHtml: `□秒`
      };
    }
  }
  
  


  
  // 上の4パターンからランダムに1問作る（あまりなし）
  function makeOneProblemChap10_NoRemainder() {
    const p = randInt(1, 5);
  
    if (p === 1) return generateDayToHM();
    if (p === 2) return generateMinuteToSec();
    if (p === 3) return generateFractionMinuteToSec();
    if (p === 4) return generateSecToHMS();
    return generateHMSToSec();
  }
  
  
  // -----------------------------
  // HTML に合わせた generateQuestions
  // -----------------------------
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
        headerP.textContent = "ーー 10章 ーー";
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
      headerA.textContent = "ーー 10章(こたえ) ーー";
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
    const { exprHtml, answer, unitHtml } = makeOneProblemChap10_NoRemainder();

    // 問題側 例）(1) 0.5日 ＝ 時間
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

    // 答え側 例）(1) 0.5日 ＝ 12時間0分
    const liA = document.createElement("li");
    // ★ここは指定どおり変更しない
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
  