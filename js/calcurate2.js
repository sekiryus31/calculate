// ------------------------------------
// 共通：ランダム整数
// ------------------------------------
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 1〜3桁くらいの「簡単な整数」
// （ここでは 1〜300 にしている。必要なら範囲は調整可）
function randEasyInt() {
  return randInt(1, 200);
}

// values: [166, 22, 5, 4, ...]
// ops   : ["×", "＋", "×", "＋", ...]
function calcWithPriority(values, ops) {
    // --- 1. × ÷ を先に処理 ---
    const vals = [values[0]];
    const ops2 = [];
  
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const v  = values[i + 1];
  
      if (op === "×" || op === "÷") {
        const prev = vals.pop();
        const merged = (op === "×") ? prev * v : prev / v;
        vals.push(merged);
      } else {
        // ＋ − はいったん保留
        ops2.push(op);
        vals.push(v);
      }
    }
  
    // --- 2. ＋ − を左から処理 ---
    let result = vals[0];
    for (let i = 0; i < ops2.length; i++) {
      const op = ops2[i];
      const v  = vals[i + 1];
  
      if (op === "＋") result += v;
      else if (op === "−") result -= v;
    }
  
    return result;
  }
  
// 第2章：左側の式（乗除優先・途中も整数）を作る
// 戻り値: { expr: "166 ＋ 22×5 ＋ 4 － …", value: 整数値 }
function generateLeftExprAndValue() {
    while (true) {
      const opCount = randInt(2, 4); // 2〜4演算 → 3〜5項
      const tokens = [];

      // 演算子の履歴（全部同じ演算子かどうか判定用）
      const opHistory = [];
  
      // 乗除ブロックの現在値（最初の数）
      let first = randInt(10, 200);
      tokens.push(first);
  
      let blockVal = first;   // 現在の「×÷ブロック」の値
      let sum = 0;            // 完了したブロックの合計
      let sign = +1;          // 今のブロックにかかる符号（＋1 or −1）
  
      let ok = true;          // 条件NGになったら false にして作り直す
  
      for (let i = 0; i < opCount; i++) {
        const op = choice(["＋", "−", "×", "÷"]);
        opHistory.push(op);   // ★ 演算子の種類を記録
        let n;
  
        if (op === "×") {
          // 現在のブロックに × を掛ける
          n = randInt(2, 9);
          const newBlock = blockVal * n;
          if (newBlock > 3000) { ok = false; break; }  // 大きくなりすぎたらやり直し
          blockVal = newBlock;
          tokens.push("×", n);
  
        } else if (op === "÷") {
          // 現在のブロックを割り切れる 2〜9 だけ許可
          const divs = [];
          for (let d = 2; d <= 9; d++) {
            if (blockVal % d === 0) divs.push(d);
          }
          if (divs.length === 0) { ok = false; break; } // 割り切れないならこの式はボツ
  
          n = choice(divs);
          blockVal = blockVal / n; // 必ず整数
          tokens.push("÷", n);
  
        } else {
          // ＋ or − が来たら、今までのブロックを合計に反映して
          // 新しいブロックを開始する
  
          // まず今のブロックを sum に反映
          sum += sign * blockVal;
  
          // 新しいブロックの最初の数を決める
          const currentTotal = sum; // ここまでの合計
  
          if (op === "＋") {
            // ＋ のときは特に制約なし
            n = randInt(1, 100);
            sign = +1;
          } else {
            // − のときは「結果がマイナスにならない」ように制限
            let maxStart = Math.min(100, currentTotal);
            if (maxStart <= 0) { ok = false; break; }
            n = randInt(1, maxStart);
            sign = -1;
          }
  
          blockVal = n;
          tokens.push(op, n);
        }
      }
  
      if (!ok) continue;
  
      // 最後のブロックも合計に反映
      const finalValue = sum + sign * blockVal;
  
      // 結果の範囲チェック（必要に応じて調整）
      if (finalValue < 0 || finalValue > 5000) continue;

      // ★ 演算子が全部同じならボツ（＋だけ／×だけ／÷だけ／−だけを禁止）
      const uniqueOps = new Set(opHistory);
      if (uniqueOps.size === 1) {
          continue;
      }
  
      // ---- 表示式を作成（乗除ブロックごとに連結） ----
      let grouped = [];
      let block = "" + tokens[0];
  
      for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i];
        const num = tokens[i + 1];
  
        if (op === "×" || op === "÷") {
          // 乗除は同じブロック内に連結
          block += ` ${op} ${num}`;
        } else {
          // ＋ or − が来たらブロックを区切る
          grouped.push(block);
          grouped.push(op);
          block = "" + num;
        }
      }
      grouped.push(block);
  
      const leftExpr = grouped.join(" ");
  
      return { expr: leftExpr, value: finalValue };
    }
  }
  
  

  // 第2章：右側ブロック ｛…（…）…｝ を作る
// 戻り値: { expr: "｛ ... ｝", value: 整数値 }
function generateRightExprAndValue() {
    while (true) {
      let expr = "";
      let value = 0;
  
      const pattern = randInt(1, 4); // 4パターン
  
      if (pattern === 1) {
        // ｛ a ＋ b×（c ＋ d） ｝
        const c = randInt(1, 20);
        const d = randInt(1, 20);
        const b = randInt(2, 9);
        const a = randInt(1, 50);
  
        value = a + b * (c + d);
        if (value > 500) continue;
  
        expr = `｛ ${a} ＋ ${b}×（${c} ＋ ${d}） ｝`;
  
      } else if (pattern === 2) {
        // ｛ （a ＋ b）×c − d ｝
        const a = randInt(1, 30);
        const b = randInt(1, 30);
        const c = randInt(2, 9);
        const base = (a + b) * c;
  
        const d = randInt(1, Math.min(60, base - 1));
        value = base - d;
        if (value < 0 || value > 500) continue;
  
        expr = `｛ （${a} ＋ ${b}）×${c} − ${d} ｝`;
  
      } else if (pattern === 3) {
        // ｛ （a ＋ b）×c ÷ d ｝  ※割り切れる d を選ぶ
        const a = randInt(1, 20);
        const b = randInt(1, 20);
        const c = randInt(2, 9);
  
        const temp = (a + b) * c;
  
        const divs = [];
        for (let d = 2; d <= 9; d++) {
          if (temp % d === 0) divs.push(d);
        }
        if (divs.length === 0) continue;
  
        const d = choice(divs);
        value = temp / d;
        if (value > 500) continue;
  
        expr = `｛ （${a} ＋ ${b}）×${c} ÷ ${d} ｝`;
  
      } else {
        // ｛ a ＋ b×（c ＋ d） − e÷f ｝
        // e÷f が整数 & 途中マイナス禁止
      
        const c = randInt(1, 15);
        const d = randInt(1, 15);
        const b = randInt(2, 9);
        const a = randInt(1, 50);
        const f = randInt(2, 9);
      
        const inner = c + d;          // (c + d)
        const mul   = b * inner;      // b×(c + d)
        const base  = a + mul;        // a + b×(c + d)
      
        // q = e÷f の値を決める（base を超えない & 0 にならないように）
        let maxQ = Math.min(30, base - 1);
        if (maxQ < 1) continue;       // 安全のためボツにする
      
        const q = randInt(1, maxQ);   // 1〜maxQ
        const e = f * q;              // e÷f = q（必ず整数）
      
        value = base - q;             // ここで必ず value >= 1
        if (value > 500) continue;
      
        expr = `｛ ${a} ＋ ${b}×（${c} ＋ ${d}） − ${e}÷${f} ｝`;
      }
      
  
      return { expr, value };
    }
  }

  

  function makeOneProblemChap2() {
    while (true) {
  
      const { expr: leftExpr, value: leftVal } = generateLeftExprAndValue();
      const { expr: rightExpr, value: rightVal } = generateRightExprAndValue();
  

        // 左と右をつなぐ演算子（四則ランダム）
        const op = choice(["＋", "−"]);
        const type = randInt(1, 2);

        let ans;
        let exprHtml;

        if (op === "＋") {
            ans = leftVal + rightVal;
            if (ans > 999) continue;
            if(type === 1){
                exprHtml = `${leftExpr} ＋ ${rightExpr}`;
            }else {
                exprHtml = `${rightExpr} ＋ ${leftExpr}`;
            }

        } else if (op === "−") {
            // マイナス禁止なので leftVal >= rightVal のときだけ採用
            if (leftVal < rightVal) continue;
            
            if(type === 1){
                if (leftVal < rightVal) continue;
                ans = leftVal - rightVal;
                exprHtml = `${leftExpr} − ${rightExpr}`;
            }else {
                if (rightVal < leftVal) continue;
                ans = rightVal - leftVal;
                exprHtml = `${rightExpr} − ${leftExpr}`;
            }

        } else if (op === "×") {
            ans = leftVal * rightVal;
            if (ans > 999) continue;
            exprHtml = `${leftExpr} × ${rightExpr}`;

        } else {
            // ÷ ：左 ÷ 右。割り切れる組み合わせだけ採用
            if (rightVal === 0) continue;
            if (leftVal % rightVal !== 0) continue;

            ans = leftVal / rightVal;
            if (ans > 999) continue;

            exprHtml = `${leftExpr} ÷ ${rightExpr}`;
        }

        // 念のため
        if (ans < 0) continue;

        return { exprHtml, answer: ans };
    }
  }
  
  

// ------------------------------------
// 生成メイン（第2章用）
// ※ HTMLは第1章と同じ構造想定
// ------------------------------------
function generateQuestions() {
  const n = Math.min(
    100,
    Math.max(1, parseInt(document.getElementById("questionCount").value, 10))
  );

  const PAGE_SIZE = 8;  // ★ 第2章は 8問ごとに改ページ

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
        headerP.textContent = "ーー 2章 ーー";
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
      headerA.textContent = "ーー 2章(こたえ) ーー"; // ★元の文言を維持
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
    const { exprHtml, answer } = makeOneProblemChap2();

    // 問題側
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ最後の問題に付ける（元コード準拠：1問だけ）
    if (i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }

    // 新しいページの最初の1問に余白（元コード準拠）
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え側（★ここは元の仕様そのまま）
    const liA = document.createElement("li");
    liA.innerHTML =
      `(${num}) ${exprHtml} ＝ ` +
      `<span class="answer-red">${answer}</span>`;

    if (i % PAGE_SIZE === PAGE_SIZE - 1) {
      liA.classList.add("no-min-height");
    }
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0)) {
      liA.classList.add("first-on-page");
    }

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
