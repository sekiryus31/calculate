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
  let r = fr.r;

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

  // 表示文字列を raw から「手作り」する（丸めなし）
  const intPart = Math.trunc(raw / 100); // 整数部
  const frac2   = raw % 100;             // 小数第2位まで（0〜99）

  let display;
  if (frac2 === 0) {
    // 例: 300 → "3"
    display = String(intPart);
  } else if (frac2 % 10 === 0) {
    // 例: 260 → "2.6"
    display = `${intPart}.${frac2 / 10}`;
  } else {
    // 例: 237 → "2.37"
    display = `${intPart}.${String(frac2).padStart(2, "0")}`;
  }

  return {
    type: "dec",
    fr: frac(raw, 100), // 内部の値はそのまま raw/100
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

function evaluateWithPriority(frOperands, ops) {
  // --- Step1: 乗除を先に処理 ---
  const newOperands = [frOperands[0]];
  const newOps = [];

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const next = frOperands[i + 1];

    if (op === "×" || op === "÷") {
      const prev = newOperands.pop(); // 直前の値（分数）
      const res = (op === "×") ? mul(prev, next) : divv(prev, next);
      newOperands.push(res);
    } else {
      // ＋ / − は後で処理するためにそのまま保持
      newOps.push(op);
      newOperands.push(next);
    }
  }

  // --- Step2: 残った + / - を左から順に処理 ---
  let cur = newOperands[0];

  for (let i = 0; i < newOps.length; i++) {
    const op = newOps[i];
    const next = newOperands[i + 1];
    if (op === "＋") cur = add(cur, next);
    else cur = sub(cur, next);
  }

  return simplify(cur);
}


function randomOperand() {
  if (Math.random() < 0.5) {
    return makeDecimalOperand();
  } else {
    return makeFractionOperand();
  }
}






function makeSolveBasic() {
  while (true) {
    // 解答になる x
    const x = randInt(1, 30);

    // □ を含む 3〜5項の式を生成
    const { exprHtml, value } = makeRandomExprWithX(x);

    // 最終形： 式 ＝ value
    const finalExpr = `${exprHtml}＝${value}`;

    return {
      exprHtml: finalExpr,
      answer: { n: x, d: 1 }
    };
  }
}


function makeRandomExprWithX(x) {
  while (true) {
    const t = randInt(1, 1);
    let terms = 0;
    if (t <= 1) {
      terms = 2;
    }else{
      terms = 2;
    }

    let exprParts = [];

    // □を必ず1回入れる位置を決める
    const xPos = randInt(0, terms - 1);

    for (let i = 0; i < terms; i++) {
      if (i === xPos) {
        exprParts.push("□");
      } else {
        // ランダムに数値 or 括弧付き or 係数付きを作る
        const p = randInt(1, 4);
        if (p === 1) {
          exprParts.push(String(randInt(1, 20)));
        } else if (p === 2) {
          exprParts.push(`(${randInt(1, 20)}＋${randInt(1, 10)})`);
        } else if (p === 3) {
          exprParts.push(`${randInt(1, 10)}−${randInt(1, 5)}`);
        } else {
          exprParts.push(`(${randInt(1, 10)}÷${randInt(1, 5)})`);
        }
      }
    }

    // 間に＋ or − をランダムに入れる
    let expr = exprParts[0];
    const usedOps = []; // ★ 使った演算子を記録する
    
    for (let i = 1; i < terms; i++) {
      let op;
      const ops = randInt(1, 4);
      if(ops === 1){
        op = "＋";
      }else if(ops === 2){
        op = "−";
      }else if(ops === 3){
        op = "×";
      }else if(ops === 4){
        op = "÷";
      }
      // const op = Math.random() < 0.5 ? "＋" : "−";
      expr += ` ${op} ${exprParts[i]}`;
    }

    // ★ 演算子が2個以上あって、全部同じなら作り直し
    if (usedOps.length >= 2) {
      const first = usedOps[0];
      if (usedOps.every(o => o === first)) {
        continue; // while(true) の先頭からやり直し
      }
    }

    // expr の □ を x に置き換えて、計算できるかチェック
    const evalExpr = expr.replace(/□/g, x);
    let result;

    try {
      //  "＋" → "+"  "−" → "-"  に戻し、eval で計算
      const jsExpr = evalExpr.replace(/＋/g, "+").replace(/−/g, "-").replace(/×/g, "*");
      result = eval(jsExpr);
    } catch (e) {
      continue;
    }

    // 結果が自然に見える整数だけ採用
    if (!Number.isInteger(result)) continue;
    if (result < -50 || result > 200) continue;
    if (result < 0) continue;

    return {
      exprHtml: expr,
      value: result
    };
  }
}




function makeRandomDecimal() {
  let raw, value, fr;

  while (true) {
    raw = randInt(2, 250);
    value = raw / 100;
    if (value === 1) continue; 

    // 約分後の分数をチェック
    fr = simplify(frac(raw, 100));

    // 分母が1桁（1〜9）のときだけ採用
    if (fr.d <= 9) {
      break;
    }
    if(fr.d < 0 || fr.n < 0){
      continue;
    }
  }

  // 表示用文字列：2.60 → 2.6, 3.00 → 3
  let display = value.toFixed(2);
  display = String(parseFloat(display));

  const isInteger = Number.isInteger(value);

  return {
    fr,        // 約分済みの分数（分母は必ず1,2,4,5のどれか）
    display,   // 問題文用の小数
    isInteger
  };
}


function makeSolveDecimalBasic() {
  while (true) {
    // ① □ の値（小数）を先に決める
    const xOp = makeDecimalOperand();   // { fr, display, isInteger } を想定
    let xFrac = simplify(xOp.fr);       // {n, d}

    // □の分母・分子を制限（2桁以内など）
    if (Math.abs(xFrac.n) > 30) continue;
    if (xFrac.d > 30) continue;

    // ② 項数（外側の項）を 3〜5 にする
    const t = randInt(1, 1);
    let termCount = 0;
    if (t <= 1) {
      termCount = 2;
    }else if (t <= 3) {
      termCount = 3;
    }else if(t <= 4){
      termCount = 4;
    }else {
      termCount = 5;
    }

    const termTexts = []; // 左辺の表示用文字列
    const termFracs = []; // 計算用の分数 {n,d}

    // □ を入れる位置
    const xPos = randInt(0, termCount - 1);

    let usedParen = false; // 括弧を1回は使ったか？
    let equalValue = false;
    for (let i = 0; i < termCount; i++) {
      if (i === xPos) {
        // □ の項
        termTexts.push("□");
        termFracs.push(xFrac);
      } else {
        // その項を「括弧つき」にするかどうか
        const makeParen = Math.random() < 0.4; // 40%くらいで括弧候補

        if (makeParen) {
          // (a × b) または (a ÷ b)
          const  A = makeDecimalOperand();
          const  B = makeDecimalOperand();
          if (A.value === B.value) {
            equalValue = true;
            break;  // ★ 同じ数字ならやり直し
          }
          const innerOp = Math.random() < 0.5 ? "×" : "÷";

          let innerFrac;
          if (innerOp === "×") innerFrac = mul(A.fr, B.fr);
          else innerFrac = divv(A.fr, B.fr);

          innerFrac = simplify(innerFrac);

          const innerText = `(${A.display} ${innerOp} ${B.display})`;

          termTexts.push(innerText);
          termFracs.push(innerFrac);
          usedParen = true;

        } else {
          // 括弧なしのシンプル小数
          const t = makeDecimalOperand();
          termTexts.push(t.display);
          termFracs.push(simplify(t.fr));
        }
      }
    }
    if(equalValue)continue;

    // ③ 演算子（＋, −, ×, ÷）をランダムに決める
    const ops = [];
    const opCandidates = ["＋", "−", "×", "÷"];
    for (let i = 0; i < termCount - 1; i++) {
      const op = opCandidates[randInt(0, opCandidates.length - 1)];
      ops.push(op);
    }

    // ④ 分数で「乗除優先」で計算する関数
    function evalFracWithPriority(fracs, ops) {
      // コピーして破壊的に処理
      let fs = fracs.map(f => ({ n: f.n, d: f.d }));
      let os = ops.slice();

      // 1段階目：×と÷を先に処理
      for (let i = 0; i < os.length; ) {
        const op = os[i];
        if (op === "×" || op === "÷") {
          const a = fs[i];
          const b = fs[i + 1];
          let res = (op === "×") ? mul(a, b) : divv(a, b);
          res = simplify(res);
          fs.splice(i, 2, res);
          os.splice(i, 1);
          // i はそのまま
        } else {
          i++;
        }
      }

      // 2段階目：＋と−を左から順に
      let cur = fs[0];
      for (let i = 0; i < os.length; i++) {
        const op = os[i];
        const f = fs[i + 1];
        if (op === "＋") cur = add(cur, f);
        else cur = sub(cur, f);
      }
      return simplify(cur);
    }

    const rhsFrac = evalFracWithPriority(termFracs, ops);

     // ⑤ マイナス値はNG
     const rhsValue = rhsFrac.n / rhsFrac.d;
     if (rhsValue <= 0) continue;       // ★ ここでマイナス（0含む）を排除
     if (rhsValue > 25) continue;      // 大きすぎても弾く（好みで調整）
 
     // 右辺を分数化して分母チェック
     const rhsSimple = simplify(rhsFrac); // or simplify(rhsFrac)
     if (rhsSimple.d >= 100 || rhsSimple.n >= 100) continue;

    // ⑥ 右辺の表示用小数
    // ⑥ 右辺の値の誤差修正
    const rhsFixed = Math.round(rhsValue * 1e8) / 1e8;
    // 小数第1位まででなければ捨てる（丸めなし）
    if (!hasAtMostOneDecimal(rhsFixed)) continue;
    // マイナスは禁止
    if (rhsFixed < 0) continue;
    // 表示用（丸めずに文字列生成）
    const rhsDisplay = formatAtMostOneDecimal(rhsFixed);

    // ⑦ 左辺の式文字列を組み立て
    let expr = termTexts[0];
    for (let i = 0; i < ops.length; i++) {
      expr += ` ${ops[i]} ${termTexts[i + 1]}`;
    }
    const exprHtml = `${expr} ＝ ${rhsDisplay}`;

    return {
      exprHtml,
      answer: xFrac,          // □ の値（分数）
      answerFormat: "decimal" // 表示は小数
    };
  }
}




function fracToDecimalString(fr, digits = 2) {
  const value = fr.n / fr.d;
  // 例: 3.50 → "3.5", 4.00 → "4"
  return String(parseFloat(value.toFixed(digits)));
}



// 分母1桁（2〜9）の真分数だけ作る
function makeFractionOperand() {
  while (true) {
    const n = randInt(1, 9);    // 分子1〜9
    const d = randInt(2, 9);    // 分母2〜9（1は禁止）
    const fr = simplify({ n, d });

    // 約分後も分母1桁＆真分数のまま
    if (fr.d <= 9 && fr.d !== 1) {
      return {
        fr,
        display: improperFracToHtml(fr),   // 表示用HTML（既存関数想定）
        isInteger: false
      };
    }
  }
}


  function makeSolveFractionBasic() {
    while (true) {
      const t = randInt(1, 1);
      let termCount = 0;
      if (t <= 1) {
        termCount = 3;
      }else if (t <= 3) {
        termCount = 4;
      }else{
        termCount = 5;
      }
      const ops = ["＋", "−", "×", "÷"];
  
      // □ を置く位置（0〜termCount-1）
      const xIndex = randInt(0, termCount - 1);
  
      // 括弧の開始・終了位置（0〜termCount-1 の間で s<e）
      let s = randInt(0, termCount - 2);
      let e = randInt(s + 1, termCount - 1);
      // 式全体を丸ごと括弧にするのは避ける（見た目上、括弧の意味を持たせるため）
      if (s === 0 && e === termCount - 1) {
        // どこかをずらす
        if (e - s >= 2) {
          s = 1; // 先頭は外す
        } else {
          e = termCount - 2; // 末尾を外す
        }
      }
  
      // ---- 項リスト作成 ----
      const terms = [];
      for (let i = 0; i < termCount; i++) {
        if (i === xIndex) {
          // □ の場所
          terms.push({
            isX: true,
            fr: null,        // 後で代入
            display: "□"
          });
        } else {
          const f = makeFractionOperand(); // { fr:{n,d}, display:"a/b" など }
          terms.push({
            isX: false,
            fr: f.fr,
            display: f.display
          });
        }
      }
  
      // ---- 演算子リスト作成 ----
      const opList = [];
      for (let i = 0; i < termCount - 1; i++) {
        opList.push(ops[randInt(0, ops.length - 1)]);
      }
  
      // ---- ① x を仮に決める（答え候補） ----
      const xCandidate = makeFractionOperand(); // 正解になる分数
      terms[xIndex].fr = xCandidate.fr;
  
      // ---- ② 括弧つきで式全体の値を計算し、右辺(b)を決定 ----
      let ok = true;
      // 2-1. 括弧の中 (s〜e) を計算
      let subt = terms[s].fr;
      if (subt.n <= 0) ok = false;
      for (let i = s + 1; i <= e; i++) {
        const op = opList[i - 1];
        const right = terms[i].fr;
        if (op === "＋") subt = simplify(add(subt, right));
        else if (op === "−") subt = simplify(sub(subt, right)); // sub - right
        else if (op === "×") subt = simplify(mul(subt, right));
        else subt = simplify(divv(subt, right));

        // 途中で 0 以下ならアウト
        if (subt.n <= 0) ok = false; 
      }
      if (!ok) continue;
  
      // 2-2. 括弧の前の部分 (0〜s-1) を計算し、sub と接続
      let result;
      if (s === 0) {
        result = subt;
      } else {
        result = terms[0].fr;
        for (let i = 1; i <= s - 1; i++) {
          const op = opList[i - 1];
          const right = terms[i].fr;
          if (op === "＋") result = simplify(add(result, right));
          else if (op === "−") result = simplify(sub(result, right));
          else if (op === "×") result = simplify(mul(result, right));
          else result = simplify(divv(result, right));
          if (result.n <= 0) ok = false;
        }
        if (!ok) continue;

        const connectOp = opList[s - 1];
        if (connectOp === "＋") result = simplify(add(result, subt));
        else if (connectOp === "−") result = simplify(sub(result, subt));
        else if (connectOp === "×") result = simplify(mul(result, subt));
        else result = simplify(divv(result, subt));

        if (result.n <= 0) ok = false;
      }
      if (!ok) continue;
  
      // 2-3. 括弧の後ろの部分 (e+1〜termCount-1) を順に計算
      for (let i = e + 1; i < termCount; i++) {
        const op = opList[i - 1];
        const right = terms[i].fr;
        if (op === "＋") result = simplify(add(result, right));
        else if (op === "−") result = simplify(sub(result, right));
        else if (op === "×") result = simplify(mul(result, right));
        else result = simplify(divv(result, right));

        if (result.n <= 0) ok = false;
      }
      if (!ok) continue;
  
      // 右辺 b が汚い or 負数ならやり直し
      if (Math.abs(result.n) > 99 || result.d > 9) continue;
      if (result.n <= 0) continue; // −値はNGならここで弾く
  
      // ---- ③ 正解 x のチェック ----
      const ans = simplify(xCandidate.fr);
      if (Math.abs(ans.n) > 99 || ans.d > 9) continue;
      if (ans.d === 1) continue; // 整数解は避けたい
      if (ans.n <= 0) continue;  // 答えも −値はNGにする場合
  
      // ---- ④ 式のHTML組み立て（括弧つき） ----
      let exprHtml = "";
      for (let i = 0; i < termCount; i++) {
        if (i === s) exprHtml += "(";
  
        exprHtml += terms[i].display;
  
        if (i === e) exprHtml += ")";
  
        if (i < termCount - 1) {
          exprHtml += ` ${opList[i]} `;
        }
      }
      exprHtml += ` ＝ ${improperFracToHtml(result)}`;

      if (!/\([^\)]*[＋−×÷][^\)]*\)/.test(exprHtml)) continue;

  
      return {
        exprHtml,
        answer: ans
      };
    }
  }
    


function makeSolveRemainderIntHard() {
  while (true) {
    // □ の答え
    const x = randInt(3, 15);

    // □を含む「複雑な除数の式」を作る
    const { divisor, exprHtml } = makeDivisorExpr(x);

    // 商 q と あまり r を決める
    const q = randInt(2, 9);
    const r = randInt(1, divisor - 1); // 0 < r < divisor
    //  19 ÷ (□＋5) ＝ 2 あまり 3  X=3
    // 19 / 8 = 2 ...3
    // console.log(`q: ${q}`);
    // console.log(`r: ${r}`);
    // 被除数 A
    const A = divisor *q + r ;
    // console.log(`AAAAAAAAAA: ${A}`);
    if (A >= 50 ) continue;

    // 問題文（あまりを問題文に出すかは好みで変えてOK）
    // 例： 84 ÷（□＋3）×2＋1 ＝ 7 あまり 5
    const exprHtmlFull = `${A} ÷ ${exprHtml} ＝ ${q} あまり ${r}`;
    

    // 答え（□）
    const answer = {
      x,          // □の値
      q,          // 商（必要なら）
      r,          // あまり（必要なら）
      isRemainder: true
    };

    return {
      exprHtml: exprHtmlFull,
      answer
    };
  }
}


function makeDivisorExpr(x) {
  while (true) {

    // まず □ を含む基本ブロックをランダムに作る
    let k = randInt(1, 5);     // 1〜5
    const m = randInt(1, 3);     // 掛ける係数
    const b = randInt(1, 5);     // 足し引きする値

    // □の位置バリエーション
    const pattern = randInt(1, 4);

    let exprHtml;
    let divisor;

    switch (pattern) {
      case 1:
        // (□ + k)
        exprHtml = `(□＋${k})`;
        divisor = x + k;
        // console.log(`x: ${x}`);
        // console.log(`k: ${k}`);
        // console.log(`x+k:` + divisor);
        break;

      case 2:
        // (k - □)
        k = k*10;
        exprHtml = `(${k}-□)`;
        divisor = k - x;
        // console.log(`x: ${x}`);
        // console.log(`k: ${k}`);
        // console.log(`k-x:` + divisor);
        break;

      case 3:
        // （□＋k）×m
        exprHtml = `（□＋${k}）×${m}`;
        divisor = (x + k) * m;
        // console.log(`x: ${x}`);
        // console.log(`k: ${k}`);
        // console.log(`m: ${m}`);
        // console.log(`(x+k)*m:` + divisor);
        break;

      case 4:
        // m×（□−k）
        exprHtml = `${m}×（□−${k}）`;
        divisor = m * (x - k);
        // console.log(`x: ${x}`);
        // console.log(`k: ${k}`);
        // console.log(`m: ${m}`);
        // console.log(`(x-k)*m:` + divisor);
        break;

    }

    // ★ 見た目ルール：÷や×の直後に1が来る形を禁止
    // 「1＋…」で始まるパターンは禁止（32 ÷ 1＋□−5 みたいになるので）
    if (/^1＋/.test(exprHtml)) continue;

    // 「1×…」で始まるパターンも禁止したければ
    if (/^1×/.test(exprHtml)) continue;
    if (exprHtml.includes("×1")) continue;

    // 除数の条件
    if (divisor <= 1) continue;
    if (divisor > 49) continue;

    return { divisor, exprHtml };
  }
}
  
// 小数を含む「あまりのあるわり算」問題を1問生成
// 例: "8.3 ÷ 0.7 ＝" に対して、商 11 / あまり 0.6 など
function makeDecimalDivisorExpr(x10) {
  while (true) {
    const type = randInt(1, 4); // 1〜4 のパターン
    let divisor10;
    let exprHtml;

    if (type === 1) {
      // (□ ＋ a)
      const a10 = randInt(1, 9); // 0.1〜0.9
      divisor10 = x10 + a10;
      if (divisor10 <= 0 || divisor10 > 80) continue;
      exprHtml = `(□ ＋ ${toDecStr10(a10)})`;

    } else if (type === 2) {
      // (□ − a)
      const a10 = randInt(1, Math.min(9, x10 - 1)); // 0 < a < x
      if (a10 <= 0) continue;
      divisor10 = x10 - a10;
      if (divisor10 <= 0 || divisor10 > 80) continue;
      exprHtml = `(□ − ${toDecStr10(a10)})`;

    } else if (type === 3) {
      // (□ × k)
      const k = randInt(2, 4); // 2〜4倍
      divisor10 = x10 * k;
      if (divisor10 <= 0 || divisor10 > 80) continue;
      exprHtml = `(□ × ${k})`;

    } else {
      // (□ ÷ k)  → x10 が k で割り切れるときだけ採用
      const k = randInt(2, 4);
      if (x10 % k !== 0) continue;
      divisor10 = x10 / k;
      if (divisor10 <= 0 || divisor10 > 80) continue;
      exprHtml = `(□ ÷ ${k})`;
    }

    return {
      divisor10, // 0.1単位の整数
      exprHtml   // 例 "(□ ＋ 0.3)"
    };
  }
}
  
// 0.1単位の整数を小数1位の文字列に変換
function toDecStr10(v10) {
  return (v10 / 10).toFixed(1);
}
// □ を含む小数の除数式を作る
// x: □ の実際の値（小数）
// function makeDecimalDivisorExprComplex(x) {

//   // values: [a, b, c, ...], ops: ["＋", "×", ...] を
//   // 「×・÷ 優先」で計算する関数
//   function calcSeq(values, ops) {
//     // 1パス目：×・÷
//     let tmpVals = [values[0]];
//     let tmpOps  = [];
//     for (let i = 0; i < ops.length; i++) {
//       const op = ops[i];
//       const right = values[i + 1];

//       if (op === "×" || op === "÷") {
//         let left = tmpVals.pop();
//         if (op === "×") {
//           left = round1(left * right);
//         } else { // ÷
//           if (right === 0) return { ok: false, value: 0 };
//           left = round1(left / right);
//         }
//         // ★ ここで負の数を排除
//         if (left < 0) return { ok: false, value: 0 };
//         tmpVals.push(left);
//       } else {
//         tmpVals.push(right);
//         tmpOps.push(op);
//       }
//     }

//     // 2パス目：＋・−
//     let result = tmpVals[0];
//     for (let i = 0; i < tmpOps.length; i++) {
//       const op = tmpOps[i];
//       const right = tmpVals[i + 1];
//       if (op === "＋") result = round1(result + right);
//       else            result = round1(result - right);
//     }
//     return { ok: true, value: result };
//   }

//   while (true) {
//     const t = randInt(1, 5);
//     let termCount = 0;
//     if (t <= 1) {
//       termCount = 1;
//     } else if (t <= 3) {
//       termCount = 2;
//     } else if (t <= 4) {
//       termCount = 3;
//     } else {
//       termCount = 4;
//     }

//     const ops = ["＋", "−", "×", "÷"];

//     // □ の位置
//     const xIndex = randInt(0, termCount - 1);

//     // 括弧の開始・終了インデックス
//     let s = randInt(0, termCount - 2);
//     let e = randInt(s + 1, termCount - 1);

//     // ① 括弧内の項数は最低2つ
//     if (e - s + 1 < 2) continue;

//     // ② 式全体を括弧にしない
//     if (s === 0 && e === termCount - 1) continue;

//     // --- 項リスト作成 ---
//     const terms = [];
//     for (let i = 0; i < termCount; i++) {
//       if (i === xIndex) {
//         terms.push({
//           isX: true,
//           value: x,
//           display: "□"
//         });
//       } else {
//         const v = randDecimal1(0.2, 3.0);
//         terms.push({
//           isX: false,
//           value: v,
//           display: v.toFixed(1)
//         });
//       }
//     }

//     // --- 演算子リスト ---
//     const opList = [];
//     for (let i = 0; i < termCount - 1; i++) {
//       opList.push(ops[randInt(0, ops.length - 1)]);
//     }

//     // ========= ここから計算（演算優先度あり） =========
//     const values = terms.map(t => t.value);

//     // 1) 括弧内 s〜e を計算
//     const subRes = calcSeq(
//       values.slice(s, e + 1),
//       opList.slice(s, e)
//     );
//     if (!subRes.ok || !isFinite(subRes.value)) continue;
//     const subVal = subRes.value;

//     // 2) 括弧を1項に潰した全体式を作る
//     const newValues = [];
//     for (let i = 0; i < values.length; i++) {
//       if (i === s) {
//         newValues.push(subVal);
//         i = e; // s〜e はスキップ
//       } else {
//         newValues.push(values[i]);
//       }
//     }

//     const newOps = [];
//     for (let i = 0; i < opList.length; i++) {
//       // s〜e-1 の演算子は括弧の中なので削除
//       if (i >= s && i <= e - 1) continue;
//       newOps.push(opList[i]);
//     }

//     // 3) 式全体を計算
//     const totalRes = calcSeq(newValues, newOps);
//     if (!totalRes.ok) continue;
//     const result = totalRes.value;

//     // 除数として不適な値は除外
//     if (!isFinite(result) || result <= 0 || result >= 50) continue;

//     const divisor = result;

//     // --- HTML 組み立て（括弧） ---
//     let exprHtml = "";
//     for (let i = 0; i < termCount; i++) {
//       if (i === s) exprHtml += "(";

//       exprHtml += terms[i].display;

//       if (i === e) exprHtml += ")";

//       if (i < termCount - 1) {
//         exprHtml += ` ${opList[i]} `;
//       }
//     }

//     return {
//       divisor,
//       exprHtml
//     };
//   }
// }

// □ を含む小数の除数式を作る
// x: □ の実際の値（小数）
// □ を含む小数の除数式を作る
// x: □ の実際の値（小数）
// □ を含む小数の除数式を作る（round1 なし版）
// x: □ の実際の値（小数・小数第1位まで）
function makeDecimalDivisorExprComplex(x) {

  // values: [a, b, c], ops: ["＋", "×"] を
  // 「×・÷ 優先」で計算する関数（四捨五入なし）
  function calcSeq(values, ops) {
    // ---- 1パス目：×・÷ を先に処理 ----
    let tmpVals = [values[0]];
    let tmpOps  = [];

    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const right = values[i + 1];

      if (op === "×" || op === "÷") {
        let left = tmpVals.pop();

        if (op === "×") {
          left = left * right;
        } else { // ÷
          if (right === 0) return { ok: false, value: 0 };
          left = left / right;
        }

        // 負の数は除外（問題にしたくないので）
        if (left < 0) return { ok: false, value: 0 };

        tmpVals.push(left);
      } else {
        tmpVals.push(right);
        tmpOps.push(op);
      }
    }

    // ---- 2パス目：＋・− ----
    let result = tmpVals[0];
    for (let i = 0; i < tmpOps.length; i++) {
      const op = tmpOps[i];
      const right = tmpVals[i + 1];
      if (op === "＋") {
        result = result + right;
      } else { // "−"
        result = result - right;
      }
    }
    return { ok: true, value: result };
  }

  while (true) {
    // ★ 項数は常に 3 つ
    const termCount = 3;

    const ops = ["＋", "−", "×", "÷"];

    // □ の位置（0〜2のどこか）
    const xIndex = randInt(0, termCount - 1);

    // 括弧の開始・終了インデックス
    let s = randInt(0, termCount - 2);       // 0 or 1
    let e = randInt(s + 1, termCount - 1);   // s+1 〜 2

    // ① 括弧内の項数は最低2つ（termCount=3 なら必ず2 or 3になる）
    if (e - s + 1 < 2) continue;

    // ② 式全体を括弧にしない => (0,2) はNG
    if (s === 0 && e === termCount - 1) continue;

    // --- 項リスト作成 ---
    const terms = [];
    for (let i = 0; i < termCount; i++) {
      if (i === xIndex) {
        terms.push({
          isX: true,
          value: x,      // 実際の値
          display: "□"  // 表示
        });
      } else {
        const v = randCleanDecimal(); // 「きれい小数」だけ
        terms.push({
          isX: false,
          value: v,
          display: v.toFixed(1)
        });
      }
    }

    // --- 演算子リスト（2つ） ---
    const opList = [];
    for (let i = 0; i < termCount - 1; i++) {
      opList.push(ops[randInt(0, ops.length - 1)]);
    }

    // ★ 「□ ÷ 〇.〇」になっていたら除外する
    let badPattern = false;
    for (let i = 0; i < opList.length; i++) {
      if (opList[i] === "÷") {
        const leftTerm = terms[i];  // opList[i] は terms[i] と terms[i+1] の間
        if (leftTerm.isX) {
          // つまり「□ ÷ 〇.〇」の形
          badPattern = true;
          break;
        }
      }
    }
    if (badPattern) continue;

    // ========= ここから計算（演算優先度あり） =========

    // まず今の x で values を作る
    const values = terms.map(t => t.value);

    // 1) 括弧内 s〜e を計算
    const subRes = calcSeq(
      values.slice(s, e + 1),
      opList.slice(s, e)
    );
    if (!subRes.ok || !isFinite(subRes.value)) continue;
    const subVal = subRes.value;

    // 2) 括弧を1項に潰した全体式を作る
    const newValues = [];
    for (let i = 0; i < values.length; i++) {
      if (i === s) {
        newValues.push(subVal);
        i = e; // s〜e はスキップ
      } else {
        newValues.push(values[i]);
      }
    }

    const newOps = [];
    for (let i = 0; i < opList.length; i++) {
      // s〜e-1 の演算子は括弧の中なので削除
      if (i >= s && i <= e - 1) continue;
      newOps.push(opList[i]);
    }

    // 3) 式全体を計算
    const totalRes = calcSeq(newValues, newOps);
    if (!totalRes.ok || !isFinite(totalRes.value)) continue;
    const result = totalRes.value;

    // 除数として不適な値は除外
    if (!isFinite(result) || result <= 0 || result >= 50) continue;

    const divisor = result;

    // --- HTML 組み立て（括弧） ---
    let exprHtml = "";
    for (let i = 0; i < termCount; i++) {
      if (i === s) exprHtml += "(";

      exprHtml += terms[i].display;

      if (i === e) exprHtml += ")";

      if (i < termCount - 1) {
        exprHtml += ` ${opList[i]} `;
      }
    }

    return {
      divisor,
      exprHtml
    };
  }
}




// 小数第1位に丸める
function round1(x) {
  return Math.round(x * 10) / 10;
}

// ランダムな小数（0.1きざみ）を作る例：min〜max
function randDecimal1(min, max) {
  const n = randInt(min * 10, max * 10); // 例: 0.2〜5.0 → 2〜50
  return n / 10;
}

function randCleanDecimal() {
  const list = [0.2, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.4, 3, 4, 5, 6, 7, 8];
  return list[randInt(0, list.length - 1)];
}


// num が「小数第1位まで」かどうかを判定（丸め・切り捨て一切なし）
function hasAtMostOneDecimal(num) {
  const s = String(num);
  const m = s.match(/^(-?\d+)(?:\.(\d+))?$/);
  if (!m) return false;

  let frac = m[2] || "";        // 小数部分
  frac = frac.replace(/0+$/, ""); // 末尾の0は誤差の可能性もあるので削る

  return frac.length <= 1;
}

// 表示用に「小数第1位まで」の文字列を作る（値は変えない）
function formatAtMostOneDecimal(num) {
  const s = String(num);
  const m = s.match(/^(-?\d+)(?:\.(\d+))?$/);
  if (!m) return s;

  const intPart = m[1];
  let frac = m[2] || "";
  frac = frac.replace(/0+$/, ""); // 末尾の0は消す（1.0 → "1"）

  if (frac.length === 0) return intPart;
  return intPart + "." + frac;
}




// 小数を含むあまりのあるわり算：□を求める問題
function makeSolveDecimalRemainderHard() {
  while (true) {
    const xInt = randInt(5, 95);   // 5〜95
    const x = xInt / 10;           // 0.5〜9.5

    // □ を含む除数の式を生成
    const { divisor, exprHtml: divisorExpr } = makeDecimalDivisorExprComplex(x);
    // ÷ の外側に演算がある式は除外
    if (/＋|−/.test(divisorExpr.replace(/[^(]*\(/g, ""))) continue;
    if (!isFinite(divisor) || divisor <= 0.5 || divisor >= 50) continue;

    // ★ divisor は小数第1位までの値しか許可しない（丸めなし）  
    const dTimes10 = divisor * 10;
    const dRounded = Math.round(dTimes10 * 1e8) / 1e8; 
    if (!Number.isInteger(dRounded)) continue;

    // 正しい D（整数）を取得
    const D = dRounded;
    if (D <= 0) continue;

    const q = randInt(2, 9);

    let rInt;
    while (true) {
      rInt = randInt(1, D - 1);
      if (rInt % 10 !== 0) break;  // 10の倍数なら取り直し
    }
    const r = rInt / 10;

    const N10 = D * q + rInt;
    const N = N10 / 10;
    console.log(N);

    // 範囲チェック（ここはそのまま）
    if (N <= 1 || N >= 100) continue;

    // ★ N が「小数第1位まで」かをチェック
    if (!hasAtMostOneDecimal(N)) continue;

    // ★ 表示用の N（文字列）を作成
    const NDisplay = formatAtMostOneDecimal(N);


    // ------------------------------
    // ここがポイント！
    // × や ÷ が含まれていたら { } で囲む
    // ------------------------------
    const needsBraces = /[×÷]/.test(divisorExpr);
    const divisorDisplay = needsBraces
      ? `｛${divisorExpr}｝`
      : divisorExpr;

      // 括弧が開きっぱなし、または不整合なら除外
    const openCount = (divisorExpr.match(/\(/g) || []).length;
    const closeCount = (divisorExpr.match(/\)/g) || []).length;
    if (openCount !== closeCount) continue;

    // 「(□ ＝」のように閉じる前にイコールが来てるものを除外
    if (/\(.*＝/.test(divisorExpr)) continue;

    // 表示用
    const exprHtml =
      `${NDisplay} ÷ ${divisorDisplay} ＝ ${q} あまり ${r.toFixed(1)}`;

    return {
      exprHtml,
      answer: {
        isRemainder: true,
        x: x,
        dividend: N,
        divisor: divisor,
        quotient: q,
        remainder: r
      },
      answerFormat: "decimal"
    };
  }
}

function formatDecimal(n) {
  // 浮動小数の誤差を消す（小数第3位くらいでカット）
  n = Math.round(n * 1000) / 1000;

  let s = String(n);

  if (!s.includes(".")) return s;

  // 末尾の0を削除
  s = s.replace(/0+$/,"");

  // 小数点で終わったら小数点も削除
  s = s.replace(/\.$/, "");

  return s;
}




// 小数のあまりのあるわり算：□を求めるシンプル問題
// 形式：N(2桁小数) ÷ □ ＝ q(1桁小数) あまり r(2桁小数)
function makeSolveDecimalRemainder() {
  while (true) {
    // □ の値：0.2〜9.9 の 0.1刻み
    const x10 = randInt(2, 99);   // 2〜99
    const x = x10 / 10;           // 0.2〜9.9

    // 商 q：0.5〜9.5 の 0.1刻み（適宜調整してOK）
    const q10 = randInt(5, 95);   // 5〜95
    const q = q10 / 10;

    // あまり r：0.05刻みで、かつ r < x
    // r = k * 0.05 として生成
    const maxRStep = Math.floor(x * 20) - 1; // x より小さくするため -1
    if (maxRStep <= 0) continue;             // そもそも作れない場合はやり直し

    const rStep = randInt(1, maxRStep);      // 1〜maxRStep
    const r = rStep * 0.05;                  // 0.05, 0.10, 0.15, ...

    // 被除数 N
    const N = x * q + r;                     // 四捨五入なしでそのまま

    // 範囲を制限（見た目が極端にならないように）
    if (N <= 1 || N >= 100) continue;

    // 表示用の文字列
    const exprHtml =
      `${formatDecimal(N)} ÷ □ ＝ ${formatDecimal(q)} あまり ${formatDecimal(r)}`;

    return {
      exprHtml,
      answer: {
        isRemainder: true,
        x: x,            // ★ここが答え（小数第1位まで）
        dividend: N,
        divisor: x,      // 除数はそのまま □
        quotient: q,
        remainder: r
      },
      answerFormat: "decimal"
    };
  }
}

/**
 * 整数のあまりのある割り算問題を作る
 * パターン:
 *  (1) A ÷ □ ＝ q あまり r
 *  (2) A ÷ (□＋B) ＝ q あまり r
 *  (3) A ÷ (□−B) ＝ q あまり r
 *
 * 返り値:
 *  {
 *    exprHtml: "10 ÷ (□＋1) ＝ 3 あまり 1",
 *    answer:   3   // □ の値
 *  }
 */
function makeSolveRemainderInt2() {
  while (true) {
    // 項数: 2 or 3
    const termCount = randInt(2, 3);

    let A;        // 被除数
    let q;        // 商
    let r;        // あまり
    let x;        // □ の値（答え）
    let exprHtml; // 問題文

    // 数字の大きさ制御用（必要に応じて調整）
    const MAX_A = 80;

    if (termCount === 2) {
      // --- パターン1: A ÷ □ ＝ q あまり r ---

      // □ の値
      x = randInt(3, 15);      // 3〜15くらいにしておく
      q = randInt(2, 9);       // 商
      r = randInt(1, x - 1);   // 1 <= r < x

      const divisor = x;
      A = divisor * q + r;

      if (A > MAX_A) continue; // 大きすぎる問題は作り直し

      exprHtml = `${A} ÷ □ ＝ ${q} あまり ${r}`;

    } else {
      // --- パターン2: A ÷ (□±B) ＝ q あまり r ---

      const usePlus = randInt(0, 1) === 0; // true: ＋, false: −
      const B = randInt(1, 5);            // (□±B) の B

      let divisor;

      if (usePlus) {
        // (□＋B) の場合
        x = randInt(2, 15);       // □
        divisor = x + B;          // 実際の割る数
        if (divisor <= 1) continue;

        q = randInt(2, 9);
        r = randInt(1, divisor - 1);

        A = divisor * q + r;
        if (A > MAX_A) continue;

        exprHtml = `${A} ÷ (□＋${B}) ＝ ${q} あまり ${r}`;

      } else {
        // (□−B) の場合
        // divisor = x − B > 1 になるように調整
        const minX = B + 2;       // x - B >= 2
        if (minX > 15) continue;  // 範囲が成立しない場合は作り直し

        x = randInt(minX, 15);
        divisor = x - B;
        if (divisor <= 1) continue;

        q = randInt(2, 9);
        r = randInt(1, divisor - 1);

        A = divisor * q + r;
        if (A > MAX_A) continue;

        exprHtml = `${A} ÷ (□−${B}) ＝ ${q} あまり ${r}`;
      }
    }

    const ans = {
      x,          // □の値
      q,          // 商（必要なら）
      r,          // あまり（必要なら）
      isRemainder: true
    };

    // 条件を満たしたら問題を返す
    return {
      exprHtml,
      answer: ans, // □ の値
    };
  }
}



/**
 * 小数のあまりのある割り算問題を作る
 *
 * パターン:
 *  (1) A ÷ □ ＝ q あまり r
 *  (2) A ÷ (□＋B) ＝ q あまり r
 *  (3) A ÷ (□−B) ＝ q あまり r
 *
 * ただし:
 *  - □ は小数第1位まで (例: 7.6)
 *  - A, r は小数第2位までを許容 (例: 10.23, 0.35)
 *
 * 返り値:
 *  {
 *    exprHtml: "10.23 ÷ □ ＝ 1.3 あまり 0.35",
 *    answer:   7.6   // □ の値（小数第1位まで）
 *  }
 */

/** 0.01単位の整数 n から "10.23" のような表示文字列に整形 */
function formatDecFromInt100(n) {
  const negative = n < 0;
  if (negative) n = -n;

  const intPart = Math.floor(n / 100);
  const fracPart = n % 100;

  if (fracPart === 0) {
    return (negative ? "-" : "") + String(intPart);
  }

  // 常に2桁で作ってから末尾の0を削る
  let fracStr = (fracPart < 10 ? "0" : "") + String(fracPart);
  fracStr = fracStr.replace(/0+$/, ""); // 末尾の0を削除（0.30 -> 0.3）

  return (negative ? "-" : "") + intPart + "." + fracStr;
}

// 0.01単位整数 → 小数文字列
function formatDecFromInt100(n) {
  const negative = n < 0;
  if (negative) n = -n;

  const intPart = Math.floor(n / 100);
  let fracPart = n % 100;

  if (fracPart === 0) {
    return (negative ? "-" : "") + intPart;
  }

  let fracStr = (fracPart < 10 ? "0" : "") + fracPart;
  // 末尾の 0 を削る（0.30 → 0.3）
  fracStr = fracStr.replace(/0+$/, "");

  return (negative ? "-" : "") + intPart + "." + fracStr;
}

/**
 * 小数のあまりのある割り算問題を作る
 *
 * パターン:
 *  (1) A ÷ □ ＝ q        あまり r      （q は整数 or 小数第1位）
 *  (2) A ÷ (□＋B) ＝ q あまり r
 *  (3) A ÷ (□−B) ＝ q あまり r
 *
 * 返り値:
 *  {
 *    exprHtml: "10.23 ÷ (□＋1) ＝ 1.3 あまり 0.35",
 *    answer:   7.6   // □ の値（小数第1位まで）
 *  }
 */
function makeSolveRemainderDecimal() {
  while (true) {
    const termCount = randInt(2, 3);  // 2項 or 3項
    const qType     = randInt(1, 2);  // 1: 商整数, 2: 商小数1位
    const MAX_A100  = 8000;           // A の上限（80.00）

    let exprHtml;
    let x10;         // □ を 0.1単位にした整数（7.6 → 76）
    let divisor100;  // 割る数を 0.01単位整数
    let A100;        // 被除数 A を 0.01単位整数
    let r100;        // あまり r を 0.01単位整数
    let q;           // 表示用の商（number）
    let q10;         // 商を 0.1単位にした整数（1.3 → 13）

    // -----------------------------
    // 2項パターン: A ÷ □ ＝ q あまり r
    // -----------------------------
    if (termCount === 2) {
      // □ は 1.0〜12.0
      x10 = randInt(11, 120);
      divisor100 = x10 * 10;  // (x10/10)*100 = x10*10 → 10の倍数

      if (qType === 1) {
        // --- 商が整数パターン ---
        q = randInt(1, 9);
        r100 = randInt(1, divisor100 - 1); // 0 < r < divisor

        A100 = divisor100 * q + r100;

      } else {
        // --- 商が小数第1位パターン ---
        // q10 = 11〜95 → q = 1.1〜9.5（整数は外す場合）
        q10 = randInt(11, 95);
        if (q10 % 10 === 0) continue; // 1.0, 2.0 ... を避けたいなら

        // divisor100 = 10 * D, r100 = 10 * R とすると
        // A100 = (divisor100 * q10 + 10 * r100) / 10 が整数になる
        const D  = divisor100 / 10;          // D は整数
        const R  = randInt(1, D - 1);        // 0 < R < D
        r100     = 10 * R;                   // 0.01単位 → 10の倍数
        A100     = (divisor100 * q10 + 10 * r100) / 10;

        if (!Number.isInteger(A100)) continue;

        q = q10 / 10;                        // 表示用（小数）
      }

      if (A100 % 10 !== 0) continue;
      if (A100 > MAX_A100) continue;

      const AStr = formatDecFromInt100(A100);
      const rStr = formatDecFromInt100(r100);

      // 商が整数パターンのときはまだ q が未設定なのでセット
      if (qType === 1) q = q; // そのまま（上で整数で代入済み）

      exprHtml = `${AStr} ÷ □ ＝ ${q} あまり ${rStr}`;
    }

    // -----------------------------
    // 3項パターン: A ÷ (□±B) ＝ q あまり r
    // -----------------------------
    else {
      const usePlus = randInt(0, 1) === 0; // true: ＋, false: −
      const B       = randInt(1, 5);       // (□±B) の B

      if (usePlus) {
        // divisor = (□＋B)
        x10 = randInt(11, 120);               // □ = 1.0〜12.0
        divisor100 = x10 * 10 + B * 100;      // (x/10 + B)*100
      } else {
        // divisor = (□−B), divisor > 1 になるように
        const minX10 = (B + 2) * 10;          // x/10 >= B+2
        if (minX10 > 120) continue;
        x10 = randInt(minX10, 120);
        divisor100 = x10 * 10 - B * 100;      // (x/10 - B)*100
      }

      if (divisor100 <= 100) continue;       // 1.00より大きく

      if (qType === 1) {
        // --- 商が整数パターン ---
        q = randInt(1, 9);
        r100 = randInt(1, divisor100 - 1);
        A100 = divisor100 * q + r100;

      } else {
        // --- 商が小数第1位パターン ---
        q10 = randInt(11, 95);
        if (q10 % 10 === 0) continue;        // 1.0, 2.0...を避けるなら

        const D = divisor100 / 10;           // ここでも divisor100 は 10の倍数
        const R = randInt(1, D - 1);
        r100    = 10 * R;
        A100    = (divisor100 * q10 + 10 * r100) / 10;
        if (!Number.isInteger(A100)) continue;

        q = q10 / 10;
      }
      // ★ A を「小数第1位まで」に制限
      if (A100 % 10 !== 0) continue;
      if (A100 > MAX_A100) continue;

      const AStr = formatDecFromInt100(A100);
      const rStr = formatDecFromInt100(r100);

      if (qType === 1) q = q; // 上でセット済みの整数商

      if (usePlus) {
        exprHtml = `${AStr} ÷ (□＋${B}) ＝ ${q} あまり ${rStr}`;
      } else {
        exprHtml = `${AStr} ÷ (□−${B}) ＝ ${q} あまり ${rStr}`;
      }
    }

    // □ の値（小数第1位まで）
    const ans = x10 / 10;

    return {
      exprHtml,
      answer: {
        isRemainder: true,
        x: ans,
      },
      answerFormat: "decimal"
    };
  }
}


/* ===== まとめドリル用：1問生成 ===== */
function makeSolveProblem() {
  const t = randInt(1, 8);

  if (t <= 2) return makeSolveBasic();          // 基本（整数）
  if (t <= 4) return makeSolveDecimalBasic();   // 中級（小数）
  if (t <= 6) return makeSolveFractionBasic();   // 中級（分数）
  if (t <= 7) return makeSolveRemainderInt2();  // あまり（整数）
  if (t === 8) return makeSolveRemainderDecimal();  // あまり（小数）
  return makeSolveFractionRemainder();           // あまり（分数）
}


function remainderAnswerToHtml(ans) {
  return `
    <span class="frac-answer">
      　こたえ：${ans.x}
    </span>
  `;
}
function remainderDecimalAnswerToHtml(ans, digits = 2) {
  // const value = ans.n / ans.d;
  // const answer = String(parseFloat(value.toFixed(digits)));
  return `
    <span class="frac-answer">
      　こたえ：${ans.x}
    </span>
  `;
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
  if (answerSection) answerSection.style.display = "none";

  let problemPageDiv = null;
  let problemUl = null;
  let answerPageDiv = null;
  let answerUl = null;

  for (let i = 0; i < n; i++) {
    const num = i + 1;

    // ---- 新しいページ開始 ----
    if (i % PAGE_SIZE === 0) {
      // 問題ページ
      problemPageDiv = document.createElement("div");
      problemPageDiv.className = "print-page problem-page";

      if (i >= PAGE_SIZE) {
        const headerP = document.createElement("div");
        headerP.className = "page-header-li";
        headerP.textContent = "ーー 7章 ーー";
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

      // 答えページ
      answerPageDiv = document.createElement("div");
      answerPageDiv.className = "print-page answer-page";

      const headerA = document.createElement("div");
      headerA.className = "page-header-li answer-header";
      headerA.textContent = "ーー 7章(こたえ) ーー";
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
    const { exprHtml, answer, answerFormat } = makeSolveProblem();

    // 問題
    const liQ = document.createElement("li");
    liQ.innerHTML = `<span class="qnum">(${num})</span> ${exprHtml}`;

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1)
      liQ.classList.add("no-min-height");

    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1))
      liQ.classList.add("first-on-page");

    problemUl.appendChild(liQ);

    // ---- 答え（★元ロジックをそのまま使用） ----
    const liA = document.createElement("li");

    if (answer.isRemainder && answerFormat === "decimal") {
      liA.innerHTML =
        `<span class="qnum">(${num})</span> ${exprHtml}` +
        `<span class="answer-red"><br>${remainderDecimalAnswerToHtml(answer)}</span>`;
    } else if (answer.isRemainder) {
      liA.innerHTML =
        `<span class="qnum">(${num})</span> ${exprHtml}` +
        `<span class="answer-red"><br>${remainderAnswerToHtml(answer)}</span>`;
    } else if (answerFormat === "decimal") {
      liA.innerHTML =
        `<span class="qnum">(${num})</span> ${exprHtml}` +
        `<span class="answer-red"><br>　こたえ ${fracToDecimalString(answer, 2)}</span>`;
    } else {
      liA.innerHTML =
        `<span class="qnum">(${num})</span> ${exprHtml}` +
        `<span class="answer-red"><br>　こたえ ${improperFracToHtml(answer)}</span>`;
    }

    if (i % PAGE_SIZE === PAGE_SIZE - 2 || i % PAGE_SIZE === PAGE_SIZE - 1)
      liA.classList.add("no-min-height");

    if (i >= PAGE_SIZE && (i % PAGE_SIZE === 0 || i % PAGE_SIZE === 1))
      liA.classList.add("first-on-page");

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
