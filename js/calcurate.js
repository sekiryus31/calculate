// ------------------------------------
// 共通：ランダム整数
// ------------------------------------
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  // 10〜200の整数（2桁〜3桁＆200以下）
  function randInt10to200() {
    return randInt(10, 200);
  }
  
  // ------------------------------------
  // 1問分の問題と答えを作る（第1章用）
  // ・項数：3 or 4
  // ・各項：10〜200の整数
  // ・演算子：＋, −のみ
  // ・答え：必ず0以上
  // ------------------------------------
  function makeOneProblemInt() {
    while (true) {
      const termCount = randInt(3, 4); // 3項 or 4項
      const nums = [];
      const ops = [];
  
      // 数字を作成
      for (let i = 0; i < termCount; i++) {
        nums.push(randInt10to200());
      }
  
      // 演算子を作成（＋ or −）
      for (let i = 0; i < termCount - 1; i++) {
        ops.push(Math.random() < 0.5 ? "＋" : "−");
      }
      const plusCount = ops.filter(op => op === "＋").length;
      const minusCount = ops.length - plusCount;
  
      if (plusCount === 0 || minusCount === 0) {
        continue; // → やり直し
      }


      // 答えを計算
      let value = nums[0];
      let ok = true;

      for (let i = 0; i < ops.length; i++) {
        if (ops[i] === "＋") {
          value += nums[i + 1];
        } else {
          value -= nums[i + 1];
        }

        // ★ 途中でマイナスになったらアウト
        if (value < 0) {
            ok = false;
            break;
        }
      }

      if (!ok) continue;
  
      // ★ 答えがマイナスならやり直し
      if (value < 0) continue;
  
      // （もし答えの上限も決めたいならここで value > 999 などで弾ける）
  
      // 表示用の式を組み立て
      let exprParts = [String(nums[0])];
      for (let i = 0; i < ops.length; i++) {
        exprParts.push(` ${ops[i]} ${nums[i + 1]}`);
      }
      const exprHtml = exprParts.join("");
  
      return { exprHtml, answer: value };
    }
  }

// 10〜200 の整数（2桁〜3桁）を返す関数は既存のものを利用
// 例：function randInt10to200() { return randInt(10, 200); }
function makeOneProblemIntMulDiv() {
    const MAX_ANSWER = 200; // 答えの上限（必要に応じて調整）
  
    while (true) {
      const termCount = randInt(3, 4); // 3項 or 4項
      const nums = [];
      const ops = [];
  
      // 最初の数（2桁〜3桁、200以下）
      let value = randInt10to200();
      nums.push(value);
  
      let ok = true; // 途中で破棄するかどうかのフラグ
  
      for (let i = 0; i < termCount - 1; i++) {
        // 現在の value から「10〜200の約数」を集める（÷の候補）
        const divisors = [];
        for (let d = 10; d <= 200; d++) {
          if (value % d === 0) {
            divisors.push(d);
          }
        }
  
        // ÷ が使えない場合は × 固定
        let op;
        if (divisors.length === 0) {
          op = "×";
        } else {
          // × or ÷ をランダムに選択
          op = Math.random() < 0.5 ? "×" : "÷";
        }
  
        let nextNum;
  
        if (op === "×") {
          // 掛け算は答えが大きくなりすぎないように制限
          let tries = 0;
          while (true) {
            nextNum = randInt10to200(); // 2桁〜3桁、200以下
  
            // ★ 同じ数はNG（すでに使った数と被ったらやり直し）
            if (nums.includes(nextNum)) {
              tries++;
              if (tries > 50) {
                ok = false;
                break;
              }
              continue;
            }
  
            if (value * nextNum <= MAX_ANSWER) break;
  
            tries++;
            if (tries > 50) {
              ok = false;
              break;
            }
          }
          if (!ok) break;
  
          value *= nextNum;
        } else {
          // ÷ の場合は「約数リスト」からランダムに選ぶので必ず整数になる
          // ここでも「同じ数は使わない」ようにする
          const cand = divisors.filter((d) => !nums.includes(d));
          if (cand.length === 0) {
            // 使える約数がない場合はこの問題を破棄して作り直す
            ok = false;
            break;
          }
          nextNum = cand[randInt(0, cand.length - 1)];
          value /= nextNum;
        }
  
        nums.push(nextNum);
        ops.push(op);
      }
  
      if (!ok) continue;
  
      // ★ ここで「全部×」「全部÷」を排除
      const mulCount = ops.filter(op => op === "×").length;
      const divCount = ops.filter(op => op === "÷").length;
      if (mulCount === 0 || divCount === 0) {
        // どちらか一方しかない → やり直し
        continue;
      }
  
      const answer = value;
  
      // 念のためチェック（整数かつ正の数）
      if (!Number.isInteger(answer) || answer <= 0) continue;
  
      // 表示用の式を組み立て
      let exprParts = [String(nums[0])];
      for (let i = 0; i < ops.length; i++) {
        exprParts.push(` ${ops[i]} ${nums[i + 1]}`);
      }
      const exprHtml = exprParts.join("");
  
      return { exprHtml, answer };
    }
  }
  
  


  function makeOneProblem() {
    const type = randInt(1, 2);
  
    if (type === 1) return makeOneProblemInt(); 
    return makeOneProblemIntMulDiv();
  }
  

  // ------------------------------------
// 生成メイン（第2章用）
// ※ HTMLは第1章と同じ構造想定
// ------------------------------------
function generateQuestions() {
  const inputEl = document.getElementById("questionCount");
  const raw = parseInt(inputEl.value, 10);
  const n = Math.min(100, Math.max(1, isNaN(raw) ? 20 : raw)); // 1〜100の範囲に制限

  const PAGE_SIZE = 10;

  const problemsRoot = document.getElementById("problems-root");
  const answersRoot = document.getElementById("answers-root");
  problemsRoot.innerHTML = "";
  answersRoot.innerHTML = "";

  // 最初は答え欄を閉じておく想定（別ボタンで開く運用）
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

      // 2ページ目以降にヘッダーを入れたい場合（元コード踏襲）
      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 1章 ーー";
        problemPageDiv.appendChild(headerP);
      }

      // 2カラム用 UL
      problemUl = document.createElement("ul");
      problemUl.className = "problem-grid"; // CSSで2カラム指定
      problemPageDiv.appendChild(problemUl);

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
      headerA.textContent = "ーー 1章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

      answerUl = document.createElement("ul");
      answerUl.className = "answer-grid"; // CSSで2カラム指定
      answerPageDiv.appendChild(answerUl);

      // ★★★ 各ページ末尾に署名欄を追加 ★★★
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
    problemUl.appendChild(liQ);

    // --- 答え1問分 ---
    const liA = document.createElement("li");
    liA.innerHTML = `(${num}) ${exprHtml} ＝ <span class="answer-red">${answer}</span>`;
    answerUl.appendChild(liA);
  }
}


  
  // ボタン制御は第1章と同じ
  document.getElementById("generateBtn").addEventListener("click", generateQuestions);
  
  document.getElementById("showAnswerBtn").addEventListener("click", () => {
    const s = document.getElementById("answerSection");
    s.style.display = "block";
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
  
  window.addEventListener("load", generateQuestions);
  