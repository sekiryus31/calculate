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
    const whole = randInt(1, 9);
    while (true) {
      const d = randInt(2, 15);
      const n = randInt(1, d - 1);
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
  
  // function evaluateWithPriority(frOperands, ops) {
  //   // --- Step1: 乗除を先に処理 ---
  //   const newOperands = [frOperands[0]];
  //   const newOps = [];
  
  //   for (let i = 0; i < ops.length; i++) {
  //     const op = ops[i];
  //     const next = frOperands[i + 1];
  
  //     if (op === "×" || op === "÷") {
  //       const prev = newOperands.pop(); // 直前の値（分数）

  //       // ★追加：0で割るのは禁止（next が 0 かどうかは「分子が0」で判定）
  //       if (op === "÷" && next.n === 0) return null;

  //       const res = (op === "×") ? mul(prev, next) : divv(prev, next);
  //       newOperands.push(res);
  //     } else {
  //       // ＋ / − は後で処理するためにそのまま保持
  //       newOps.push(op);
  //       newOperands.push(next);
  //     }
  //   }
  
  //   // --- Step2: 残った + / - を左から順に処理 ---
  //   let cur = newOperands[0];
  
  //   for (let i = 0; i < newOps.length; i++) {
  //     const op = newOps[i];
  //     const next = newOperands[i + 1];
  //     if (op === "＋") cur = add(cur, next);
  //     else cur = sub(cur, next);
  //   }
  
  //   const out = simplify(cur);
  //   if (!out || out.d === 0) return null;
  //   return out;
  // }



function evaluateWithPriority(frOperands, ops) {
  // 0/1 とかの入力でも安全に
  if (!frOperands || frOperands.length === 0) return null;

  // 分母を正に寄せつつ、負かどうか判定（simplify が d<0 を返す可能性も潰す）
  function normalize(fr) {
    if (!fr || fr.d === 0) return null;
    if (fr.d < 0) return { n: -fr.n, d: -fr.d };
    return fr;
  }
  function isNegative(fr) {
    fr = normalize(fr);
    if (!fr) return true; // 異常値は弾く
    return fr.n < 0;      // d>0 前提
  }

  // --- Step1: 乗除を先に処理 ---
  const newOperands = [frOperands[0]];
  const newOps = [];

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const next = frOperands[i + 1];

    if (op === "×" || op === "÷") {
      const prev = newOperands.pop();

      // 0で割る禁止
      if (op === "÷" && next.n === 0) return null;

      let res = (op === "×") ? mul(prev, next) : divv(prev, next);
      res = simplify(res);
      res = normalize(res);
      if (!res) return null;

      // ★途中でマイナスになったらNG
      if (isNegative(res)) return null;

      newOperands.push(res);
    } else {
      // ＋ / − は後で処理するためにそのまま保持
      newOps.push(op);
      newOperands.push(next);
    }
  }

  // --- Step2: 残った + / - を左から順に処理 ---
  let cur = simplify(newOperands[0]);
  cur = normalize(cur);
  if (!cur) return null;
  if (isNegative(cur)) return null; // 念のため

  for (let i = 0; i < newOps.length; i++) {
    const op = newOps[i];
    const next = newOperands[i + 1];

    let res;
    if (op === "＋") res = add(cur, next);
    else            res = sub(cur, next);

    res = simplify(res);
    res = normalize(res);
    if (!res) return null;

    // ★途中でマイナスになったらNG（カッコ内もここで落ちる）
    // if (isNegative(res)){
    //   console.log("out");
    //   console.log(res);
    // }
    if (isNegative(res)) return null;

    cur = res;
  }

  // 最終結果
  const out = simplify(cur);
  const norm = normalize(out);
  if (!norm) return null;

  // 最終がマイナスも禁止ならこれもON（必要なら）
  if (isNegative(norm)) return null;

  return norm;
}

  function randomOperand() {
    if (Math.random() < 0.5) {
      return makeDecimalOperand();
    } else {
      return makeFractionOperand();
    }
  }




  function addRandomBrackets(tokens, termCount) {
    // オペランド位置: 0,2,4,..., 2*(termCount-1)
    const operandIndices = [];
    for (let i = 0; i < termCount; i++) {
      operandIndices.push(i * 2);
    }
  
    // 項が2以下なら括弧はつけない
    if (termCount <= 3) return;
  
    // 🧩 まず「括弧を1組にするか / 2組にするか」を決める
      // 🧩 まず「括弧を1組にするか / 2組にするか」を決める
    const useTwoLevels = (termCount >= 4) && (Math.random() < 0.5);

    // --------------------------------------------------
    // ① 括弧1組だけ → 必ず ( ) ＋ 式全体は括らない
    // --------------------------------------------------
    if (!useTwoLevels) {
      let sTerm, eTerm;

      while (true) {
        sTerm = randInt(0, termCount - 2);
        eTerm = randInt(sTerm + 1, termCount - 1);

        // ★ 式全体を丸ごと括弧にしない
        if (sTerm === 0 && eTerm === termCount - 1) continue;

        break;
      }

      const sIdx = operandIndices[sTerm];
      const eIdx = operandIndices[eTerm];

      tokens[sIdx] = "(" + tokens[sIdx];
      tokens[eIdx] = tokens[eIdx] + ")";

      return;
    }

  
    // --------------------------------------------------
    // ② 括弧2組 → ｛ … ( … ) … ｝ の形に固定
    // --------------------------------------------------
  
    // --- 外側の ｛｝ 範囲を決める ---
    let sCurlyTerm, eCurlyTerm;
  
    while (true) {
      sCurlyTerm = randInt(0, termCount - 2);               // 開始オペランド番号
      eCurlyTerm = randInt(sCurlyTerm + 1, termCount - 1);  // 終了オペランド番号
  
      // 中身が最低3項以上（内側()を入れるため）
      if (eCurlyTerm - sCurlyTerm + 1 < 3) continue;
  
      // 式全体を丸ごと括らない
      if (sCurlyTerm === 0 && eCurlyTerm === termCount - 1) continue;
  
      break;
    }
  
    const sCurlyIdx = operandIndices[sCurlyTerm];
    const eCurlyIdx = operandIndices[eCurlyTerm];
  
    // --- 内側の () 範囲を決める（必ず ｛｝の内側に完全に入れる） ---
    let sParenTerm, eParenTerm;
  
    while (true) {
      sParenTerm = randInt(sCurlyTerm + 1, eCurlyTerm - 1);
      eParenTerm = randInt(sParenTerm + 1, eCurlyTerm - 1);
  
      // 中身2項以上
      if (eParenTerm - sParenTerm + 1 < 2) continue;
  
      break;
    }
  
    const sParenIdx = operandIndices[sParenTerm];
    const eParenIdx = operandIndices[eParenTerm];
  
    // --- tokens に実際に括弧を付与する ---
  
    // 開き側
    if (sCurlyIdx === sParenIdx) {
      // ｛(A の形
      tokens[sCurlyIdx] = "｛(" + tokens[sCurlyIdx];
    } else {
      tokens[sCurlyIdx] = "｛" + tokens[sCurlyIdx];
      tokens[sParenIdx] = "(" + tokens[sParenIdx];
    }
  
    // 閉じ側
    if (eCurlyIdx === eParenIdx) {
      // B)｝ の形
      tokens[eCurlyIdx] = tokens[eCurlyIdx] + ")｝";
    } else {
      tokens[eParenIdx] = tokens[eParenIdx] + ")";
      tokens[eCurlyIdx] = tokens[eCurlyIdx] + "｝";
    }
  }


    function makeOneMixedProblemWithBrackets() {
      while (true) {
        // const termCount = randInt(3, 6); // 3〜5項
        const termCount = 4;
    
        // オペランド生成
        const operands = [];
        for (let i = 0; i < termCount; i++) {
          operands.push(randomOperand()); // { fr, display, isInteger } を想定
        }
    
        // 演算子生成
        const opSymbols = ["＋", "−", "×", "÷"];
        const ops = [];
        for (let i = 0; i < termCount - 1; i++) {
          const sym = opSymbols[randInt(0, opSymbols.length - 1)];
          ops.push(sym);
        }
    
        // ÷ を最低1つは入れる
        if (!ops.includes("÷")) {
          const idx = randInt(0, ops.length - 1);
          ops[idx] = "÷";
        }

   
        const frOperands = operands.map(o => o.fr);
    
        // --- 括弧位置を決める ---
        let hasParen = false;
        let s = 0, e = 0;
        let bracketType = "none"; // "round" or "curly"
    
        if (termCount >= 3) {
          hasParen = true;
          while (true) {
            s = randInt(0, termCount - 2);
            e = randInt(s + 1, termCount - 1);
    
            // 式全体を括るのは禁止
            if (s === 0 && e === termCount - 1) continue;
    
            // 1項だけの括弧を避けたいならここで弾く（必要ならON）
            // if (e === s) continue;
    
            break;
          }
          // 丸カッコか波カッコかをランダムで選ぶ
          bracketType = (randInt(0, 1) === 0) ? "round" : "curly";
        }
    
        // --- ここで答えを決定（括弧を反映） ---
        let ans;
    
        if (!hasParen) {
          // 括弧なし
          ans = evaluateWithPriority(frOperands, ops);
          if (!ans) continue;
        } else {
          // 1) 括弧内 s〜e を評価
          const sub = evaluateWithPriority(
            frOperands.slice(s, e + 1),
            ops.slice(s, e)
          );
          if (!sub) continue;
          console.log(ops.slice(s, e).length !== frOperands.slice(s, e + 1).length - 1);
          if (ops.slice(s, e).length !== frOperands.slice(s, e + 1).length - 1) {
            console.log("SHAPE NG: paren-input", { s, e, frOperands, ops });
            continue;
          }
    
          // 2) 括弧部分を 1 項に潰した新しい配列を作る
          const newOperands = [];
          for (let i = 0; i < frOperands.length; i++) {
            if (i === s) {
              newOperands.push(sub);
              i = e; // e まで飛ばす
            } else {
              newOperands.push(frOperands[i]);
            }
          }
    
          const newOps = [];
          for (let i = 0; i < ops.length; i++) {
            if (i >= s && i <= e - 1) continue; // 括弧内部の演算子は捨てる
            newOps.push(ops[i]);
          }
    
          // 3) 潰した式全体を再評価
          ans = evaluateWithPriority(newOperands, newOps);
          // if (!ans) {
          //   console.log(ans);
          //   console.log("clear!!");
          // }
          if (!ans) continue;
        }
    
        // 条件チェック
        if (ans.n <= 0) continue;               // 正の数のみ
        if (ans.d === 1) continue;              // 整数解はNG
        if (String(Math.abs(ans.n)).length > 2) continue; // 分子2桁以内
        if (String(Math.abs(ans.d)).length > 2) continue; // 分母2桁以内
        // --- トークン配列（表示用） ---
        const tokens = [];
        tokens.push(operands[0].display);
        for (let i = 0; i < ops.length; i++) {
          tokens.push(ops[i]);
          tokens.push(operands[i + 1].display);
        }

        // オペランド index → token index は「×2」
        if (hasParen) {
          const startTokenIndex = 2 * s;
          const endTokenIndex   = 2 * e;

          // まず ( ) を付ける
          tokens[startTokenIndex] = "(" + tokens[startTokenIndex];
          tokens[endTokenIndex]   = tokens[endTokenIndex] + ")";

          // ★ ここから：外側に ｛ ｝ を付ける（オプション）

          // 50%くらいの確率で ｛｝ を付ける
          if (randInt(0, 1) === 0) {
            const outerStartOpIndex = 0;   // 先頭のオペランド
            const outerEndOpIndex   = e;   // 内側の終わり

            // 少なくとも内括弧以外も含んでいるか？
            const coversExtra =
              outerStartOpIndex < s || outerEndOpIndex > e;

            // ★ 追加：式全体を丸ごと囲う場合はNG
            const coversAll =
              outerStartOpIndex === 0 && outerEndOpIndex === termCount - 1;

            if (coversExtra && termCount >= 4 && !coversAll) {
              const outerStartTokenIndex = outerStartOpIndex * 2;
              const outerEndTokenIndex   = outerEndOpIndex * 2;

              tokens[outerStartTokenIndex] =
                "｛" + tokens[outerStartTokenIndex];
              tokens[outerEndTokenIndex] =
                tokens[outerEndTokenIndex] + "｝";
            }
          }
          
        }

        // 括弧なしパターンはそのまま
        const expr = tokens.join(" ");

        return {
          exprHtml: expr,
          answer: ans
        };
      }
    }
    






  /* ===== まとめドリル用：1問生成 ===== */
  function makeOneMixedProblem() {
    while (true) {
      const termCount = randInt(3, 5); // 3項 or 4項
  
      // オペランド（小数）の生成
      const operands = [];
      for (let i = 0; i < termCount; i++) {
        operands.push(randomOperand());
      }
  
      // 全て整数だけの式は避けたい場合は↓有効化
      // if (operands.every(op => op.isInteger)) continue;
  
      // 四則ミックス：＋−×÷をランダム
      let ops = [];
      const opSymbols = ["＋", "−", "×", "÷"];
      for (let i = 0; i < termCount - 1; i++) {
        const sym = opSymbols[randInt(0, opSymbols.length - 1)];
        ops.push(sym);
      }
  
      // ★ ÷ が1つもなければ、どこか1個を強制的に ÷ にする
      if (!ops.includes("÷")) {
        const idx = randInt(0, ops.length - 1);
        ops[idx] = "÷";
      }
  
      // 分数配列（計算用）
      const frOperands = operands.map(o => o.fr);
  
      // 優先順位付きで評価（× ÷ 先、＋ − 後）
      const ans = evaluateWithPriority(frOperands, ops);
  
      // --- 条件チェック ---
  
      // 1) 答えが正の数
      if (ans.n <= 0) continue;
  
      // 2) 答えが整数（分母1）はNG → 再作成
      if (ans.d === 1) continue;
  
      // 3) 分子・分母とも2桁以内
      if (String(Math.abs(ans.n)).length > 2) continue;
      if (String(Math.abs(ans.d)).length > 2) continue;
  
      // --- 問題文（小数表示） ---
      let expr = operands[0].display;
      for (let i = 0; i < ops.length; i++) {
        expr += ` ${ops[i]} ${operands[i + 1].display}`;
      }
  
      return {
        exprHtml: expr,
        answer: ans
      };
    }
  }
  
  
  /* ===== 表示処理 ===== */
  
  function generateQuestions() {
  let n = parseInt(document.getElementById("questionCount").value, 10);
  if (isNaN(n) || n < 1) n = 20;
  if (n > 100) n = 100;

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
        headerP.textContent = "ーー 6章 ーー";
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

      // 【答え】側 1ページ分コンテナ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 6章(こたえ) ーー";
      answerPageDiv.appendChild(headerA);

      // 答え 2カラム UL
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
    const { exprHtml, answer } = makeOneMixedProblemWithBrackets();

    // 問題側
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml} ＝`;

    // ページ最後の問題に付ける
    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1) {
      liQ.classList.add("no-min-height");
    }

    // 新しいページの最初の1〜2問に余白
    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1)) {
      liQ.classList.add("first-on-page");
    }

    problemUl.appendChild(liQ);

    // 答え側（★ここは元コードどおりの形を維持）
    const liA = document.createElement("li");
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
  
  // document.getElementById("showAnswerBtn").addEventListener("click", () => {
  //   const sec = document.getElementById("answerSection");
  //   sec.style.display = "block";
  //   window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  // });
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("showAnswerBtn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const sec = document.getElementById("answerSection");
    if (!sec) return;

    sec.style.display = "block";
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
  
  window.addEventListener("load", generateQuestions);
  