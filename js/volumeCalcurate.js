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


// 小数を「0.08」「1.5」みたいにキレイに表示する用
function formatVolumeNumber(value, digits = 3) {
    return parseFloat(value.toFixed(digits)).toString();
  }
  



// 基本変換：L → dL → mL
  function makeVolumeBasic() {
    // まず mL を「キレイな数字」から選ぶ
    const mlCandidates = [
      50, 80, 100, 120, 150, 180,
      200, 250, 300, 400, 450,
      500, 600, 750, 800, 900
    ];
    const mL = mlCandidates[randInt(0, mlCandidates.length - 1)];
  
    const L  = mL / 1000;   // 1L = 1000mL
    const dL = mL / 100;    // 1dL = 100mL
  
    const Ldisp  = formatVolumeNumber(L, 3);  // 0.08, 0.8, 1.5 など
    const dLdisp = formatVolumeNumber(dL, 2); // 0.8, 1.5 など
  
    return {
      exprHtml: `${Ldisp}L ＝ □dL ＝ □mL`,
      answer: `${dLdisp}dL、${mL}mL`
    };
  }

  

//   複合計算：dL ＋ L − mL → ㎤（=mL）
  function makeVolumeMix() {
    while (true) {
      const dL = randInt(1, 9);          // 1〜9dL → 100〜900mL
  
      const Ltenths = randInt(1, 9);     // 0.1〜0.9L
      const L = Ltenths / 10;            // 0.3L など
      const mLminus = randInt(1, 9) * 10; // 10〜90mL 引く
  
      const totalML = dL * 100 + Ltenths * 100 - mLminus;
      if (totalML <= 0) continue;        // マイナスは避ける
  
      const Ldisp = formatVolumeNumber(L, 1); // "0.3" など
  
      return {
        exprHtml: `${dL}dL ＋ ${Ldisp}L − ${mLminus}mL ＝ □㎤`,
        answer: `${totalML}㎤`
      };
    }
  }

  function makeVolumeKLDLToM3() {
    // --- kL：0.1〜1.0 の小数第一位 ---
    const kLChoices = [0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.0];
    const kL = kLChoices[randInt(0, kLChoices.length - 1)];
  
    // --- L：小数第1位、整数禁止 0.1〜49.9 ---
    let L;
    while (true) {
      const intPart = randInt(0, 49);     // 0〜49
      const decPart = randInt(1, 9);      // 0.1〜0.9
      L = parseFloat((intPart + decPart / 10).toFixed(1));
      if (!Number.isInteger(L)) break;    // 念のため整数排除
    }
  
    // kL → mL
    const kL_mL = kL * 1_000_000; // kL → L → mL
  
    // L → mL
    const L_mL = L * 1_000;       // L → mL（誤差なし）
  
    // 合計mL → m³
    const total_mL = kL_mL + L_mL;
    const m3 = total_mL / 1_000_000;  // 誤差なし、整数割り算
  
    return {
      exprHtml: `${kL}kL ＋ ${L}L ＝ □㎥`,
      answer: `${m3}㎥`
    };
  }
  


  
  

  

//   kL の変換：L と mL との関係
function makeVolumeKL() {
    // L を小数第1位で生成（整数排除）
    let L;
    while (true) {
      const intPart = randInt(1, 1000);   // 1〜1000L
      const decPart = randInt(1, 9);      // 0.1〜0.9
      L = parseFloat((intPart + decPart / 10).toFixed(1));
  
      if (!Number.isInteger(L)) break;    // 念のため整数禁止
    }
  
    // kL, mL は整数変換
    const kL = L / 1000;       // 1kL = 1000L
    const mL = Math.round(L * 1000); // 小数→整数mL
  
    // 誤差を含まないため、kL は小数全部そのまま（丸めなし）
    const kLdisp = (Math.floor(kL * 1000) / 1000).toString(); 
  
    return {
      exprHtml: `□kL ＝ ${L}L ＝ □mL`,
      answer: `${kLdisp}kL、${mL}mL`
    };
  }
  
  

// ㎥ の変換：㎥ → L → mL
function makeVolumeM3() {
    // --- ㎥：小数第1位、整数禁止（0.1〜9.9） ---
    let m3;
    while (true) {
      const intPart = randInt(0, 9);   // 0〜9
      const decPart = randInt(1, 9);   // .1〜.9
      m3 = parseFloat((intPart + decPart / 10).toFixed(1));
  
      if (!Number.isInteger(m3)) break; // 念のため整数禁止
    }
  
    // ㎥ → L → mL（完全整数変換）
    const L  = m3 * 1000;    // 1㎥ = 1000L
    const mL = L * 1000;     // L → mL
  
    return {
      exprHtml: `${m3}㎥ ＝ □L ＝ □mL`,
      answer: `${L}L、${mL}mL`
    };
  }
  
  

  function makeOneVolumeProblem() {
    const type = randInt(1, 5);
  
    if (type === 1) return makeVolumeBasic();  // L ⇔ dL ⇔ mL
    if (type === 2) return makeVolumeMix();    // dL + L - mL → ㎤
    if (type === 3) return makeVolumeKLDLToM3();   // KL+dl+L = m^2  // kL をからめた変換
    if (type === 4) return makeVolumeKL();     // kL をからめた変換
    return makeVolumeM3();                     // ㎥ → L → mL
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
        headerP.textContent = "ーー 13章 ーー";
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
      headerA.textContent = "ーー 13章(こたえ) ーー";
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

    // ---- 1問生成（※元コードどおり makeVolumeM3 を使用）----
    const { exprHtml, answer } = makeVolumeM3();
    // もしランダム化したくなったらここを makeOneVolumeProblem() に差し替えればOK
    // const { exprHtml, answer } = makeOneVolumeProblem();

    // 問題
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml}`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え（★元のHTMLをそのまま維持）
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
  