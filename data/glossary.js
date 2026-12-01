// id は問題データの topic と共通。表示名を変えても学習記録を引き継げます。
export const GLOSSARY = [
  {
    id: 'const-let',
    name: 'const・let',
    level: 1,
    description: '値に名前を付ける宣言です。同じ名前へ新しい値を代入する必要があれば let、代入し直さない場合は const を使います。const で宣言した配列やオブジェクトも、中身は変更できます。',
    code: `const limit = 10;
let score = 0;
score = 3;
console.log(score, limit);`,
    exampleNote: '3 と 10 を表示します。score は let なので、0 から 3 に更新できます。',
  },
  {
    id: 'variables',
    name: '変数とデータ型',
    level: 1,
    description: '変数は値につけた名前です。数値・文字列・真偽値など、値には型があります。たとえば 10 は数値、"10" は文字列です。typeof を使うと、数値や文字列の型を文字列として確認できます。',
    code: `const count = 10;
const label = "10";
const ready = true;
console.log(typeof count, typeof label, typeof ready);`,
    exampleNote: 'number、string、boolean の順に表示します。画面から受け取った値を計算するときは、文字列か数値かに注目します。',
  },
  {
    id: 'arrays',
    name: '配列',
    level: 1,
    description: '複数の値を並び順つきでまとめる方法です。位置は 0 から数えるので、先頭は [0]、次は [1] です。',
    code: `const days = ["月", "火", "水"];
console.log(days[0]);
console.log(days[3]);`,
    exampleNote: '月、undefined の順に表示します。この配列に位置 3 の値はありません。',
  },
  {
    id: 'objects',
    name: 'オブジェクト',
    level: 1,
    description: '名前の付いた値をひとまとまりにします。たとえば、学習記録一件に点数と日付を持たせられます。値は .プロパティ名 や ["プロパティ名"] で取り出します。',
    code: `const result = { score: 8, date: "2026-11-30" };
console.log(result.score);
console.log(result["date"]);`,
    exampleNote: '8 と 2026-11-30 を表示します。score と date は、オブジェクトのプロパティ名です。',
  },
  {
    id: 'if-else',
    name: 'if・else',
    level: 1,
    description: '条件に応じて実行する処理を切り替えます。if の条件が真なら最初のブロックを実行し、偽なら else のブロックを実行します。else は必要に応じて書きます。',
    code: `const score = 7;
if (score >= 8) {
  console.log("次の範囲へ");
} else {
  console.log("復習しよう");
}`,
    exampleNote: '7 は 8 以上という条件を満たさないので、復習しよう と表示します。',
  },
  {
    id: 'comparisons',
    name: '比較演算子',
    level: 1,
    description: '値の関係を調べる記号です。=== は型を変換せずに等しいかを調べます。!== はその反対です。>= や < は大小関係を調べ、結果を true または false で返します。',
    code: `console.log(5 >= 5);
console.log(5 > 5);
console.log(5 === "5");`,
    exampleNote: 'true、false、false の順に表示します。最後の比較では数値と文字列を比べています。',
  },
  {
    id: 'logic',
    name: '論理演算子',
    level: 1,
    description: '条件を組み合わせたり反転したりします。真偽値を使うとき、&& は両方が真、|| は少なくとも一方が真、! は真偽を反転します。',
    code: `const saved = true;
const offline = false;
console.log(saved && offline);
console.log(saved || offline);
console.log(!saved);`,
    exampleNote: 'false、true、false の順に表示します。',
  },
  {
    id: 'console-log',
    name: 'console.log()',
    level: 1,
    description: 'ブラウザの開発者ツールにあるコンソールに、値やメッセージを表示します。処理の途中で値がどうなっているかを確認するときに使えます。',
    code: `const correct = 6;
const total = 10;
console.log("正解数:", correct, "全問題数:", total);`,
    exampleNote: 'コンソールで正解数 6 と全問題数 10 を確認できます。',
  },
  {
    id: 'return',
    name: 'return',
    level: 1,
    description: '関数の処理を終え、呼び出した場所に値を返します。return に到達したら、その後に続く同じ関数内の処理は実行されません。',
    code: `function passMessage(score) {
  if (score >= 8) {
    return "クリア";
  }
  return "復習";
}
const message = passMessage(9);
console.log(message);`,
    exampleNote: 'passMessage(9) が返した クリア を変数に入れ、コンソールに表示します。',
  },
  {
    id: 'filter',
    name: 'filter()',
    level: 2,
    description: '条件を満たした要素だけを集め、新しい配列を作ります。順序は元の配列と同じで、条件に合う要素がなければ空の配列を返します。',
    code: `const scores = [4, 8, 7, 10];
const high = scores.filter(score => score >= 8);
console.log(high);`,
    exampleNote: '[8, 10] を表示します。scores には最初の 4 要素が残ります。',
  },
  {
    id: 'reduce',
    name: 'reduce()',
    level: 2,
    description: '配列の要素を先頭から順に使って、一つの結果を作ります。合計を求める場合は、途中の合計に現在の値を足します。初期値 0 を渡すと、空の配列の合計も 0 になります。',
    code: `const minutes = [10, 20, 15];
const total = minutes.reduce((sum, time) => sum + time, 0);
console.log(total);`,
    exampleNote: '45 を表示します。sum は 0 から始まり、10、30、45 と変わります。',
  },
  {
    id: 'map',
    name: 'map()',
    level: 2,
    description: '配列の各要素を同じルールで変換し、変換後の値を新しい配列にまとめます。元の配列の位置と結果の配列の位置が対応します。',
    code: `const scores = [4, 8, 10];
const labels = scores.map(score => score + "点");
console.log(labels);`,
    exampleNote: '["4点", "8点", "10点"] を表示します。scores の各要素は数値のままです。',
  },
  {
    id: 'find',
    name: 'find()',
    level: 2,
    description: '条件を満たす最初の要素を返します。該当する要素が一つもなければ undefined を返します。',
    code: `const scores = [4, 8, 10];
const firstHigh = scores.find(score => score >= 8);
console.log(firstHigh);`,
    exampleNote: '最初に条件を満たす 8 を表示します。',
  },
  {
    id: 'foreach',
    name: 'forEach()',
    level: 2,
    description: '配列の各要素について、渡した関数を順に実行します。一件ずつ表示したり、処理を行ったりするときに使えます。forEach() 自体の戻り値は undefined です。',
    code: `const names = ["配列", "関数"];
names.forEach(name => console.log(name));`,
    exampleNote: '配列、関数 の順に一行ずつ表示します。',
  },
  {
    id: 'includes',
    name: 'includes()',
    level: 2,
    description: '配列に指定した値があるか、文字列に指定した部分文字列があるかを true または false で返します。文字列を調べるときは大文字と小文字を区別します。',
    code: `const topics = ["配列", "関数"];
console.log(topics.includes("関数"));
console.log("JavaScript".includes("script"));`,
    exampleNote: 'true、false の順に表示します。JavaScript の S は大文字です。',
  },
  {
    id: 'json-stringify',
    name: 'JSON.stringify()',
    level: 2,
    description: '配列やオブジェクトなどを JSON 形式の文字列にします。たとえば localStorage に対応するオブジェクトを保存するとき、その前に文字列へ変換します。',
    code: `const record = { score: 8 };
const text = JSON.stringify(record);
console.log(text);
console.log(typeof text);`,
    exampleNote: '{"score":8} という文字列と、その型 string を表示します。',
  },
  {
    id: 'json-parse',
    name: 'JSON.parse()',
    level: 2,
    description: 'JSON 形式の文字列を、JavaScript で扱える値へ戻します。文字列の形式が不正な場合は SyntaxError が発生するので、読み込み処理で扱えるようにします。',
    code: `const text = '{"score":8}';
const record = JSON.parse(text);
console.log(record.score);`,
    exampleNote: '文字列からオブジェクトに戻し、score の値 8 を表示します。',
  },
  {
    id: 'functions',
    name: '関数',
    level: 2,
    description: 'まとまった処理を再利用できる形にしたものです。定義に並ぶ値の受け取り口を引数の名前として書き、呼び出し時に括弧の中へ渡す値を書きます。',
    code: `function toPercent(score, total) {
  return (score / total) * 100;
}
console.log(toPercent(8, 10));`,
    exampleNote: '8 と 10 を渡して呼び出し、戻り値 80 を表示します。',
  },
  {
    id: 'arrow-functions',
    name: 'アロー関数',
    level: 2,
    description: '=> を使って関数を書く方法です。右辺が式だけなら、その結果が戻り値になります。右辺を { } で囲んで処理を書く場合、値を返すには return を書きます。',
    code: `const double = value => value * 2;
const plusThree = value => {
  return value + 3;
};
console.log(double(5), plusThree(5));`,
    exampleNote: '10 と 8 を表示します。double は式を、plusThree はブロックと return を使っています。',
  },
  {
    id: 'length',
    name: 'length',
    level: 2,
    description: '配列の長さや文字列の長さを調べるプロパティです。配列の位置は 0 から始まるので、要素が並んでいる配列の最後の位置は length - 1 です。',
    code: `const topics = ["配列", "関数", "DOM"];
console.log(topics.length);
console.log(topics[topics.length - 1]);`,
    exampleNote: '3 と DOM を表示します。通常の配列に要素がいくつ並んでいるかを確認できます。',
  },
  {
    id: 'push',
    name: 'push()',
    level: 2,
    description: '配列の末尾に値を追加します。元の配列が変化し、戻り値は追加後の配列の長さです。',
    code: `const topics = ["配列"];
const lengthAfter = topics.push("関数");
console.log(topics, lengthAfter);`,
    exampleNote: '["配列", "関数"] と 2 を表示します。',
  },
  {
    id: 'splice',
    name: 'splice()',
    level: 2,
    description: '指定した位置から要素を削除・追加する配列のメソッドです。最初の引数が開始位置、次が削除数、その後が追加する値です。元の配列が変化し、削除した要素が配列として返ります。',
    code: `const topics = ["配列", "関数", "DOM"];
const removed = topics.splice(1, 1, "条件分岐");
console.log(topics);
console.log(removed);`,
    exampleNote: '位置 1 の 関数 を 条件分岐 に置き換えます。removed は ["関数"] です。',
  },
  {
    id: 'local-storage',
    name: 'localStorage',
    level: 3,
    description: 'ブラウザに文字列のデータを保存します。同じサイトを同じブラウザで開いたときに読み直せます。利用者がブラウザのサイトデータを削除すると、保存内容も消えます。',
    code: `localStorage.setItem("codenote-example", "8");
const value = localStorage.getItem("codenote-example");
console.log(value, typeof value);`,
    exampleNote: '8 という文字列と、その型 string を表示します。保存されていないキーを読み込むと null が返ります。',
  },
  {
    id: 'dom',
    name: 'DOM操作',
    level: 3,
    description: 'ブラウザ内で HTML の要素を取り出し、内容や状態を変えます。textContent は、文字列をそのまま画面上のテキストとして表示するのに使えます。',
    code: `const badge = document.createElement("span");
badge.textContent = "学習済み";
document.body.append(badge);`,
    exampleNote: 'span 要素を作って 学習済み と設定し、ページ末尾に追加します。',
  },
  {
    id: 'get-element-by-id',
    name: 'document.getElementById()',
    level: 3,
    description: 'HTML の id 属性の値を指定して要素を探します。id が status なら "status" を渡します。対象が存在しないときは null が返ります。',
    code: `// HTML: <p id="status"></p>
const status = document.getElementById("status");
if (status) {
  status.textContent = "準備完了";
}`,
    exampleNote: 'id が status の要素があれば、その内容を 準備完了 にします。',
  },
  {
    id: 'query-selector',
    name: 'querySelector()',
    level: 3,
    description: 'CSS セレクターに一致する最初の要素を取り出します。"#status" は id、".answer" はクラスを指定する例です。対象が見つからなければ null が返ります。',
    code: `// HTML: <button class="answer">選ぶ</button>
const choice = document.querySelector(".answer");
console.log(choice?.textContent);`,
    exampleNote: 'この HTML があると 選ぶ を表示します。?. を使うと、要素が見つからない場合は undefined になります。',
  },
  {
    id: 'event-listener',
    name: 'addEventListener()',
    level: 3,
    description: 'クリックなどの出来事が発生したときに、どの処理を行うか登録します。メソッドの第2引数に関数を渡し、実行はイベント発生時にブラウザが行います。',
    code: `// HTML: <button id="start">開始</button>
const start = document.getElementById("start");
start?.addEventListener("click", () => {
  console.log("開始しました");
});`,
    exampleNote: '開始ボタンを押すたびに、コンソールに 開始しました と表示します。',
  },
  {
    id: 'buttons',
    name: 'ボタン操作',
    level: 3,
    description: 'HTML の button 要素にイベントを登録して、利用者の操作に反応します。送信処理を行わないフォーム内のボタンには type="button" を指定します。disabled が true の間は押せなくなります。',
    code: `// HTML: <button id="grade" type="button">判定</button>
const grade = document.getElementById("grade");
grade?.addEventListener("click", () => {
  grade.disabled = true;
  grade.textContent = "判定済み";
});`,
    exampleNote: '押したボタンの表示が 判定済み に変わり、続けて押せなくなります。',
  },
  {
    id: 'save-load',
    name: 'データの保存・読み込み',
    level: 3,
    description: '配列やオブジェクトを localStorage に保存するときは JSON.stringify() で文字列にし、読み込んだ文字列を JSON.parse() で元の形へ戻します。保存データがない場合や壊れている場合も考えます。',
    code: `const storageKey = "codenote-example-records";
const records = [{ score: 8 }];
localStorage.setItem(storageKey, JSON.stringify(records));

const saved = localStorage.getItem(storageKey);
const loaded = saved === null ? [] : JSON.parse(saved);
console.log(loaded);`,
    exampleNote: '[{ score: 8 }] を表示します。読み込み部分は、キーが存在しない場合に空の配列を使います。',
  },
  {
    id: 'try-catch',
    name: 'try・catch',
    level: 3,
    description: 'try の中に、失敗する可能性がある処理を書きます。その処理で例外が発生すると、catch 側に進みます。通知や、続けて使える初期値の準備に役立ちます。',
    code: `try {
  JSON.parse("{");
} catch (error) {
  console.log("読み込めませんでした", error.name);
}`,
    exampleNote: '不完全な JSON なので catch が実行され、読み込めませんでした と SyntaxError を表示します。',
  },
  {
    id: 'error-handling',
    name: 'エラー処理',
    level: 3,
    description: '予想外の入力や読み込み失敗などが起きた場合の処理を用意します。利用者が入力を見直せるように、どこを直せばよいか画面に表示できます。',
    code: `// HTML: <p id="message"></p>
function validateScore(raw) {
  const score = Number(raw);
  if (raw.trim() === "" || !Number.isInteger(score) || score < 0 || score > 10) {
    return "0〜10の整数を入力してください。";
  }
  return "入力を確認しました。";
}
const message = document.getElementById("message");
if (message) {
  message.textContent = validateScore("12");
}`,
    exampleNote: '12 は範囲外なので、0〜10の整数を入力してください。と表示します。',
  },
  {
    id: 'debugging',
    name: 'デバッグ',
    level: 3,
    description: '期待した結果と実際の結果が違う原因を調べ、修正を確認する作業です。コンソールで値と型を確認したり、開発者ツールで処理を一行ずつ実行したりできます。',
    code: `const input = "8";
console.log(input, typeof input);
console.log(input + 2);
console.log(Number(input) + 2);`,
    exampleNote: 'input が文字列なので、そのまま 2 を足すと "82" になります。Number() で数値に変換した後なら、結果は 10 です。',
  },
  {
    id: 'html-js',
    name: 'HTMLとJavaScriptの連携',
    level: 3,
    description: 'HTML が画面の要素を作り、JavaScript が入力への反応や表示の切り替えを担当します。外部のスクリプトに defer を付けると、HTML の解析が終わった後に実行されます。',
    code: `<!-- index.html -->
<button id="check" type="button">確認</button>
<script src="app.js" defer></script>

// app.js
const check = document.getElementById("check");
check.addEventListener("click", () => {
  check.textContent = "確認済み";
});`,
    exampleNote: '同じフォルダに index.html と app.js を作る例です。ボタンを押すと 確認済み に変わります。',
  },
];
