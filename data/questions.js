// 各 add は一つの分野。A～E の順で登録し、IDは分野内の位置から作る。
// 公開済みの出題のIDを維持するため、問題を足す場合はその分野の末尾に追加する。
const questions = [];
const formats = ['A', 'B', 'C', 'D', 'E'];
function add(level, topic, rows) {
  rows.forEach(([prompt, code, explanation, correct, ...wrong], index) => {
    const answer = (questions.length * 3 + level) % 4;
    const choices = [...wrong];
    choices.splice(answer, 0, correct);
    questions.push({
      id: `${topic}-${index + 1}`, type: formats[index % formats.length],
      level, topic, prompt, code, choices, answer, explanation,
    });
  });
}
const A = (prompt, explanation, ...choices) => [prompt, '', explanation, ...choices];
const B = (code, explanation, ...choices) => ['console.log に表示される内容はどれですか？', code, explanation, ...choices];
const C = (prompt, code, explanation, ...choices) => [prompt, code, explanation, ...choices];
const D = C;
const E = (code, explanation, ...choices) => ['このコードがしていることは何ですか？', code, explanation, ...choices];

add(1, 'const-let', [
  A('一度代入した変数に別の値を入れ直せる宣言はどれですか？','let は再代入できます。const は同じ変数への再代入を禁止します。','let','const','return','typeof'),
  B('let count = 2;\ncount = 5;\nconsole.log(count);','let で宣言した count に 5 を再代入したので、現在の値は 5 です。','5','2','7','undefined'),
  C('再代入しない税率を宣言します。空欄はどれですか？','____ taxRate = 0.1;','再代入を禁止したいときは const を使います。','const','return','if','typeof'),
  D('score を別の値に更新したいとき、1行目をどう直しますか？','const score = 3;\nscore = 4;','const は同じ変数に別の値を代入できません。let に置き換えると更新できます。','let score = 3;','const score === 3;','let = 3;','const = score;'),
  E('const price = 500;\nlet quantity = 1;\nquantity = 2;','price は再代入できません。quantity の値は後から 2 になります。','価格を固定し、個数を1から2に変える','価格を1から2に変える','価格と個数を入れ替える','個数を固定し、価格を変える'),
  A('const で宣言した配列で許される操作はどれですか？','const が禁止するのは変数への再代入です。配列の中身は変更できます。','その配列に要素を追加する','変数に新しい配列を代入する','同じ範囲で同名変数を宣言する','初期値を省いて const 変数を宣言する'),
  B('const colors = ["青"];\ncolors.push("赤");\nconsole.log(colors.length);','配列を別の配列に入れ替えていないので要素の追加はできます。追加後の長さは 2 です。','2','1','0','エラー'),
  C('あとで値が変わる timer の宣言を完成させます。','____ timer = 0;\ntimer = 1;','let で宣言すると次の行で再代入できます。','let','const','function','delete'),
  D('同じ変数 remaining を更新する形に直します。2行目はどれですか？','let remaining = 10;\nlet remaining = 8;','同じ範囲で同じ let 変数を再宣言できません。2行目は代入だけにします。','remaining = 8;','const remaining = 8;','remaining === 8;','let 8 = remaining;'),
  E('const original = [1, 2];\nconst other = original;\nother[0] = 9;','両方の変数が同じ配列を参照しています。要素の変更は original からも見えます。','同じ配列の先頭を9に変える','別の配列をコピーして元の配列には触れない','数値9を配列の最後に加える','original への再代入が起きる'),
]);
add(1, 'variables', [
  A('文字列を表している値はどれですか？','引用符で囲んだ "12" は、数値に見えても文字列です。','"12"','12','true','null'),
  B('let point = 10;\npoint += 3;\nconsole.log(point);','+= は現在の値に右辺を足して、結果を同じ変数へ戻します。','13','10','3','103'),
  C('文字列 "42" を数値に変換します。空欄はどれですか？','const score = ____("42");','Number() で数値として読み取れる文字列を数値に変換できます。','Number','String','Boolean','Array'),
  D('数値として合計を出し 15 にしたいです。log の中身をどう直しますか？','const a = "10";\nconst b = 5;\nconsole.log(a + b);','文字列と数値を + で結ぶと連結になります。先に a を数値へ変換します。','Number(a) + b','a + String(b)','String(a) + b','a + b + 0'),
  E('const name = "みどり";\nconst message = "こんにちは、" + name;','+ は文字列同士をつなぎます。message は「こんにちは、みどり」になります。','あいさつと名前をつないで記憶する','name を数値に変える','名前が同じか比べる','画面にあいさつを表示する'),
  A('変数が真か偽かを値として持つとき、そのデータ型は何ですか？','true と false は真偽値（boolean）です。引用符で囲むと文字列になります。','真偽値（boolean）','数値（number）','文字列（string）','オブジェクト（object）'),
  B('const value = false;\nconsole.log(typeof value);','typeof は値の型を表す文字列を返します。false の型は boolean です。','boolean','false','number','undefined'),
  C('変数 total の型を調べます。空欄はどれですか？','const total = 300;\nconsole.log(____ total);','typeof は数値なら "number" のように、型を表す文字列を返します。','typeof','const','return','else'),
  D('profile という変数の値を表示したいです。どの行に直しますか？','const profile = "アオイ";\nconsole.log("profile");','引用符を外すと、変数の名前ではなく変数の中身を参照できます。','console.log(profile);','console.log("profile");','console.log("profile + 1");','console.log(typeof profile);'),
  E('const priceInYen = Number("250");\nconst message = String(priceInYen);','1行目で数値 250 に変換し、2行目でその値を文字列 "250" に変換します。','文字列を数値に変えてから、文字列に戻す','数値を真偽値に変える','文字列の文字数を数える','元の文字列に 250 をつなぐ'),
]);
add(1, 'arrays', [
  A('配列の先頭にある要素の添字は何ですか？','JavaScript の配列は 0 から始まります。次の要素は添字 1 です。','0','1','-1','length'),
  B('const fruits = ["りんご", "梨", "桃"];\nconsole.log(fruits[1]);','添字は 0 から数えます。fruits[1] は2番目の「梨」です。','梨','りんご','桃','undefined'),
  C('配列の最後の値を添字で取得します。空欄はどれですか？','const days = ["月", "火", "水"];\nconsole.log(days[____]);','最後の添字は長さから 1 を引いた値です。この例では 2 です。','days.length - 1','days.length','days.length + 1','1'),
  D('配列で「青」だけを表示したいです。2行目をどう直しますか？','const colors = ["赤", "青"];\nconsole.log(colors[2]);','要素が二つの配列の添字は 0 と 1 です。「青」は2番目なので添字 1 です。','console.log(colors[1]);','console.log(colors[0]);','console.log(colors);','console.log(colors.length);'),
  E('const levels = ["初級", "中級"];\nlevels[1] = "応用";','添字 1 の要素だけを上書きします。要素数は変わりません。','2番目を「応用」に置き換える','最初の要素を削除する','「応用」を末尾に追加する','配列の並び順を逆にする'),
  A('配列リテラルで空の配列を作る書き方はどれですか？','配列リテラルは [ ] を使います。{} はオブジェクトリテラルです。','[]','{}','""','0'),
  B('const numbers = [3, 5, 7];\nconsole.log(numbers[3]);','ある添字は 0、1、2 です。この配列に添字 3 の要素はなく、読み取ると undefined です。','undefined','7','3','null'),
  C('行列の2行目から最初の値を取り出します。空欄はどれですか？','const grid = [[1, 2], [3, 4]];\nconsole.log(grid[____][0]);','外側の添字 1 で2行目を取り出し、内側の添字 0 で 3 を取得します。','1','0','2','grid.length'),
  D('「赤」「青」を別々の要素にしたいです。宣言をどう変えますか？','const colors = ["赤,青"];','引用符の中のコンマは文字です。各要素を別の文字列にして、外側のコンマで区切ります。','const colors = ["赤", "青"];','const colors = ["赤 青"];','const colors = ["赤;青"];','const colors = "赤,青";'),
  E('const pair = [4, 7];\nconst total = pair[0] + pair[1];','配列の先頭と2番目の数値を取り出して足します。','2つの数値の合計を求める','配列の長さを保存する','配列へ 0 と 1 を加える','最大の要素を探す'),
]);
add(1, 'objects', [
  A('オブジェクトに入れた名前や値の組を何と呼びますか？','たとえば { price: 500 } の price はプロパティ名（キー）で、500 がその値です。','プロパティ','添字演算','コメント','条件式'),
  B('const profile = { name: "ソラ", level: 2 };\nconsole.log(profile.level);','ドットの後の名前でプロパティにアクセスします。level の値は 2 です。','2','ソラ','level','undefined'),
  C('key の値をプロパティ名として使います。空欄はどれですか？','const key = "age";\nconst user = { age: 18 };\nconsole.log(user[____]);','角括弧の中では式を評価します。key の値 "age" を使うので 18 が得られます。','key','"key"','user','"user"'),
  D('「500」を表示したいです。2行目はどう直しますか？','const book = { price: 500 };\nconsole.log(book.prices);','このオブジェクトのキーは price です。似た名前でも別のプロパティとして扱われます。','console.log(book.price);','console.log(book.prices);','console.log(book["prices"]);','console.log(book.length);'),
  E('const task = { title: "読書", done: false };\ntask.done = true;','title はそのままです。done プロパティを true に変更します。','タスクの完了状態を更新する','タスクからタイトルを削除する','別のタスクを追加する','タイトルと完了状態を交換する'),
  A('オブジェクトを書くとき、プロパティ名と値を区切る記号はどれですか？','オブジェクトリテラルでは、キーと値の間に : を置きます。複数の組はコンマで区切ります。',':','=','===',';'),
  B('const order = { item: { cost: 800 } };\nconsole.log(order.item.cost);','まず item のオブジェクトを取得し、次にその中の cost を読みます。','800','undefined','cost','0'),
  C('user に city プロパティを追加します。空欄はどれですか？','const user = { name: "レン" };\nuser.____ = "福岡";','新しいプロパティ名 city に値を代入すると、そのプロパティが追加されます。','city','name','length','prototype'),
  D('ハイフンを含むプロパティ名で値を取り出したいです。2行目はどれですか？','const cart = { "item-count": 3 };\nconsole.log(cart.item-count);','ドットの後ではハイフンを名前に使えません。文字列のキーを角括弧で渡します。','console.log(cart["item-count"]);','console.log(cart.item.count);','console.log(cart[item-count]);','console.log(cart["itemCount"]);'),
  E('const place = { city: "福岡" };\nconst key = "city";\nconst value = place[key];','key に入った文字列 "city" に対応する値「福岡」を取り出します。','変数で指定したプロパティを読む','city の値を "key" に上書きする','place のキーをすべて取り出す','プロパティを削除する'),
]);
add(1, 'if-else', [
  A('if の条件が成り立たなかったときに処理を書く場所はどこですか？','else ブロックは、対応する if の条件が偽のときに実行されます。','else ブロック','if の括弧の中','console.log の中','const の直後'),
  B('const score = 80;\nif (score >= 80) {\n  console.log("合格");\n} else {\n  console.log("再挑戦");\n}','>= は等しい場合も含むので条件が成り立ち、if ブロックだけが実行されます。','合格','再挑戦','合格 と 再挑戦','何も表示しない'),
  C('最初の条件に合わない場合に「空席あり」と出します。','if (full) {\n  console.log("満席");\n} ____ {\n  console.log("空席あり");\n}','どちらか一方の処理を行うには else を使います。','else','if','return','switch'),
  D('0 のとき「無料」、それ以外は「有料」と出します。if の括弧をどう直しますか？','let fee = 500;\nif (fee = 0) {\n  console.log("無料");\n} else {\n  console.log("有料");\n}','= は値の代入です。条件で値を比較するには === を使います。','fee === 0','fee = 0','fee !== 0','fee >= 0'),
  E('const rain = true;\nif (rain) {\n  console.log("傘を持つ");\n}','rain が真なら if の中が実行されます。偽なら表示しません。','雨の場合だけ「傘を持つ」と表示する','雨でない場合だけ傘を持つと表示する','雨の予報を false に上書きする','雨でも雨でなくても一度表示する'),
  A('if → else if → else のとき、複数の条件が当てはまるとどこが実行されますか？','上から順に調べ、最初に真となったブロックだけを実行します。','上から最初に当てはまったブロック','当てはまったすべてのブロック','一番最後に当てはまったブロック','else ブロックのみ'),
  B('const time = 10;\nif (time < 9) {\n  console.log("準備中");\n} else if (time < 12) {\n  console.log("午前");\n} else {\n  console.log("午後");\n}','10 は 9 未満ではなく、12 未満です。else if で真になったのでそこで処理が決まります。','午前','準備中','午後','午前 と 午後'),
  C('二番目の条件を続けて調べます。空欄はどれですか？','if (score >= 90) {\n  console.log("A");\n} ____ (score >= 70) {\n  console.log("B");\n}','else if の条件は、その前の条件が成り立たなかった場合に調べられます。','else if','else','or if','return'),
  D('90点以上で「S」を表示したいです。79点以下の処理は省略しています。どう直しますか？','if (score >= 80) {\n  console.log("A");\n} else if (score >= 90) {\n  console.log("S");\n}','90点以上は80点以上でもあります。より狭い90点以上の判定を先に置きます。','90点以上の分岐を先に置く','80点以上の条件を70点以上に変える','両方を同じ80点以上にする','先頭の条件を score >= 80 のままにする'),
  E('if (stock === 0) {\n  label = "品切れ";\n} else {\n  label = "在庫あり";\n}','stock が数値の 0 と一致する場合だけ「品切れ」が代入されます。','在庫が0のとき「品切れ」、それ以外は「在庫あり」に設定する','在庫を0に更新して品切れにする','常に「在庫あり」を設定する','値を画面に直接表示する'),
]);
add(1, 'comparisons', [
  A('値と型の両方を厳密に比較する演算子はどれですか？','=== は型変換をせずに比べます。数値 3 と文字列 "3" は異なる値です。','===','==','=','>='),
  B('console.log(3 === "3");','左は数値、右は文字列です。=== は型が異なるので false を返します。','false','true','3','undefined'),
  C('height が 150 以上であるか調べます。空欄はどれですか？','const canRide = height ____ 150;','>= は等しい場合も含めて、左が右以上かを調べます。','>=','>','<=','==='),
  D('体重が上限の 50 以下なら true にします。式をどう直しますか？','const allowed = weight < 50;','< では境界の 50 が含まれません。<= にすると 50 も含みます。','weight <= 50','weight >= 50','weight === 50','weight !== 50'),
  E('const isNotZero = count !== 0;','!== は型変換をせずに厳密な不一致を調べます。','count が数値の0と一致しないかを調べる','count に0を代入する','count が0以上かを調べる','count を文字列に変換する'),
  A('左の値が右の値より小さい場合だけ真になる演算子はどれですか？','< は「未満」なので、左右が等しい場合は false です。','<','<=','>','==='),
  B('console.log(8 <= 8);','<= は「小さい、または等しい」なので左右が 8 の場合は true です。','true','false','8','undefined'),
  C('数値の 12 と異なることを厳密に確かめます。','const different = value ____ 12;','!== で型も含めて一致しないことを確認できます。','!==','===','=','>='),
  D('文字列 "0" のときだけ true にしたいです。式をどう直しますか？','const isZeroText = value == "0";','== は型変換をし、数値 0 が一致する場合もあります。=== で型まで比較します。','value === "0"','value == 0','value !== "0"','value >= "0"'),
  E('const both = 5 < 10 && 10 <= 10;','5 < 10 と 10 <= 10 がどちらも真なので、both は true です。','2つの比較がどちらも真か確認する','10 が 5 未満かだけ確認する','5 と 10 を足し合わせる','片方だけが真か確認する'),
]);
add(1, 'logic', [
  A('AND（かつ）を表す演算子はどれですか？','真偽値同士の && は、両方が true のときだけ true になります。','&&','||','!','==='),
  B('console.log(false || true);','真偽値同士の || は、少なくとも片方が true なら true です。','true','false','undefined','エラー'),
  C('会員または招待された人に参加を許可します。','const canJoin = isMember ____ isInvited;','片方だけが true でも成立する OR 条件には || を使います。','||','&&','===','!=='),
  D('営業時間中で、かつ在庫がある場合だけ true にします。どの式にしますか？','const canBuy = isOpen || hasStock;','|| はどちらか片方が真で成立します。両方必要なら && を使います。','isOpen && hasStock','isOpen || hasStock','isOpen && !hasStock','!isOpen || !hasStock'),
  E('const hidden = !isVisible;','! は真偽を反転します。isVisible が true のとき hidden は false です。','表示中かどうかの真偽を反転する','isVisible を true に上書きする','両方が真か比べる','hidden の名前を isVisible に変える'),
  A('論理 OR による短絡評価では、左辺が true のとき右辺はどうなりますか？','左だけで OR の結果が決まるので右辺の評価を省きます。','評価されない','必ず評価する','自動的に false に書き換える','左右を交換してから評価する'),
  B('const active = true;\nconst blocked = true;\nconsole.log(active && !blocked);','!blocked は false です。true && false は false になります。','false','true','undefined','エラー'),
  C('自分の番でないか確認します。空欄はどれですか？','const waiting = ____ myTurn;','! を付けると myTurn の真偽を反転できます。','!','&&','||','==='),
  D('エラーがなければ処理を進めたいです。括弧の中をどうしますか？','if (hasError) {\n  start();\n}','hasError が true ならエラーがあります。!hasError でその反対を調べます。','!hasError','hasError','hasError === true','hasError || true'),
  E('const show = isAdmin || (loggedIn && isOwner);','管理者なら表示します。それ以外では、ログイン済みと所有者であることが両方必要です。','管理者か、ログイン済みの所有者に表示する','管理者で、ログイン済みの所有者にだけ表示する','ログイン済みなら誰にでも表示する','所有者でない場合だけ表示する'),
]);
add(1, 'console-log', [
  A('console.log() の主な使い道はどれですか？','実行中の値を開発者ツールのコンソールに出力します。','途中の値や動作を確認する','必ずWebページに文字を表示する','ブラウザに自動保存する','変数の型を自動で変える'),
  B('const x = 4;\nconsole.log(x * 2);','console.log の引数の式が評価され、掛け算の結果 8 が表示されます。','8','4','x * 2','undefined'),
  C('開発者ツールに value を表示します。','console.____(value);','console の log メソッドに値を渡すと出力できます。','log','parse','map','return'),
  D('ラベルと count の値を表示したいです。表示の行をどう直しますか？','const count = 3;\nconsole.log("count:", "count");','変数の値を表示するため、二番目の引数では引用符を外します。','console.log("count:", count);','console.log("count:", "count");','console.log("count:");','console.log("count: count");'),
  E('console.log("開始");\nconsole.log("終了");','二つの表示は上から順に実行されます。','コンソールに「開始」「終了」を順に出す','画面に「終了」だけを出す','「開始」を保存して次の起動時に表示する','「終了」を先に表示する'),
  A('console.log() で複数の値を同時に表示するにはどうしますか？','console.log は引数を複数受け取れます。引数はコンマで区切ります。','引数をコンマで区切る','括弧の中で引数をセミコロンで区切る','引数をすべて真偽値へ変える','すべて同じ引用符の中に書く'),
  B('const value = 7;\nconsole.log("value=" + value);','文字列と数値の + は連結になります。7 を文字列にして後ろへつなぎます。','value=7','value=value','7','undefined'),
  C('ラベル "合計" と total を別々の引数として表示します。','console.log("合計" ____ total);','関数の複数の引数はコンマで区切ります。',' , ',' ; ',' = ',' : '),
  D('add(2, 3) の戻り値を表示したいです。どの行に直しますか？','function add(a, b) { return a + b; }\nconsole.log(add);','括弧がないと関数自体を参照します。add(2, 3) を引数にすると結果の 5 を表示します。','console.log(add(2, 3));','console.log(add);','console.log("add(2, 3)");','console.log(2, 3);'),
  E('let status = "準備中";\nconsole.log(status);\nstatus = "完了";','表示の時点で status は「準備中」です。その後に値を変えても、この出力は変わりません。','「準備中」を表示してから status を更新する','「完了」を表示してから status を更新する','「準備中」と「完了」を両方表示する','status を更新してから「準備中」に戻す'),
]);
add(1, 'return', [
  A('関数の計算結果を呼び出し元に返す文はどれですか？','return に値を書くと呼び出し元に返ります。console.log は確認用の表示です。','return','console.log','else','let'),
  B('function add(a, b) {\n  return a + b;\n}\nconsole.log(add(4, 5));','add は二つの引数を足した値を返すので、外側の log に 9 が渡ります。','9','4','5','undefined'),
  C('x を3倍して関数の呼び出し元に返します。','function triple(x) {\n  ____ x * 3;\n}','return に計算式を指定すると、その式の結果が関数の戻り値になります。','return','const','else','delete'),
  D('計算した値を他の処理で使いたいです。関数本体をどう直しますか？','function double(x) {\n  console.log(x * 2);\n}','console.log は表示です。呼び出し元で値を利用するには return します。','return x * 2;','console.log(x * 2);','return x;','let x = 2;'),
  E('function nameOrDefault(name) {\n  if (name === "") return "ゲスト";\n  return name;\n}','空文字列の場合は先に return が実行されます。他の場合だけ次の return に進みます。','空なら「ゲスト」、それ以外なら渡された名前を返す','入力に関わらず「ゲスト」を返す','空なら空文字列を返す','名前を画面に表示する'),
  A('return が実行されたとき、その関数で次に何が起きますか？','return で関数の実行が終了し、呼び出し元へ戻ります。','実行を終えて呼び出し元へ戻る','すぐ次の行に進む','必ず関数の先頭に戻る','自動的に同じ関数をもう一度呼ぶ'),
  B('function greet() {\n  const message = "こんにちは";\n}\nconsole.log(greet());','関数に戻り値を指定していないため、呼び出し結果は undefined です。','undefined','こんにちは','null','空文字列'),
  C('条件が真の場合だけ "完了" を返し、それ以外は "進行中" を返します。','function status(done) {\n  if (done) ____ "完了";\n  return "進行中";\n}','最初の return が実行されると関数が終了し、「進行中」は返りません。','return','console.log','let','throw'),
  D('この関数の呼び出し結果を 10 にします。return 部分はどう直しますか？','function ten() {\n  return\n  10;\n}','return の直後に改行するとセミコロンが補われ、値を返さずに終わります。同じ行に値を書きます。','return 10;','return; 10;','return undefined;','console.log(10);'),
  E('function first(list) {\n  return list[0];\n}\nconst result = first(["青", "赤"]);','first は添字 0 の値を返します。result には「青」が入ります。','配列の先頭を取り出して変数に入れる','配列の最後を削除する','配列全体を表示する','配列の長さを変数に入れる'),
]);

add(2, 'filter', [
  A('配列で条件を満たす要素を全部集めるメソッドはどれですか？','filter() はテストが真になる要素だけを新しい配列に集めます。','filter()','find()','map()','reduce()'),
  B('const result = [1, 2, 3, 4].filter(n => n % 2 === 0);\nconsole.log(result.join(","));','2 で割った余りが 0 の 2 と 4 が残ります。join はコンマでつなぎます。','2,4','1,3','1,2,3,4','4'),
  C('在庫がある商品だけが入った配列を作ります。','const available = items.____(item => item.stock > 0);','filter() の判定が真になった商品オブジェクトだけが残ります。','filter','find','map','forEach'),
  D('10以上の数値をすべて残します。矢印の右側をどう直しますか？','const result = [8, 10, 12].filter(n => n > 10);','> では 10 が除外されます。>= にすると境界も残ります。','n >= 10','n < 10','n === 10','n !== 10'),
  E('const tasks = [{ done: true }, { done: false }];\nconst undone = tasks.filter(task => !task.done);','!task.done が真になるのは、done が false のタスクです。','未完了のタスクだけ集める','完了済みのタスクだけ集める','すべてのタスクを完了にする','最初のタスクの真偽値だけ返す'),
  A('filter() の条件に合う要素が一つもないとき、結果は何ですか？','filter() は常に配列を返すので、該当がなければ空配列です。','空配列 []','undefined','false','数値 0'),
  B('const result = ["青", "", "赤"].filter(name => name.length > 0);\nconsole.log(result.length);','空文字列だけが除外され、「青」と「赤」の二つが残ります。','2','3','1','0'),
  C('並び順は維持したまま「なし」を除きます。','const result = choices.filter(choice => choice ____ "なし");','!== は厳密な不一致を調べます。「なし」の場合だけ偽になります。','!==','===','==','='),
  D('複数の合格者を配列に入れたいです。どのメソッドに変更しますか？','const passed = students.find(s => s.score >= 70);','find() は最初の1件だけです。条件を満たす全件を取得するには filter() を使います。','filter()','map()','includes()','forEach()'),
  E('const even = values.filter(value => value % 2 === 0);\nconst count = even.length;','偶数を選び出してから、その新しい配列の要素数を読みます。','偶数の個数を数える','偶数をすべて足す','最初の偶数を探す','各値が偶数かどうかの真偽値を並べる'),
]);
add(2, 'reduce', [
  A('reduce() のコールバックの第1引数は何ですか？','前の処理で返された値が次の呼び出しへ引き継がれるので、累積値と呼びます。','前の処理から受け取る累積値','常に配列の最後の要素','コールバック関数の個数','元の配列のコピー'),
  B('const sum = [2, 3, 4].reduce((total, n) => total + n, 0);\nconsole.log(sum);','累積値は 0 から始まり、要素を加えるたびに 2、5、9 となります。','9','24','4','0'),
  C('各商品の price を合計します。','const total = items.reduce((sum, item) => sum + item.price, ____);','開始値は 0 です。これなら商品がなくても合計は 0 になります。','0','1','[]','true'),
  D('積の計算結果が常に0です。初期値をどう変えますか？','const product = [2, 3, 4].reduce((result, n) => result * n, 0);','0 に何を掛けても 0 です。掛けても元の値を保つ 1 を初期値にします。','1','0','-1','配列の長さにする'),
  E('const total = cart.reduce((sum, item) => sum + item.price * item.count, 0);','各商品の価格に個数を掛けた小計を、0から順に足します。','カートの購入金額を合計する','商品の価格だけを配列にする','最も単価が高い商品を探す','各商品に一律の割引を適用する'),
  A('空配列を reduce() するとき、初期値を指定しないとどうなりますか？','累積値を最初の要素から作れないため TypeError が発生します。','TypeError が起きる','undefined を返す','必ず0を返す','空配列を返す'),
  B('const score = [4, 1, 3].reduce((total, x) => total - x, 10);\nconsole.log(score);','10 から 4、1、3 を順に引き、6、5、2 となります。','2','8','-8','10'),
  C('カウントが 0 から始まるように合計値の更新式を完成させます。','const count = words.reduce((total, word) => word === "赤" ? ____ : total, 0);','「赤」に一致した場合だけ、それまでの個数に 1 を足します。','total + 1','total - 1','1','total + word'),
  D('合計値が undefined になる原因を本体の1行で修正します。','const result = [1, 2].reduce((total, n) => {\n  total + n;\n}, 0);','{} で囲った関数本体は、累積値を明示的に return します。','return total + n;','console.log(total + n);','return n;','total + n;'),
  E('const longest = words.reduce((best, word) =>\n  word.length > best.length ? word : best, "");','これまでより長い単語が来たときに更新します。同じ長さなら先に見つけた方を選び、候補が空なら空文字列を返します。','最も長い単語の一つを返す','すべての単語の文字数を合計する','単語の先頭から1文字ずつ取得する','最後の単語を無条件で返す'),
]);
add(2, 'map', [
  A('配列の全要素を要素ごとに変換し、変換結果の配列を返すのはどれですか？','map() はコールバックの戻り値を、元の配列と対応する場所に並べます。','map()','filter()','includes()','find()'),
  B('const result = [3, 5, 7].map(n => n * 2);\nconsole.log(result.join(","));','各要素を 2 倍して、同じ順に新しい配列へ入れます。','6,10,14','3,5,7','15','7,5,3'),
  C('すべての user の name を配列に並べます。','const names = users.____(user => user.name);','map() は各オブジェクトから得た名前を新しい配列に集めます。','map','find','filter','push'),
  D('["A", "B"] を作りたいです。矢印の後の本体をどう直しますか？','const names = ["a", "b"].map(s => { s.toUpperCase(); });','{} 付きの本体には return が必要です。戻り値がないと各要素は undefined です。','{ return s.toUpperCase(); }','{ s.toUpperCase(); }','{ return s; }','{ console.log(s.toUpperCase()); }'),
  E('const labels = prices.map(price => price + "円");','各数値の後ろに「円」をつないで、表示用の文字列の配列を作ります。','価格を「円」付きの文字列に変換する','全価格を足し合わせる','末尾に「円」という単一要素を加える','価格が高い要素だけを選ぶ'),
  A('map() の結果の配列は元の配列と比べ、length はどうなりますか？','添字ごとに結果を対応させるため、length は元の配列と同じです。','同じ','必ず1長い','必ず1短い','条件によって要素が除外される'),
  B('const result = ["青", "オレンジ"].map(s => s.length);\nconsole.log(result.join(","));','「青」は1文字で、「オレンジ」は4文字です。','1,4','青,オレンジ','2,2','5'),
  C('配列の各要素に 1 から始まる番号を付けます。','const numbered = list.map((text, i) => (____) + ". " + text);','map() の第2引数 i は添字で 0 から始まります。1を足すと表示用番号になります。','i + 1','i','i - 1','list.length'),
  D('結果を [20, 40] にしたいです。result の式を選びます。','const numbers = [2, 4];\nconst result = numbers.filter(n => n * 10);','filter() は返された値の真偽で残す要素を選びます。変換値を並べるときは map() です。','numbers.map(n => n * 10)','numbers.filter(n => n === 20)','numbers.map(n => n + 10)','numbers.find(n => n * 10)'),
  E('const lengths = words.map(word => word.length);\nconst first = lengths[0];','各単語の長さを配列にしてから、その最初の要素を取得します。','最初の単語の長さを取り出す','一番長い単語を取り出す','単語が全部でいくつあるか数える','長さが0の単語を除く'),
]);
add(2, 'find', [
  A('条件に合う最初の要素を取るにはどれを使いますか？','find() は条件が真になった最初の要素そのものを返します。','find()','filter()','map()','reduce()'),
  B('const found = [3, 7, 9, 4].find(n => n >= 6);\nconsole.log(found);','左から探し、条件を最初に満たす 7 の時点で検索を終えます。','7','9','4','undefined'),
  C('IDが 9 の最初のユーザーを取り出します。','const user = users.____(u => u.id === 9);','find() は最初に一致したユーザーを返し、一致する人がいない場合は undefined を返します。','find','filter','map','forEach'),
  D('見つからない場合も安全に表示したいです。2行目はどれですか？','const book = books.find(b => b.id === 9);\nconsole.log(book.title);','見つからないと book が undefined になります。?. はその場合にプロパティを評価せず、?? が代わりの表示を選びます。','console.log(book?.title ?? "未登録");','console.log(book.title);','console.log(book.title || "未登録");','console.log(book.title ?? "未登録");'),
  E('const current = todos.find(todo => !todo.done);','done が false の最初のタスクで検索が止まります。','最初の未完了タスクを取り出す','未完了タスク一覧を作る','全タスクを未完了にする','最後の完了タスクを探す'),
  A('find() で一致する要素がない場合の戻り値は何ですか？','find() は何も見つけられなかった場合に undefined を返します。','undefined','空配列 []','false','-1'),
  B('const found = ["cat", "dog"].find(s => s.length > 5);\nconsole.log(found);','どちらも5文字より長くないので、find() の結果は undefined です。','undefined','dog','cat','false'),
  C('日付が today と一致する最初の記録を探します。','const entry = entries.find(entry => ____);','日付の値が同じかを === で確認します。','entry.date === today','entry.date = today','entry.date !== today','entry.date && today'),
  D('found に商品オブジェクトを入れたいです。何を変更しますか？','const found = items.filter(item => item.id === selectedId);','filter() は見つかった件数に関わらず配列を返します。商品そのものを返す find() に替えます。','filter を find に変える','filter を map に変える','filter を forEach に変える','filter を includes に変える'),
  E('const found = products.find(p => p.price < 100);\nconst label = found?.name ?? "該当なし";','最初の条件に合う商品があれば名前が入り、ない場合は代わりの文字列になります。','100円未満で最初に見つかった商品の名前を使う','100円未満の全商品の名前をまとめる','商品を安い順に並べ替える','100円以上で最初に見つかった商品の名前を使う'),
]);
add(2, 'foreach', [
  A('配列の各要素に、表示などの処理を行うメソッドはどれですか？','forEach() は各要素にコールバックを実行します。変換結果の配列は返しません。','forEach()','find()','filter()','includes()'),
  B('let count = 0;\n["青", "赤", "黄"].forEach(() => { count++; });\nconsole.log(count);','要素ごとに count が増えます。配列には3要素あります。','3','0','1','undefined'),
  C('全ての数値を1つずつ表示します。','numbers.____(number => console.log(number));','戻り値を利用せず、各要素へ同じ操作をするには forEach() が使えます。','forEach','find','includes','push'),
  D('大文字の配列を result に使いたいです。どう直しますか？','const result = words.forEach(word => word.toUpperCase());','forEach() の戻り値は undefined です。新しい配列が必要なら map() を使います。','words.map(word => word.toUpperCase())','words.find(word => word.toUpperCase())','words.forEach(word => word.toUpperCase())','words.includes(word => word.toUpperCase())'),
  E('tasks.forEach(task => console.log(task.title));','各タスクの title を順番にコンソールへ表示します。','タスクのタイトルを一つずつ表示する','タイトルを新しい配列に集めて返す','最初のタスクだけを表示する','タイトルを空の文字列に置き換える'),
  A('forEach() 自体の戻り値は何ですか？','コールバックが何かを返しても、forEach() 自体は undefined を返します。','undefined','各要素の変換結果の配列','元の配列','処理した要素数'),
  B('const output = [];\n[3, 5].forEach((value, index) => output.push(value + index));\nconsole.log(output.join(","));','0番目は 3 + 0、1番目は 5 + 1 です。','3,6','3,5','4,6','0,1'),
  C('要素 value と添字 i を表示します。','values.forEach((value, ____) => console.log(value, i));','コールバックの第2引数は添字です。仮引数名を i とすると本体から参照できます。','i','value.index','values.length','this'),
  D('各題名を表示したいです。メソッド名の誤りはどれで直りますか？','titles.foreach(title => console.log(title));','大文字小文字が区別されるので、E を大文字にして forEach と書きます。','forEach','foreach','forEACH','for-each'),
  E('let total = 0;\ncosts.forEach(cost => { total += cost; });','各要素を外側の total に足しています。forEach() 自体の戻り値は利用していません。','変数 total に価格の合計を作る','価格を加えた新しい配列を返す','最初の価格を total に入れる','costs の全要素を total に置き換える'),
]);
add(2, 'includes', [
  A('配列に指定した値が入っているかを真偽値で調べる方法はどれですか？','includes() は値が見つかった場合に true、見つからなければ false を返します。','includes()','find()','map()','splice()'),
  B('console.log(["5", "8"].includes(5));','文字列の "5" と数値の 5 は別の値です。includes() は文字列から数値へ変換しません。','false','true','5','undefined'),
  C('タグに「運動」が含まれるかを調べます。','const hasSport = tags.____("運動");','includes() は配列に指定した値があるか確認します。','includes','push','find','forEach'),
  D('items の番号は数値で、入力は文字列です。含まれる数値を探す式に直します。','const found = items.includes(inputText);','配列の要素の型に合わせるため、文字列を Number() で数値へ変換します。','items.includes(Number(inputText))','items.includes(String(inputText))','items.includes(typeof inputText)','items.includes(Boolean(inputText))'),
  E('const show = "CodeNote".includes("Note");','文字列に includes() を使うと、指定された部分文字列を含むかを確認できます。','CodeNote に Note が含まれるかを調べる','Note を Code に置き換える','Note で始まるかだけを調べる','CodeNote の文字数を取得する'),
  A('文字列に使う includes() は、大文字と小文字を区別しますか？','たとえば "Tea".includes("tea") は、T と t が異なるため false です。','区別する','常に同じものとして扱う','検索語が1文字のときだけ区別する','日本語が混ざる場合だけ区別する'),
  B('console.log("福岡市内".includes("福岡"));','「福岡」は「福岡市内」の先頭に含まれる部分文字列です。','true','false','0','福岡'),
  C('大文字小文字を問わず、検索語を含むか調べます。','const matches = text.toLowerCase().includes(query.____());','両方を小文字に統一してから検索すると、大文字小文字に左右されません。','toLowerCase','toUpperCase','split','trim'),
  D('リストに「ねこ」がなく「ねこ好き」がある場合、誤って true になります。修正はどれですか？','const names = ["ねこ好き", "いぬ"];\nconst hasCat = names.join(",").includes("ねこ");','結合した文字列への includes() は部分一致です。配列自体で探すと完全一致になります。','names.includes("ねこ")','names.join("").includes("ねこ")','names.join(" ").includes("ねこ")','names.includes("ねこ好き")'),
  E('const canUse = ["admin", "editor"].includes(role);','role が許可リストの二つのどちらかに厳密に一致した場合だけ真です。','role が admin または editor かを調べる','role を admin に更新する','admin と editor を role に両方入れる','role に editor という部分文字列があるか調べる'),
]);
add(2, 'json-stringify', [
  A('JSON.stringify() は値をどのように変換しますか？','対応するデータを JSON 形式の文字列に変換します。JSON.parse() は逆方向です。','JSON形式の文字列にする','数値にする','JSON文字列をオブジェクトに変える','ファイルへ直接書き出す'),
  B('const data = JSON.stringify([1, 2]);\nconsole.log(typeof data);','配列を渡しても、JSON.stringify() が返すのは文字列です。','string','object','number','undefined'),
  C('score を JSON 形式の文字列にします。','const scoreText = JSON.____({ score: 9 });','JSON.stringify() でキーと値を含む JSON 文字列に変換します。','stringify','parse','format','store'),
  D('保存された内容が [object Object] になります。第2引数をどう直しますか？','const record = { score: 8 };\nlocalStorage.setItem("record", record);','localStorage は文字列を保存します。構造を維持して文字列にするには JSON.stringify() を使います。','JSON.stringify(record)','JSON.parse(record)','String(record)','record.toString()'),
  E('const text = JSON.stringify({ theme: "dark" });','テーマ情報を JSON 文字列へ変換します。実際に保存する処理はこのコードにありません。','設定オブジェクトを JSON 文字列に変える','JSON文字列から設定を読み出す','テーマをブラウザに書き込む','テーマを画面に適用する'),
  A('オブジェクトに含まれる値が undefined の場合、そのプロパティは JSON 化でどうなりますか？','オブジェクトの undefined のプロパティは省略されます。配列の undefined 要素は null になります。','出力から省略される','数値0になる','必ず空文字列になる','文字列 "undefined" になる'),
  B('console.log(JSON.stringify({ a: undefined, b: 2 }));','a は省略され、b だけが JSON 文字列に含まれます。','{"b":2}','{"a":null,"b":2}','{"a":"undefined","b":2}','{}'),
  C('設定が読みやすいように空白2文字でインデントします。','const display = JSON.stringify(settings, null, ____);','第3引数に数値を渡すと、指定した個数の空白でインデントします。','2','0','null','false'),
  D('実際の JSON 文字列を表示したいです。入力を固定文字列にせずどう直しますか？','const settings = { active: true };\nconsole.log(JSON.parse(settings));','JSON.parse() は JSON 文字列を読み取るものです。オブジェクトから文字列を作るには JSON.stringify() を使います。','console.log(JSON.stringify(settings));','console.log(String(settings));','console.log(JSON.parse(settings));','console.log(settings.active);'),
  E('const text = JSON.stringify(["読書", "運動"]);\nlocalStorage.setItem("habits", text);','配列を JSON 文字列に変えてから habits という名前で保存します。','二つの習慣をまとめてブラウザ内に保存する','二つの習慣をそれぞれ別のキーで保存する','キー habits の値を読み取って配列に戻す','習慣を一つずつ画面に表示する'),
]);
add(2, 'json-parse', [
  A('JSON.parse() の用途は何ですか？','JSON 形式の文字列を読み取り、配列やオブジェクトなどの JavaScript の値に戻します。','JSON文字列から JavaScript の値を得る','オブジェクトを JSON 文字列にする','HTMLからボタンを探す','読み込んだ値を自動保存する'),
  B('const data = JSON.parse(\'{"score":7}\');\nconsole.log(data.score);','JSON 文字列がオブジェクトになり、score プロパティの 7 を取得できます。','7','score','undefined','エラー'),
  C('JSON 文字列を配列に戻します。','const list = JSON.____("[1,2]");','JSON.parse() は文字列の構造を読み取り、[1, 2] の配列を返します。','parse','stringify','split','write'),
  D('コードは SyntaxError になります。JSON文字列をどれに変えますか？','const data = JSON.parse(\'{score: 5}\');','JSON ではプロパティ名を二重引用符で囲みます。JavaScript のオブジェクトリテラルと文法が異なります。','\'{"score":5}\'','\'{score:5}\'','"{\'score\':5}"','\'{"score":5,}\''),
  E('const saved = JSON.parse(text);\nconst score = saved.score;','テキストを JavaScript の値に戻して、保存されていた score を読み取ります。','JSON 文字列から得点を取り出す','得点を JSON 文字列へ保存する','得点を1増やす','JSON の文字数を調べる'),
  A('誤った形式の JSON 文字列を JSON.parse() に渡すとどうなりますか？','JSON.parse() は構文が不正な場合に SyntaxError を投げます。','SyntaxError が発生する','常に空オブジェクトを返す','誤りがある部分だけを無視して進む','文字列をそのまま返す'),
  B('const list = JSON.parse("[5,6,7]");\nconsole.log(list.length);','JSON.parse() の結果は3要素の配列です。元の文字列の文字数は数えません。','3','7','0','undefined'),
  C('保存値 raw が null の場合は、空配列を表す JSON を渡します。','const list = JSON.parse(raw ?? ____);','JSON.parse() の入力を "[]" にすれば空の配列になります。?? はここでは raw が null のとき右側を使います。','"[]"','"{}"','"null"','"0"'),
  D('read の値から level を数値で取得します。どの式に直しますか？','const read = \'{"level":2}\';\nconst level = read.level;','read はそのままでは文字列です。解析したオブジェクトに対して level を読みます。','JSON.parse(read).level','JSON.stringify(read).level','read["level"]','Number(read).level'),
  E('const settings = JSON.parse(\'{"dark":false}\');\nsettings.dark = true;','オブジェクトに戻した後で dark を true に変更します。保存済みの文字列を更新する処理は含まれていません。','JSON を読み取り、メモリ上の設定だけを更新する','設定ファイルを保存し直す','dark を false にする','JSONを文字列のまま使って文字を置き換える'),
]);
add(2, 'functions', [
  A('関数宣言で関数を表すキーワードはどれですか？','function の後ろに関数名、仮引数、処理を書きます。','function','console','const','typeof'),
  B('function full(first, last) { return first + last; }\nconsole.log(full("青", "木"));','二つの文字列をつないで返すので「青木」と表示されます。','青木','木青','firstlast','undefined'),
  C('add の第2引数を b として受け取ります。','function add(a, ____) { return a + b; }','呼び出し元の第2引数が、関数内の仮引数 b に入ります。','b','a','return','add'),
  D('double の計算結果を result に入れたいです。代入の右辺をどう直しますか？','function double(n) { return n * 2; }\nconst result = double;','関数名だけでは関数そのものです。引数を括弧で渡すと呼び出せます。','double(4)','double','"double(4)"','typeof double'),
  E('function minutes(hours) { return hours * 60; }\nconst result = minutes(2);','hours に 2 が渡り、2 × 60 で 120 が返ります。','2時間を分に変換する','2分を秒に変換する','60分を時間に変換する','2を60で割る'),
  A('値を渡さない場合に使う初期値を、仮引数へ指定する文はどれですか？','function greet(name = "ゲスト") と書くと、引数がない場合や undefined の場合に既定値を使います。','function greet(name = "ゲスト") {}','function greet("ゲスト") {}','function greet(name === "ゲスト") {}','function greet(name: "ゲスト") {}'),
  B('function rate(value = 10) { return value; }\nconsole.log(rate());','引数が指定されていないので既定の 10 が使われます。','10','undefined','0','null'),
  C('税込価格を計算するとき、関数に 200 と 20 を渡します。','function total(price, tax) { return price + tax; }\nconst result = ____;','関数名の後の括弧で、引数を順番どおりに渡します。','total(200, 20)','total(200)','total','"total(200, 20)"'),
  D('呼び出すたびに独立して計算したいです。関数内で計算する式はどれですか？','let total = 0;\nfunction sum(a, b) { total += a + b; return total; }','外にある total へ結果を累積すると前の呼び出しに影響されます。引数だけを使って計算できます。','return a + b;','return total + a + b;','return total += a + b;','return total;'),
  E('function isLong(text) { return text.length >= 5; }','text の文字数と 5 を比較して、真偽値を返します。','文字数が5以上かを判定する','文字列を5文字に切り詰める','文字列の長さをそのまま返す','5文字目を返す'),
]);
add(2, 'arrow-functions', [
  A('アロー関数で、引数と本体をつなぐ記号はどれですか？','=> の左に仮引数、右に返す式または処理を書きます。','=>','>=','->','==='),
  B('const triple = n => n * 3;\nconsole.log(triple(5));','波括弧を使わない式の本体はその式の値を返します。5を3倍して15です。','15','5','8','undefined'),
  C('二つの仮引数を受け取るアロー関数にします。','const sum = ____ => a + b;','仮引数が複数あるときは括弧の中でコンマによって区切ります。','(a, b)','a, b','[a, b]','{a, b}'),
  D('undefined が返ります。関数本体をどう直しますか？','const next = n => { n + 1; };','波括弧で囲った本体では return が必要です。','{ return n + 1; }','{ n + 1; }','{ console.log(n + 1); }','{ return n; }'),
  E('const salePrice = price => price - 100;','渡された price から 100 を引いた数値を返すアロー関数です。','価格から100を引いた値を返す関数を作る','価格を100に固定する','価格を画面に表示する','元の価格に100を足す関数を作る'),
  A('アロー関数を引数なしで定義するとき、=> の左側はどう書きますか？','引数がない場合は空の括弧 () を置きます。','()','[]','=>','< >'),
  B('const makeItem = name => ({ name, active: true });\nconsole.log(makeItem("ペン").active);','括弧内のオブジェクトを戻り値にしています。active の値は true です。','true','false','ペン','undefined'),
  C('アロー関数からオブジェクトを直接返します。右辺はどれですか？','const record = value => ____;','({ value }) と丸括弧で囲むと、中身をブロックではなくオブジェクトの式として読み取ります。','({ value })','{ value }','[value]','value'),
  D('二つの引数を掛けた結果を返すには、どの行にしますか？','const multiply = a, b => a * b;','仮引数の a と b を丸括弧で囲みます。','const multiply = (a, b) => a * b;','const multiply = a => a * b;','const multiply = (a, b) >= a * b;','const multiply = (a, b) => { a * b; };'),
  E('const available = item => item.stock > 0;\nconst visible = products.filter(available);','在庫が正の数かを調べる関数を filter() へ渡しています。','在庫がある商品を配列に集める','最初の商品だけを取り出す','全商品の在庫数を増やす','在庫の合計を計算する'),
]);
add(2, 'length', [
  A('要素が詰まった通常の配列で length は何を示しますか？','通常は要素の個数です。添字は 0 から始まるので最後の添字は length - 1 です。','配列の要素数','配列の最後の値','配列の最初の添字','すべての要素の合計'),
  B('const text = "JavaScript";\nconsole.log(text.length);','この文字列は J から t までの10文字です。','10','9','11','undefined'),
  C('空の配列かどうかを確かめます。','const isEmpty = items.____ === 0;','length が 0 なら、配列内に要素がありません。','length','size','count','index'),
  D('最後の項目を取得したいです。添字式を修正します。','const list = ["昼", "夜"];\nconst last = list[list.length];','添字は 0 から始まります。長さ 2 の最後の添字は 1 です。','list.length - 1','list.length','list.length + 1','list[0]'),
  E('if (tags.length > 3) {\n  console.log("タグが多い");\n}','配列 tags の要素数が 4 以上なら、メッセージが表示されます。','タグが3件を超える場合に通知する','タグが3件以上なら通知する','開始直後に常に通知する','タグの文字数が3を超えるか測る'),
  A('length を使うとき、配列や文字列では括弧が必要ですか？','length はプロパティです。関数を呼び出すときの () は使いません。','不要。list.length と書く','必要。list.length() と書く','文字列の場合だけ必要','配列の場合だけ必要'),
  B('const items = ["青", "赤"];\nitems.push("黄");\nconsole.log(items.length);','push() で要素が一つ増え、length が 3 になります。','3','2','1','黄'),
  C('最大20文字まで入力できるよう判定します。','const valid = name.length ____ 20;','20文字も有効にするため、「以下」の <= を使います。','<=','<','>=','>'),
  D('TypeError の原因を直して要素数を読みます。どの行にしますか？','const count = tags.length();','length は数値を持つプロパティです。関数のようには呼び出せません。','const count = tags.length;','const count = tags.size;','const count = tags.length();','const count = tags.len();'),
  E('const summary = values.length === 0 ? "空" : "記録あり";','要素数が0の場合と、それ以外の場合で別の文字列を選びます。','空の配列かどうかで表示文言を選ぶ','配列に「空」を追加する','配列の値を0に置き換える','配列の先頭の文字数を表示する'),
]);
add(2, 'push', [
  A('push() は配列のどこへ要素を追加しますか？','push() は元の配列の末尾へ要素を加えます。','末尾','先頭','毎回真ん中','添字1の要素と置き換える'),
  B('const list = ["青"];\nlist.push("白");\nconsole.log(list.join(","));','配列の末尾に「白」を加えた状態で、コンマ区切りにします。','青,白','白,青','白','青'),
  C('tasks に新しいタスクを末尾へ追加します。','tasks.____({ title: "読書" });','push() で配列の末尾へオブジェクトを一つ追加できます。','push','pop','find','filter'),
  D('list を配列のまま保持したいです。2行目はどれですか？','let list = ["a"];\nlist = list.push("b");','push() は元配列を変え、戻り値は新しい長さです。戻り値を list に代入すると数値になります。','list.push("b");','list = list.push("b");','list = list.length;','list = "b";'),
  E('const history = [5];\nhistory.push(8, 9);','push() に複数の引数を渡すと、順に末尾へ追加できます。','記録の末尾に8点と9点を加える','記録の先頭に8点と9点を加える','5を8と9に置き換える','8と9の合計を追加する'),
  A('push() の戻り値は何ですか？','元の配列を変更して、追加後の配列の長さを数値として返します。','追加後の配列の長さ','追加前の配列の長さ','追加した最後の要素','配列そのもの'),
  B('const list = [10, 20];\nconsole.log(list.push(30, 40));','二つ追加して、長さは 2 から 4 になります。表示している値は push() の戻り値です。','4','2','30','40'),
  C('list の後ろへ添字順に 7 と 8 を加えます。','list.push(____);','各値を別の引数として渡すと、7 と 8 が別々の要素になります。','7, 8','[7, 8]','"7, 8"','7 + 8'),
  D('最後の2要素を「青」「黄」にしたいです。2行目をどう直しますか？','const colors = ["赤"];\ncolors.push(["青", "黄"]);','配列を1引数として渡すと入れ子になります。二つの文字列を別の引数として渡します。','colors.push("青", "黄");','colors.push(["青", "黄"]);','colors.push("青, 黄");','colors.push("黄", "青");'),
  E('const names = [];\nconst size = names.push("アキ");','names には名前が追加され、size には追加後の長さ 1 が入ります。','名前を追加し、新しい要素数を保存する','名前を追加し、追加前の要素数を保存する','名前を追加せず真偽値を保存する','名前の文字数を保存する'),
]);
add(2, 'splice', [
  A('splice(1, 2) の二つ目の引数 2 は何を表しますか？','第1引数が開始位置、第2引数が削除する要素数です。','削除する要素数','配列の最後から数えた位置','新しい配列の長さ','追加する値'),
  B('const a = ["A", "B", "C", "D"];\na.splice(1, 2);\nconsole.log(a.join(","));','添字1の B から2つを除くと、A と D が残ります。','A,D','B,C','A,B','C,D'),
  C('リストの添字 2 にある要素だけを削除します。','list.splice(2, ____);','第2引数を 1 にすると、開始位置から1要素だけ削除します。','1','2','0','list.length'),
  D('既存の要素を削除せず、先頭の直後へ要素を追加します。第2引数はどれですか？','const items = ["青", "黄"];\nitems.splice(1, 1, "赤");','削除数 1 では添字1の「黄」を取り除きます。数を 0 にすれば挿入だけになります。','0','1','2','items.length'),
  E('const names = ["アキ", "ハル", "ナツ"];\nnames.splice(1, 1, "フユ");','添字1から1つを削除し、その場所に「フユ」を加えます。','ハルをフユに置き換える','ハルの前にフユを加えるだけ','フユを最後に加える','アキとナツを削除する'),
  A('splice() が返す配列には何が入りますか？','splice() は元の配列を変更し、取り除いた要素を戻り値の配列に入れます。','削除された要素','変更後の元の配列すべて','追加した要素のみ','配列の長さ'),
  B('const values = [10, 20, 30];\nconst removed = values.splice(0, 1);\nconsole.log(removed[0]);','先頭の 10 が削除されて、戻り値の配列の最初の要素になります。','10','20','30','undefined'),
  C('添字1に "B" を挿入します。削除は行いません。','const values = ["A", "C"];\nvalues.splice(1, ____, "B");','第2引数に 0 を渡すと、その位置の要素を残したまま追加できます。','0','1','2','values.length'),
  D('「青」を消さないまま最初の一要素の別配列が欲しいです。どの式に直しますか？','const colors = ["青", "赤"];\nconst first = colors.splice(0, 1);','破壊的に削除する splice() の代わりに、slice() で元を変更せず範囲をコピーします。','colors.slice(0, 1)','colors.splice(0, 1)','colors.slice(1)','colors.splice(0, 0)'),
  E('const list = ["A", "B", "C"];\nconst skipped = list.splice(1);','削除数を省くと、開始位置から末尾までを削除します。削除した B と C が skipped に入ります。','2番目以降を削除し、削除した要素を保存する','先頭のAだけ削除する','1要素だけ削除する','元の配列を保って2番目以降をコピーする'),
]);

add(3, 'local-storage', [
  A('同じブラウザでページを閉じて開き直しても残せる保存先はどれですか？','localStorage はそのブラウザのそのサイトに文字列を保存します。閲覧データを削除すると消えることがあります。','localStorage','関数内の変数','console.log','通常の HTML 属性'),
  B('localStorage.setItem("lesson-demo-level", "2");\nconsole.log(typeof localStorage.getItem("lesson-demo-level"));','localStorage の値は文字列です。数字に見える "2" も文字列として取得します。','string','number','object','undefined'),
  C('テーマ設定を theme というキーで保存します。','localStorage.____("theme", "dark");','setItem() の第1引数はキー、第2引数は保存する値です。','setItem','getItem','removeItem','clear'),
  D('使わなくなった theme 設定だけを削除したいです。どの行にしますか？','localStorage.clear();','clear() はそのサイトの全項目を消します。removeItem() にキーを指定すると個別に削除できます。','localStorage.removeItem("theme");','localStorage.clear();','localStorage.getItem("theme");','localStorage.setItem("theme", "");'),
  E('const selected = localStorage.getItem("theme") ?? "light";','キーがない場合 getItem() は null を返します。その場合だけ "light" を使います。','保存したテーマを読み、なければ light にする','常に light を保存する','theme というキーを削除する','保存した値を常に小文字にする'),
  A('localStorage のキーが存在しないとき、getItem() は何を返しますか？','getItem() の未登録キーに対する戻り値は null です。空文字列は実際に保存できる値です。','null','undefined','false','空文字列'),
  B('localStorage.setItem("lesson-demo-name", "青");\nlocalStorage.removeItem("lesson-demo-name");\nconsole.log(localStorage.getItem("lesson-demo-name") === null);','設定したキーを removeItem() で削除しました。取得結果は null なので厳密比較は真です。','true','false','青','undefined'),
  C('保存した文字列のテーマを読み込みます。','const mode = localStorage.____("theme");','getItem() はキーで保存値を取得します。','getItem','setItem','removeItem','clear'),
  D('名前を name キーで保存したいです。どの行に直しますか？','const name = "ソラ";\nlocalStorage.setItem(name, "name");','先にキー "name"、次に変数 name の中身を渡します。','localStorage.setItem("name", name);','localStorage.setItem(name, "name");','localStorage.getItem("name", name);','localStorage.setItem("name", "name");'),
  E('localStorage.setItem("points", "5");\nlocalStorage.setItem("points", "6");','同じキーの setItem() は既存の値を新しい値で置き換えます。','points の保存値を5から6に更新する','5と6をつないで56を保存する','同じキーで二つの記録を保持する','最初に保存した5だけが残る'),
]);
add(3, 'dom', [
  A('DOM はブラウザ内の何を表しますか？','HTML の要素を親子関係のあるオブジェクトとして表し、JavaScript で読み書きできるようにします。','ページの文書構造','保存されたパスワード一覧','ファイルの圧縮形式','JavaScript の型の一覧'),
  B('const p = document.createElement("p");\np.textContent = "こんにちは";\nconsole.log(p.textContent);','生成した p 要素のテキストを設定し、同じプロパティを読んでいます。','こんにちは','p','null','undefined'),
  C('JavaScript で新しい li 要素を作ります。','const item = document.____("li");','createElement() で要素を作成できます。ページに表示するには別途挿入します。','createElement','getElementById','querySelector','addEventListener'),
  D('利用者が入力した文字を HTML として解釈せずに表示します。どの行にしますか？','output.innerHTML = userText;','textContent はタグに見える入力もテキストとして扱います。','output.textContent = userText;','output.innerHTML = userText;','output.outerHTML = userText;','output.id = userText;'),
  E('const li = document.createElement("li");\nli.textContent = "復習";\nlist.append(li);','li を作って文字を設定した後、list の末尾へ子要素として入れます。','リストの末尾に「復習」という項目を加える','既存のリスト項目をすべて置き換える','リストの文字数を数える','li を作るだけでリストへ入れない'),
  A('既存の要素を選び、テキストだけを書き換えるプロパティはどれですか？','textContent に文字を代入すると、HTML タグとして解釈せずに表示できます。','textContent','classList','style','id'),
  B('const box = document.createElement("div");\nbox.classList.add("active");\nconsole.log(box.classList.contains("active"));','クラスの一覧に "active" を追加したので、含まれるかの確認は true です。','true','false','active','undefined'),
  C('作った要素を container の末尾に追加します。','container.____(item);','append() は受け取った要素を親要素の子として末尾に入れます。','append','remove','contains','match'),
  D('id や他のクラスを変えずに active クラスだけ外します。どの行にしますか？','item.classList.add("active");','classList.remove() は指定されたクラスだけをクラス一覧から外します。','item.classList.remove("active");','item.classList.contains("active");','item.remove();','item.id = "";'),
  E('const panel = document.createElement("section");\npanel.hidden = true;','hidden を true にしているので、DOM に挿入しても通常は表示されません。','非表示に設定した section 要素を作る','既存の section 要素をすべて表示する','section の内容を文字に変換する','すでにある section をDOMから削除する'),
]);
add(3, 'get-element-by-id', [
  A('id が "score" の要素を取得する呼び出しはどれですか？','getElementById() の引数には ID の文字列を書きます。セレクタの # は不要です。','document.getElementById("score")','document.getElementById("#score")','document.createElement("score")','document.getElementById(".score")'),
  B('const page = document.implementation.createHTMLDocument();\npage.body.innerHTML = \'<p id="result">満点</p>\';\nconsole.log(page.getElementById("result").textContent);','id が result の要素を探し、その中のテキストを読みます。','満点','result','p','null'),
  C('ID を使って button 変数にボタンを取得します。','const button = document.____("send");','ID が send の要素を getElementById() で取得できます。','getElementById','createElement','querySelectorAll','addEventListener'),
  D('HTML の id="game-score" に対応させるにはどう直しますか？','const score = document.getElementById("#game-score");','# は CSS セレクタの書き方です。このメソッドにはIDの値そのものを渡します。','document.getElementById("game-score")','document.getElementById("#game-score")','document.getElementById(".game-score")','document.getElementById("Game-Score")'),
  E('const heading = document.getElementById("title");\nif (heading) heading.textContent = "結果";','要素が存在するときだけ文字を変更します。存在しない場合は if の中を実行しません。','title の要素が見つかれば文字を「結果」にする','title という要素を新たに作る','すべての見出しを「結果」にする','見つからないときだけ「結果」を保存する'),
  A('getElementById() で指定した ID が見つからないとき、戻り値は何ですか？','見つからない場合は null です。textContent などを使う前に存在を確認できます。','null','undefined','空配列 []','false'),
  B('const page = document.implementation.createHTMLDocument();\nconsole.log(page.getElementById("missing") === null);','この新しく作った文書には missing の要素がありません。取得結果は null です。','true','false','missing','undefined'),
  C('変数 elementId に入った ID を使います。','const elementId = "score";\nconst result = document.getElementById(____);','変数の値 "score" を渡すので、変数名を引用符で囲みません。','elementId','"elementId"','"#score"','document'),
  D('要素がないページでもエラーを起こさず更新します。2行目はどれですか？','const result = document.getElementById("result");\nresult.textContent = "完了";','ない場合は result が null です。オブジェクトがある場合だけ更新するようにします。','if (result) result.textContent = "完了";','if (!result) result.textContent = "完了";','result.textContent = "完了";','result.id = "完了";'),
  E('const name = document.getElementById("name-input").value;','要素が入力欄として存在するとき、その時点で入力されている value を読みます。','ID が name-input の入力欄の値を読み取る','入力欄に name-input と入力する','入力欄を新しく作る','入力欄の ID を削除する'),
]);
add(3, 'query-selector', [
  A('querySelector() の引数には何を書きますか？','CSS セレクタで探し方を指定します。クラスなら .name、ID なら #name などです。','CSS セレクタ','関数の戻り値の型名','JavaScript の変数宣言','HTML ファイルの保存先'),
  B('const area = document.createElement("div");\narea.innerHTML = \'<p class="tag">A</p><p class="tag">B</p>\';\nconsole.log(area.querySelector(".tag").textContent);','一致する最初の要素だけが返るので、テキストは A です。','A','B','A と B','null'),
  C('class が active の最初の要素を取得します。','const item = document.querySelector(____);','クラスのセレクタは先頭にドットを付けます。','".active"','"#active"','"active"','"class=active"'),
  D('ID が score の要素を取得したいです。引数はどれですか？','const el = document.querySelector("score");','"score" はタグ名として検索されます。ID の CSS セレクタには # を付けます。','"#score"','".score"','"score"','"id=score"'),
  E('const active = panel.querySelector("button.active");','panel の中で、class が active の button 要素のうち最初のものを探します。','パネル内にある最初の active なボタンを探す','ページ全体にある全ボタンを取得する','すべてのパネルを非表示にする','active というタグだけを探す'),
  A('条件に合う全要素を取得するにはどれを使いますか？','querySelectorAll() はすべての一致を NodeList として返し、querySelector() は最初の一致を返します。','querySelectorAll()','querySelector()','getElementById()','createElement()'),
  B('const box = document.createElement("div");\nbox.innerHTML = "<button>送信</button>";\nconsole.log(box.querySelector("a") === null);','box の中に a 要素はありません。一致しない場合の戻り値は null です。','true','false','送信','undefined'),
  C('nav 要素の中にあるすべての a 要素を取得します。','const links = document.____("nav a");','querySelectorAll() でセレクタに一致するすべての要素を取得します。','querySelectorAll','querySelector','getElementById','createElement'),
  D('見つからない場合にも安全に動作させます。2行目はどれですか？','const first = document.querySelector(".message");\nfirst.hidden = false;','querySelector() は見つからないと null です。存在するときだけ hidden を変更します。','if (first) first.hidden = false;','if (!first) first.hidden = false;','first.hidden = false;','first.length = 1;'),
  E('const link = document.querySelector("nav a");','空白のセレクタは子孫を表します。nav の中で最初に見つかった a 要素が選ばれます。','ナビゲーション内で最初に見つかったリンクを取得する','すべての nav とすべての a を取得する','ナビゲーションの直後にあるリンクを取得する','リンクの数を取得する'),
]);
add(3, 'event-listener', [
  A('addEventListener() の最初の引数には通常何を指定しますか？','最初に監視するイベントの種類、次にそのイベントが起きた時に実行する関数を渡します。','click などのイベント名','ボタンの幅','実行した関数の結果','イベントを登録する回数'),
  B('const target = new EventTarget();\nlet count = 0;\ntarget.addEventListener("study", () => { count++; });\ntarget.dispatchEvent(new Event("study"));\nconsole.log(count);','イベントを一度発生させたので、登録した処理が一度実行されます。','1','0','2','undefined'),
  C('クリックしたときに save を実行するよう登録します。','button.addEventListener(____, save);','イベント名は文字列の "click" です。関数 save をそのまま登録します。','"click"','"onclick"','"change"','"submit"'),
  D('登録しただけで save が動きます。クリック時に動くようにするにはどう直しますか？','button.addEventListener("click", save());','save() はその場で関数を呼び出します。関数そのものを渡すには括弧を省きます。','button.addEventListener("click", save);','button.addEventListener("click", save());','button.addEventListener("click", "save");','button.addEventListener("onclick", save());'),
  E('input.addEventListener("input", () => {\n  preview.textContent = input.value;\n});','入力欄の値が操作で変わるたびに最新の value を取得し、プレビューを更新します。','文字入力に合わせ、プレビューを更新する','ページを開いたときだけプレビューを更新する','プレビューをクリックすると入力欄を空にする','入力内容をブラウザに保存する'),
  A('登録したイベントリスナーを解除するとき、一般に必要なのは何ですか？','イベント名と登録時と同じ関数を removeEventListener() に渡します。登録時に capture を指定した場合は同じ設定が必要です。','登録時と同じ種類・関数を指定する','同じ内容で別に定義した新しい関数にする','関数を一度呼び出して結果を渡す','ID の先頭へ # を追加する'),
  B('const target = new EventTarget();\nlet n = 0;\nconst add = () => { n++; };\ntarget.addEventListener("tick", add);\ntarget.removeEventListener("tick", add);\ntarget.dispatchEvent(new Event("tick"));\nconsole.log(n);','同じ関数を使って解除した後でイベントを発生させているので、n は増えません。','0','1','2','undefined'),
  C('キーボードのキーを押したときに反応するイベントを登録します。','document.addEventListener(____, handleKey);','キーを押したときは keydown イベントが発生します。','"keydown"','"keyup"','"input"','"click"'),
  D('フォームを送信すると通常のページ遷移が起きます。これを防ぐ行はどれですか？','form.addEventListener("submit", event => {\n  save();\n});','submit イベントの既定の動作は、ハンドラ内の preventDefault() で取り消せます。','event.preventDefault();','event.stopPropagation();','form.reset();','event.target.click();'),
  E('button.addEventListener("click", celebrate, { once: true });','once: true を付けると、一度呼び出された後にこのリスナーが解除されます。','最初のクリックでだけ celebrate を実行する','ボタンを押すたびに celebrate を実行する','登録時にただちに celebrate を実行する','二回目のクリックから celebrate を実行する'),
]);
add(3, 'buttons', [
  A('フォームの中で、送信をせずに操作だけを行うボタンにはどの属性を付けますか？','フォーム内の button は type を省くと通常は送信用です。type="button" と明記すると普通のボタンになります。','type="button"','type="submit"','type="reset"','value="button"'),
  B('const button = document.createElement("button");\nbutton.disabled = true;\nlet count = 0;\nbutton.addEventListener("click", () => { count++; });\nbutton.click();\nconsole.log(count);','disabled が真の button では click() によるクリックが起きないので、値は増えません。','0','1','true','undefined'),
  C('処理中にボタンを操作できないようにします。','saveButton.____ = true;','disabled プロパティを true にすると、押せない状態になります。','disabled','checked','value','textContent'),
  D('詳細を開くだけのボタンがフォームを送信します。タグをどれに直しますか？','<form>\n  <button id="details">詳細</button>\n</form>','type を省略したフォーム内ボタンは通常は送信ボタンです。type="button" で送信を防ぎます。','<button type="button" id="details">詳細</button>','<button type="submit" id="details">詳細</button>','<button id="details" value="button">詳細</button>','<button type="reset" id="details">詳細</button>'),
  E('toggle.addEventListener("click", () => {\n  panel.hidden = !panel.hidden;\n});','hidden の真偽を反転させるので、表示中なら隠し、非表示なら表示します。','クリックのたびに表示と非表示を切り替える','毎回パネルを隠す','毎回パネルを表示する','クリックするとボタンだけが消える'),
  A('disabled 属性を付けたボタンは、一般にどうなりますか？','利用者がボタンを操作できない状態です。JavaScriptで disabled を false にすると戻せます。','利用者がボタンを操作できない','ボタンがその場でDOMから消える','フォームを必ず送信する','ラベルだけが非表示になる'),
  B('const button = document.createElement("button");\nbutton.textContent = "開始";\nbutton.textContent = "再開";\nconsole.log(button.textContent);','2回目の代入でテキストが上書きされるため「再開」が読み取れます。','再開','開始','開始再開','undefined'),
  C('再びクリックできるようにします。','saveButton.disabled = ____;','disabled に false を代入するとボタンを有効に戻せます。','false','true','"false"','"enabled"'),
  D('処理が成功しても失敗してもボタンを再度押せるようにします。どのブロックに置きますか？','button.disabled = true;\ntry {\n  save();\n} catch (error) {\n  showError(error);\n}','finally ブロックは成功時にも例外時にも実行されるので、状態を戻す処理に使えます。','finally { button.disabled = false; }','catch の中だけに button.disabled = false を置く','try の save() 後だけに button.disabled = false を置く','どこにも戻す処理を置かない'),
  E('resetButton.addEventListener("click", () => {\n  input.value = "";\n  input.focus();\n});','input.value に空文字列を入れ、focus() でその入力欄に入力位置を戻します。','クリックで入力内容を空にし、入力欄へカーソルを戻す','リセットボタン自体のラベルを空にする','入力欄をDOMから消す','入力内容を保存し、次の項目へ進む'),
]);
add(3, 'save-load', [
  A('オブジェクトを localStorage に保存し元の構造で読む順序はどれですか？','保存時は stringify() で文字列化し、読み込んだ後に parse() で値へ戻します。','保存時に stringify、読込時に parse','保存時に parse、読込時に stringify','保存も読込も parse','保存も読込も stringify'),
  B('localStorage.setItem("lesson-demo-list", JSON.stringify([3, 5]));\nconst saved = JSON.parse(localStorage.getItem("lesson-demo-list"));\nconsole.log(saved[1]);','読み込んだ文字列を配列に変換し、添字1で二つ目の 5 を取り出します。','5','3','[3,5]','undefined'),
  C('保存データがまだない場合に空配列を使います。','const raw = localStorage.getItem("notes");\nconst notes = raw === null ? [] : JSON.____(raw);','すでに保存されている文字列がある場合は、parse() を使って配列へ戻します。','parse','stringify','toString','string'),
  D('保存では notes というキーを使っています。正しく読むには括弧をどう直しますか？','const raw = localStorage.getItem("note");','キーは完全に一致する必要があります。保存時と同じ "notes" を使います。','"notes"','"note"','"NOTES"','"save-notes"'),
  E('const payload = JSON.stringify({ version: 1, records });\nlocalStorage.setItem("history", payload);','履歴データとその版番号を一つの JSON にまとめて保存しています。','履歴に形式の版番号を付けて保存する','版が 1 のときだけ records を削除する','保存した履歴をダウンロードする','history を空にする'),
  A('以前とは違う形式のデータを将来受け取るため、保存データに何を入れると判定しやすいですか？','スキーマの版番号を記録すると、どの形式で保存されたかを読み込み時に判断できます。','データ形式の版番号','画面の背景色だけ','現在のスクロール位置','変数名の一覧'),
  B('const stored = \'{"version":2,"list":["読書"]}\';\nconst restored = JSON.parse(stored);\nconsole.log(restored.version);','JSON の version が数値 2 なので、復元したオブジェクトから 2 を取得できます。','2','1','読書','undefined'),
  C('最新の list を以前と同じキーで保存します。','localStorage.setItem("list", ____);','保存する配列を JSON にすると、読み込み時に要素の境目や型を復元できます。','JSON.stringify(list)','list.length','JSON.parse(list)','String(list.length)'),
  D('有効な JSON でも配列とは限りません。配列だけ受け入れる条件はどれですか？','const data = JSON.parse(raw);\nif (____) useRecords(data);','JSON の例として {} や数値も有効です。Array.isArray() で配列かを確認できます。','Array.isArray(data)','typeof data === "object"','Boolean(data)','typeof data === "string"'),
  E('const raw = localStorage.getItem("list");\nconst list = raw === null ? [] : JSON.parse(raw);','キーがなければ空配列を用意し、存在すれば内容を解析します。壊れた JSON への対応には別途例外処理が必要です。','保存がなければ空の一覧、あれば保存内容を使う','保存済み一覧を必ず空で上書きする','一覧を表示してから自動保存する','有効でない JSON を自動修復する'),
]);
add(3, 'try-catch', [
  A('例外が起きたときに代わりの処理を書く場所はどこですか？','try 節の実行中に投げられた例外は、対応する catch 節で扱えます。','catch ブロック','try の引数','else ブロック','console オブジェクト'),
  B('try {\n  throw new Error("読み込み失敗");\n} catch (error) {\n  console.log(error.message);\n}','throw で catch に移り、メッセージの文字列を表示します。','読み込み失敗','Error','undefined','何も表示しない'),
  C('JSON の解析に失敗した場合も処理を継続します。','try {\n  data = JSON.parse(raw);\n} ____ (error) {\n  data = [];\n}','解析が例外を投げると catch が実行され、既定の空配列に切り替えます。','catch','try','else','finally'),
  D('解析失敗時には error の内容を出したいです。catch の前半をどう直しますか？','try {\n  JSON.parse(raw);\n} catch {\n  console.log(error.message);\n}','catch の括弧内で例外を error として受け取ります。','catch (error) {','catch {','finally (error) {','catch (message) {'),
  E('try {\n  result = JSON.parse(raw);\n} catch {\n  showMessage("読み込めませんでした");\n}','解析に成功すれば result が更新されます。失敗した場合にだけ説明を表示します。','JSON を読み取り、失敗したらメッセージを表示する','必ず解析に失敗するようにする','結果を常に保存する','失敗した場合に同じ解析を繰り返す'),
  A('例外の有無に関係なく後片付けをしたいとき、どのブロックに書きますか？','finally ブロックは try や catch を抜ける際に実行されるので、後片付けに向いています。','finally','catch','else','try の一番目の行'),
  B('let result = "開始";\ntry {\n  result = "作業";\n} finally {\n  result += "終了";\n}\nconsole.log(result);','例外が起きなくても finally に進み、result の文字列の後ろに「終了」を付けます。','作業終了','作業','開始終了','終了'),
  C('読み込みの成否にかかわらずローディングを止めます。','try {\n  load();\n} ____ {\n  loading = false;\n}','finally は成功時・例外時に実行されます。この例では例外自体は呼び出し元へ伝わります。','finally','catch','else','throw'),
  D('エラーになっても後で画面に説明できるよう、catch の中で何をしますか？','try {\n  readData();\n} catch (error) {\n  // ここに処理を入れる\n}','利用者向けに何に失敗したかを伝えられると、原因の把握や再試行につながります。','showMessage("データを読み込めませんでした");','showMessage("読み込みが成功しました");','readData();','return error === null;'),
  E('try {\n  save();\n} finally {\n  button.disabled = false;\n}','save() が成功しても例外を投げても、後処理でボタンを使える状態にします。','保存を試し、成否に関わらずボタンを有効にする','成功したときだけボタンを有効にする','例外をすべて握りつぶして保存成功とする','保存前にボタンを無効にする'),
]);
add(3, 'error-handling', [
  A('不正な入力で処理を止め、呼び出し元に例外を伝える文はどれですか？','throw は現在の処理を中断して、例外を呼び出し元や catch に伝えます。','throw new Error("不正な入力");','console.log("不正な入力");','return true;','const error = "不正な入力";'),
  B('const issue = new Error("数値を入力してください");\nconsole.log(issue.message);','Error の message には作成時に渡した説明の文字列が入ります。','数値を入力してください','Error','null','undefined'),
  C('数量が0より小さい場合に、呼び出し元へ例外を投げます。','if (quantity < 0) ____ new Error("数量が負です");','throw は例外を投げます。catch がなければその呼び出しは途中で終了します。','throw','return','const','catch'),
  D('空文字列だけを拒否し、残りは nextStep に渡します。どう直しますか？','if (name !== "") throw new Error("名前がありません");\nnextStep(name);','!== だと名前が入力済みのときに例外になります。空文字列との一致を調べましょう。','if (name === "") throw new Error("名前がありません");','if (name) throw new Error("名前がありません");','if (name.length > 0) throw new Error("名前がありません");','if (name !== "") throw new Error("名前がありません");'),
  E('if (!Number.isFinite(price)) {\n  throw new Error("価格は数値で入力してください");\n}','price が有限の数値でなければ例外になります。数値に見える文字列も通りません。','有限の数値以外の価格を拒否する','価格が0より大きい場合に必ず拒否する','価格を文字列に変換する','価格を自動的に正の整数に丸める'),
  A('「x is not defined」と出たとき、まず確認したいのは何ですか？','参照した名前が使える範囲で宣言されているか、大文字小文字を含めて綴りが正しいか確かめます。','変数 x の宣言と綴り','画面の色と余白','キーボードの接続','コードの総行数'),
  B('try {\n  JSON.parse("{invalid}");\n} catch (error) {\n  console.log(error instanceof SyntaxError);\n}','不正な JSON を解析したので SyntaxError が発生します。catch でその型を確認すると true です。','true','false','invalid','undefined'),
  C('変換できなかった結果 n を検出します。','const n = Number("青");\nconst invalid = Number.____(n);','数値変換に失敗すると NaN になります。Number.isNaN() でその値かどうかを確認します。','isNaN','isFinite','isInteger','parseInt'),
  D('input が null の場合は ""、それ以外は空白を除いた文字列を返します。式はどれですか？','const cleaned = input.trim();','null に対してメソッドは呼び出せません。?. で呼び出しを省略し、?? で代替値を選べます。','input?.trim() ?? ""','input.trim() ?? ""','String(input).trim()','input.trim || ""'),
  E('if (!Array.isArray(records)) {\n  throw new Error("配列が必要です");\n}','入力の型を確認し、想定と違った場合にわかるようエラーを投げています。','配列以外を受け取ったときに例外を投げる','全ての配列の要素型までチェックする','値を必ず配列に変換する','空配列だけを禁止する'),
]);
add(3, 'debugging', [
  A('処理の途中で止めて変数の中身を調べる、開発者ツールの機能はどれですか？','ブレークポイントを指定すると、実行がその位置に到達したときに一時停止できます。','ブレークポイント','ページの翻訳','ダウンロード履歴','シークレットウィンドウ'),
  B('const raw = "2";\nconst count = Number(raw);\nconsole.log(typeof raw + " → " + typeof count);','変換前の raw は文字列で、変換後の count は数値です。','string → number','number → string','string → string','2 → 2'),
  C('コンソールで値とその型を確かめます。','console.log("age:", age, ____ age);','typeof を使うと値の型を示す文字列を得られます。','typeof','return','let','const'),
  D('一覧の最後を取り出せないバグです。どの式を試しますか？','const values = [10, 20];\nconst last = values[values.length];','配列の最後の添字は length - 1 です。デバッグ時に length と添字の両方を見ると理由がわかります。','values[values.length - 1]','values[values.length]','values[values.length + 1]','values[-1]'),
  E('console.log("変換前", raw);\nconst amount = Number(raw);\nconsole.log("変換後", amount);','ラベル付きのログに変換前と変換後の値を出し、どこで期待とずれたかを確かめます。','変換前後の値をコンソールで確認する','入力値を元に戻す','数値への変換を二度実行する','値をファイルに保存する'),
  A('バグの報告を他の人が再現しやすくする情報は何ですか？','操作手順、入力した値、期待した結果と実際の結果を伝えると、原因を探しやすくなります。','再現手順と期待・実際の結果','使っているPCの壁紙','ファイルの行数だけ','「動かない」という一言だけ'),
  B('const points = [2, 7, 5];\nconst index = points.indexOf(7);\nconsole.log("index=" + index);','7 は配列の2番目なので添字は 1 です。ラベルを付けて表示しています。','index=1','index=2','index=7','index=-1'),
  C('開発者ツールを開いているとき、この行で一時停止できる文を使います。','const next = score + 1;\n____;\nshow(next);','debugger 文は、デバッガーが利用できる状態なら実行を一時停止します。','debugger','break','continue','return'),
  D('定義済みの firstName の値を確かめたいです。どの行に直しますか？','const firstName = "タロウ";\nconsole.log(firstname);','JavaScript は大文字と小文字を区別します。宣言と一致する firstName を使います。','console.log(firstName);','console.log(firstname);','console.log("firstName");','console.log(FIRSTNAME);'),
  E('const found = items.find(item => item.id === selectedId);\nconsole.log({ selectedId, found });','オブジェクトとして選択IDと検索結果を一緒に表示し、探した条件と結果を確認しています。','検索に使ったIDと見つかった項目を確認する','見つかった項目の ID を書き換える','ログを送信してサーバーに保存する','一致した項目を全部画面に表示する'),
]);
add(3, 'html-js', [
  A('HTML から外部の main.js を読み込む正しい例はどれですか？','JavaScript ファイルは script 要素の src 属性に指定します。','<script src="main.js"></script>','<link href="main.js">','<script href="main.js"></script>','<main src="main.js"></main>'),
  B('const page = document.implementation.createHTMLDocument();\npage.body.innerHTML = \'<button id="start">開始</button>\';\nconst button = page.querySelector("#start");\nconsole.log(button.tagName);','ID で選んだ要素は HTML の button です。HTML の要素名を tagName で読むと大文字になります。','BUTTON','button','start','開始'),
  C('HTML の解析後に外部の通常スクリプトを実行します。','<script src="app.js" ____></script>','defer を付けた外部の通常スクリプトは、文書の解析後に実行されます。','defer','async','hidden','disabled'),
  D('外部スクリプトが読み込まれません。どのタグに直しますか？','<script href="app.js"></script>','script の外部ファイルには href でなく src を使います。','<script src="app.js"></script>','<link src="app.js">','<script href="app.js"></script>','<script>app.js</script>'),
  E('const score = document.querySelector("#score");\nscore.textContent = "8点";','HTML 要素を ID の CSS セレクタで探し、表示される文字を更新します。','ID が score の要素に「8点」と表示する','すべての要素に「8点」と表示する','JavaScript の値をサーバーへ保存する','score というIDを8点に書き換える'),
  A('HTML の要素を早すぎるタイミングで JavaScript が探すと何が起きますか？','HTML がまだ解析されていない要素は、探しても見つからないことがあります。','まだ処理されていない要素が見つからないことがある','HTML がすべて数値に変わる','要素のIDが自動変更される','エラーなく必ず要素を取得できる'),
  B('const page = document.implementation.createHTMLDocument();\npage.body.innerHTML = \'<div id="summary">元の文字</div>\';\nconst output = page.getElementById("summary");\noutput.textContent = "完了";\nconsole.log(output.textContent);','テキストを上書きしてから読み取るので「完了」と表示します。','完了','元の文字','summary','div'),
  C('main.js を JavaScript モジュールとして読み込みます。','<script type=____ src="main.js"></script>','type="module" でモジュールとして読み込み、import と export を使えます。','"module"','"html"','"button"','"style"'),
  D('HTML には id="lesson-list" しかありません。JS でここを選択する式はどれですか？','const list = document.querySelector("#lessons");','HTML と JavaScript で名前を一致させ、ID の検索なので先頭に # を付けます。','document.querySelector("#lesson-list")','document.querySelector("#lessons")','document.querySelector(".lesson-list")','document.querySelector("lesson-list")'),
  E('document.addEventListener("DOMContentLoaded", () => {\n  const heading = document.querySelector("h1");\n  if (heading) heading.textContent = "勉強開始";\n});','HTML の解析が完了したとき、h1 があれば、その最初の要素のテキストを変更します。','文書の解析後に、最初の h1 のテキストを更新する','画像もすべて読み終わってから、全部の h1 を更新する','h1 をクリックしたときだけ更新する','文書の読み込み前に h1 を更新する'),
]);

export const QUESTIONS = questions;
