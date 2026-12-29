"use strict";
/* UI の文言（日本語・英語）とメニュー */
  var STR = {
    ja:{
      desc:"マストドンの投稿が部屋に反映されます。", countLabel:"メモ",
      copyImage:"画像をコピー",
      menu:"メニュー", settings:"設定", freqLabel:"アイテムが増える頻度",
      roomLimitLabel:"部屋に出す小物の上限",
      roomLimitOption:function(n){ return n === "all" ? "全部" : n + "個"; },
      themeLabel:"部屋の色調",
      freqOption:function(n){ return n + "メモごと"; },
      themeNames:{ ao:"あお", momo:"もも", midori:"みどり",
        cream:"くりーむ", murasaki:"むらさき" },
      dashboard:"ダッシュボード",
      dashPeriod:"表示期間", dashPeriod7:"1週間",
      dashPeriod30:"1か月", dashPeriod90:"3か月",
      dashGenre:"ジャンルの流れ",
      dashWave:"連投の波とネガポジ",
      dashCoverage:"判定カバー率",
      dashCoverageNote:function(a, b){
        return "極性語（良い・悪い印象の言葉）が当たったメモ " + a + " / " + b + "件";
      },
      dashHours:"投稿の星空（時間帯）",
      dashBurst:"連投と空白の時間帯",
      dashLongestBurst:function(dur, range){
        return dur ? "一番長い連投 " + dur + "（" + range + "）"
          : "一番長い連投 なし";
      },
      dashLongestGap:function(dur, range){
        return dur ? "一番長い空白 " + dur + "（" + range + "）"
          : "一番長い空白 なし";
      },
      dashDur:function(days, hours, mins){
        if (days)
          return days + "日" + (hours ? hours + "時間" : "") +
            (mins ? mins + "分" : "");
        if (hours)
          return hours + "時間" + (mins ? mins + "分" : "");
        if (mins) return mins + "分";
        return "1分未満";
      },
      dashDurMin:function(mins){
        return mins ? mins + "分" : "1分未満";
      },
      dashBurstDay:function(label, burst, gap){
        return label + " ・ 一番長い連投 " + (burst || "なし") +
          " ・ 一番長い空白 " + (gap || "なし");
      },
      dashLegendBurstBand:"連投（濃いほど件数が多い）",
      dashLegendGapBand:"空白3時間以上",
      dashLegendNightBand:"0–6時",
      dashBurstBarTitle:"1日の連投合計時間",
      dashDurZero:"0分",
      dashBurstBarStats:function(total, avg){
        return "期間合計 " + total + " ・ 1日平均 " + avg;
      },
      dashBurstBarDay:function(label, total, bursts, posts){
        return label + " ・ 連投合計 " + total + " ・ 連投" +
          bursts + "回 ・ 投稿" + posts + "件";
      },
      dashLegendBurstBar:"1日の連投合計",
      dashLegendWeekAvg:"週平均（1日あたり）",
      dashLegendZeroDay:"投稿あり・連投なし（0分）",
      dashWeekdays:"日,月,火,水,木,金,土",
      dashWeekdayMark:function(day){ return "（" + day + "）"; },
      dashOriginMastodon:"マストドン", dashOriginManual:"メモ",
      dashOriginUnknown:"不明",
      dashPos:"ポジ", dashNeg:"ネガ", dashDiff:"差",
      dashPosMore:"ポジ多め", dashNegMore:"ネガ多め",
      dashToneNeutral:"差が小さい・中立",
      dashNoWords:"判定できる言葉なし", dashNightBand:"0–5時",
      dashSummary:function(total, range, shown){
        return "メモ" + total + "件 ・ " + range +
          (shown && shown !== total
            ? "（直近" + shown + "件を表示）" : "") +
          " ・ 図をタップするとその時期の数字が出ます";
      },
      dashWaveReadout:function(label, perDay, count, pos, neg){
        var diff = pos - neg;
        return label + " ・ 1日あたり" + perDay + "件（" + count +
          "件） ・ ポジ" + pos + " / ネガ" + neg + "（差" +
          (diff > 0 ? "+" + diff : diff) + "）";
      },
      dashPeak:function(date, n){
        return "いちばん連投した日 " + date + "・" + n + "件";
      },
      dashStarReadout:function(label, night, count){
        return label + " ・ 夜中・早朝（0–5時）" + night + " / " +
          count + "件" + (count
            ? "（" + Math.round(night / count * 100) + "%）" : "");
      },
      dashStreamReadout:function(label, parts){
        return label + " ・ " + parts;
      },
      dashEmpty:"メモがまだありません。",
      dashGenreCredit:"出典：分類語彙表 新旧コード対応表（国立国語研究所、CC BY 4.0）の語彙＋このアプリ独自のキーワード2490語（一部は日本語ワードネット由来）＋Wikidata（CC0）の固有名詞3273語（車・バイク、ラーメン屋、鉄道、山、アニメ。分野ごとに人気順（sitelinks数順）で最大800語、ラーメン屋は73語）。グラフは当たった言葉の数そのままで数え、複数ジャンルに当たったら分けます（気持ちだけ半分、のような特例はありません）。部屋への反映（家具・骨格・床・照明・窓辺・降るもの・色調・小物）は計算が違い、自分の投稿の中で珍しい言葉ほど重く、よく出るジャンルほど割り引いて数えます（投稿が少ない間は、数だけの割合に寄せます）。部屋の小物は、代表語の分類（同対応表の分類項目）で系統を決めて選ばれます（だるい→飢渇・酔い・疲労・睡眠など→休息系、のように）。固有名詞が代表語のときは、その分野の系統（車・バイク置物系、ラーメン系、電車系、山系、アニメ系）から選ばれます。ラーメン・カフェ・鉄道の言葉（とんこつ、スタバ、特急など）もアプリ独自のリストで拾い、その系統の小物になります。同じ言葉なら同じ小物になりますが、その小物がすでに出ているときは、同じ系統のまだ出ていない小物になります（系統の小物が尽きたら重なります）。",
      dashPolarityCredit:"出典：日本語評価極性辞書 ver.1.0（東北大学 乾・岡崎研究室）小林ほか2005／東山ほか2008。名詞編は高村大也氏『単語感情極性対応表』の一部をシードデータとして利用。",
      dashHoursCredit:"出典：メモの時刻（マストドンから取り込んだものは投稿時刻、手で記録したものは記録時刻）。",
      dashOpen:"グラフを開く", dashBack:"← 部屋に戻る",
      dashBubble:"グラフ",
      dashTabsLabel:"グラフの種類",
      dashTabWave:"波", dashTabStar:"星空", dashTabStream:"流れ", dashTabBurst:"連投",
      dashInfoLabel:function(name){ return name + "の説明"; },
      dashCopyLabel:function(name){ return name + "の画像をコピー"; },
      dashGenreInfo:"横軸は時間で、表示期間（直近1週間・1か月・3か月）の中の、色の帯の太さがその時期のジャンル割合です（前後の時期と少しなめらかにつないでいます。白くかすんだ時期は投稿がなかった時期です）。帯をタップすると、その時期の上位ジャンルが出ます。下の数字は全メモでの割合です。メモごとに、当たった言葉の数で自然・たべもの・動き・気持ち・つくる・その他の割合を分けています。複数のジャンルに当たったら、その分だけ分けて数えます（1メモの合計は1です）。このグラフは数そのままです。部屋への反映は計算が違い、家具・骨格・床・照明・窓辺の飾り・降るもの・色調・小物の色や代表語では、自分の投稿の中で珍しい言葉ほど重く、よく出るジャンルほど割り引いて数えます。よく出る言葉やジャンルが部屋を一色にしないための割り引きで、気持ちだけを半分にするような特例はありません。投稿が少ない間（200件ほどたまるまで）は、この割り引きを少しずつ効かせ、数だけの割合に寄せます。だからグラフの割合と、部屋の見た目から受ける割合は少し違います。部屋の小物は、メモ群で当たった言葉のうち、部屋用の重み付けで合計が一番大きい代表語で決まります。代表語を分類語彙表 新旧コード対応表の分類項目に当て、その分類に合う系統の小物から選びます（だるい→飢渇・酔い・疲労・睡眠など→休息系、うれしい→快・喜び→祝い・明るい系、猫→哺乳類→哺乳類系、のように）。同じ言葉なら同じ小物になりますが、その小物がすでに出ているときは同じ系統のまだ出ていない小物になり（系統の小物が尽きたら重なります）、小物をタップすると代表語と分類と系統が見られます（当たった言葉がない群は従来の選び方です）。車・バイクの名前、ラーメン屋、鉄道の駅・路線、山、アニメの固有名詞（Wikidata、CC0）も数え、代表語になるとその分野の系統の小物（車・バイク置物系、ラーメン系、電車系、山系、アニメ系）になります。ラーメン・カフェ・鉄道の言葉（とんこつ、みそ、しょうゆ、しお、まぜそば、スタバ、フラペチーノ、タンブラー、特急、通勤電車、蒸気機関車など）も数え、代表語になると言葉ごとに決まった小物（丼の色や具の違うラーメン、緑のカップやタンブラー、色違いの電車など）になります。駅・路線名は電車系の小物だけから選ばれ、代表的な駅・路線はそれぞれ違う色・種類の電車になります。家具の変化は、上記の部屋用の重み付けをもとにしています。「はーー」のような感嘆や「しよう」「ほしい」は気持ちとして数えます。動詞・形容詞は活用形（がんばろう等）でも元の言葉として数えます。「かも」「しか」のような短いかなの言葉は、文の切れ目に立っているときだけ数えるので、「かもしれない」「ありがとう」の中では数えません。当てはまる言葉がないメモは「その他」になります。文の意味までは読めないので、目安として見てください。",
      dashCoverageInfo:"点10個のうち、色がついた分が割合です。極性語（良い・悪い印象の言葉）が1つでも入っていたメモの割合で、低いと、ネガポジ推移は一部のメモだけで見ていることになります。当たらなかった＝普通・中立、ではありません。",
      dashWaveInfo:"横軸は時間です。波の高さは1日あたりの投稿数（前後の時期となめらかにつないだもの）で、高い時期ほど連投が多かった時期です。小さな点はその日の実際の件数です。高さは件数の平方根に比例させて圧縮しているので、件数が4倍の時期でも高さは2倍です（少ない時期も見えるようにするためです）。正確な件数はタップで出ます。波の色はネガポジの差です。明るい言葉（ポジ）が多めの時期は橙、つらい・悪い印象の言葉（ネガ）が多めの時期は青で、前後となめらかにつないだ1日あたりの差が小さいほど灰色（中立）に近く、差が大きいほど色が濃くなります（差が8語以上でいちばん濃くなります）。いちばん薄い灰色は判定できる言葉がなかった時期です。波をタップすると、その時期の1日あたり件数とポジ・ネガの数が出ます。言葉の数だけで、気持ちそのものの判定ではありません。表示期間は上のボタンで直近1週間・1か月・3か月から選べ、4枚の図すべてに効きます（いちばん新しいメモの日を右端にします）。期間より前のメモは全体のジャンル割合と判定カバー率にだけ入ります。",
      dashHoursInfo:"1つの点が1件のメモで、横軸は日付、縦軸は時刻です（上が0時、下が24時）。上のうすい帯が夜中・早朝（0〜5時）で、点がそこに集まってくる時期が見えます。右端の山は、時間帯ごとの件数の形です。時期をタップすると、その時期の夜中・早朝の割合が出ます。黄色の点がマストドンから取り込んだもので投稿した時刻、控えめな色の点は手で記録したもの（記録した時刻）と由来不明の分です。由来を記録していない分（これまでの分やJSONから読み込んだ分）は「不明」です。表示期間は上のボタンで選べます。",
      dashBurstInfo:"1行が1日で、横軸は0時から24時までの時刻です。青い帯は連投で、件数が多いほど濃くなります。連投とは、投稿と投稿のあいだが30分以内でつながり、3件以上続いたものです（ちょうど30分でもつながります。1件だけの投稿と、2件だけの投稿は連投ではないので、帯は出ません）。連投の長さは最初の投稿から最後の投稿までで、日付をまたぐ連投は両日の行に分かれて出ますが、長さは全体で数えます。緑の帯は、表示期間の中で隣り合う投稿と投稿のあいだが3時間以上あいた空白です。表示期間の最初より前と最後よりあとは数えません。紫の部分は0時から6時です。帯の下の棒グラフは、1日の連投合計時間です。橙の棒が1日1本で、連投の時間は始まった日に全部計上します（日付をまたぐ連投も、始まった日の棒に入ります）。青い線は、最新日から7日ごとに区切った週の1日あたりの平均で、数字も出ます（端の週は、その週の日数で割ります）。灰色の点は、投稿はあったのに連投がなかった日（合計0分）です。数字は、表示期間の中で一番長い連投と一番長い空白、棒グラフの期間合計と1日平均（期間の日数で割ったもの）です（一番長い空白が3時間未満のときは、緑の帯は出ません）。行をタップすると、その日にかかる一番長い連投と一番長い空白が出ます（日付をまたぐ場合も、長さは全体です）。棒をタップすると、その日の連投合計・連投の回数・投稿件数が出ます。表示期間の中の投稿だけで数えるので、期間の最初で切れた連投は、期間の中に残った分だけで数えます（残りが2件以下なら連投になりません）。表示期間は上のボタンで1週間・1か月・3か月から選べます。",
      kindNames:{ nature:"自然", food:"たべもの", movement:"動き",
        feelings:"気持ち", making:"つくる", other:"その他" },
      sns:"SNS連携",
      snsNote:"Mastodonの公開投稿と「ひかえめ」な投稿（返信・ブースト・フォロワー限定・ダイレクトを除く）を、メモとして取り込みます。初回は最新40件、次からは新しい投稿だけを取り込みます。連携後は、開くたびに自動で確認します。ログインやパスワードは不要で、合言葉を自分のプロフィールに一時的に書いて本人確認します。",
      snsGuide:"画像で見る手順", snsGuideEnlarge:"手順画像を大きく見る",
      snsGuideNote:"1 IDを入れる、2 合言葉をプロフィールに一時的に書いて保存、3「確認する」を押すと連携開始、4 合言葉は消して大丈夫です。画像をタップすると大きく見られます。",
      snsGuideAlt:"合言葉でマストドン連携する4ステップの説明画像：1 IDを入れる、2 合言葉をプロフィールに一時的に書く、3 確認できたら連携開始、4 合言葉は消して大丈夫",
      mastodonAccount:"Mastodonアカウント",
      resync:"再同期", unlink:"解除",
      linked:function(a){ return "連携中：" + a; },
      snsLeadTitle:"マストドン連携",
      snsLeadSub:"合言葉で本人確認して連携できます",
      snsLeadLinkedSub:"開くたびに自動で確認します",
      snsLeadLink:"連携する",
      pastMemos:"過去のメモ（JSON）",
      exportJson:"JSONを書き出す", copyJson:"JSONをコピー",
      exported:function(n){ return n + "件のメモを書き出しました。"; },
      importJson:"JSONを読み込む", clearRoom:"部屋をまっさらに",
      clearConfirm:"ほんとうに消す",
      clearWarning:"部屋と、メモがすべて消えます。もう一度押すと消えます。",
      cleared:"部屋がまっさらになりました。",
      roomImage:"部屋の画像", share:"共有", download:"ダウンロード",
      close:"閉じる",
      pngNoteFail:"コピーできませんでした。画像を長押しして保存・共有するか、ダウンロードしてください。",
      roomAria:function(cap){ return "画面の端まで壁と床が広がる部屋。床は投稿に応じて大理石、中央に敷いた葉の縁取りの丸い編みラグ（端は木の床）、濃い茶色の木、今みたいな淡い木、灰色のタイルカーペット、中央に敷いたピンクと白のヨーロピアンな絨毯（端は木の床）のどれかになります。右の壁の高いところに格子のない横長のフィックス窓があり、昼は太陽、夜は月がそこから見え（朝焼けと夕焼けは空の色だけです）、窓の外の空は時刻に合わせて朝焼け・昼・夕焼け・夜と変わり、雲がゆっくり流れ、光が部屋に差し込んで床に光だまりを作っています。左の壁と右の壁の下の方の窓は引き違いで開いていて、カーテンが少し揺れ、悲しい投稿が続くと少しずつ閉じて開きが狭くなり（完全には閉じず、白い光が残ります）、嬉しい投稿が続くと開きます。白いシーツのベッドにメイスターが座っています。左に横長の棚、右に机と木の椅子、手前に大きくソファとローテーブルがあり、右手前には観葉植物が常設されていて（12月1日から25日まではクリスマスツリー、12月26日から1月7日までは門松になります）、ほしが部屋の中に浮かんで小さく光っています。天井からは投稿に応じた照明（シャンデリア、モダンなペンダント、和風の行灯風、裸電球、ガラスシェード、星型ランプのどれか）が吊るされ、丸く白くぼんやり光ってゆっくり揺れています。ジャンルごとのメモの累計で、窓辺の飾り（形は今いちばん多いジャンルで変わり、自然は窓枠とプランターを這う蔦、たべものはハーブと小さな実、動きは窓の上部の線路をゆっくり走る小さな列車、気持ちは咲く花、つくるは紙のガーランドと吊る下がる折り紙、その他は多肉植物とサボテンになります）、キッチン棚、地図と玄関マット、厚いカーテンとクッション、作業台、積み重ねた箱などが増えて消えずに同居し、主ジャンルがはっきりするとソファ・棚・ベッド・机・ラグ・ローテーブルの形や素材もそのジャンルらしく変わり、家具ごとのテイスト（気持ちの白い猫足の棚や自然の木製の猫足の棚、パイプの棚、アンティークや武骨な机、ガラスやトレイ天板のローテーブル、ヨーロピアンやモダンなソファなど）も投稿の内容で人ごとに変わります。空気の中には主ジャンルに応じた花びらと葉、ピンぼけのような丸い光、紙飛行機、黄色く光るキラキラや薄いハート、星粒、シャボン玉のどれかが静かに漂い（最近約100件の投稿に鉄道・車・山・アニメ・ラーメン・カフェの固有名詞や言葉があれば、小さな列車・車・山・フィルム・ラーメン丼・カップが代わりに流れます）、嬉しい投稿が続くと増えて花びらや虹色のシャボン玉などが鮮やかになり、嬉しい投稿が多いときは黄色いキラキラが増えて降り、すごく嬉しいときは薄いハートが降り、普段や悲しい投稿が続くときはキラキラが少なく暗めになり、葉っぱだけになったりします。メモがたまると小物も増え、" + (cap === Infinity
        ? "小物は全部部屋に出て、手で箱に入れた分だけが、右下のフロアでグラフと並んで同じ枠に入ったお片付け箱に入ります。"
        : "部屋の小物は" + cap + "個までで、ドラッグした小物と箱から戻した小物が優先され、超えた分は、右下のフロアでグラフと並んで同じ枠に入ったお片付け箱に入ります。") + "小物とメイスターと箱はドラッグで動かせます。"; },
      meisterAria:"メイスター。ドラッグで移動できます",
      dragSuffix:"。タップで選ばれた理由、ドラッグで移動できます", item:"アイテム",
      whyRep:function(w, k){ return "代表語「" + w + "」（" + k + "）で選ばれた"; },
      whyRepCat:function(w, cat, pool){
        return "代表語「" + w + "」（" + cat + "）→" + pool + "の小物";
      },
      whyNoWord:"当たった言葉がなかったので、ジャンルの割合から選ばれた",
      whyKinds:"ジャンルの割合：", whyJoin:"・",
      tidyBox:"お片付け箱", tidyBoxShort:"箱",
      tidyBoxAria:"お片付け箱。タップで開く、ドラッグで移動できます",
      tidyBoxNote:function(room, cap, boxed){
        if (cap === Infinity)
          return "部屋の小物は「全部」です（設定で20・40・60・全部から選べます。いま" +
            room + "個、箱に" + boxed +
            "個）。絵をタップすると名前が出ます。投稿の本文は表示されません。";
        return "部屋の小物は" + cap +
          "個までです（設定で20・40・60・全部から選べます。いま" + room +
          "個、箱に" + boxed +
          "個）。絵をタップすると名前が出ます。投稿の本文は表示されません。";
      },
      tidyItemNameToggle:"小物の名前を表示／非表示",
      tidyBoxEmpty:"箱の中は空です。",
      tidyBoxFull:"上限いっぱいです。「部屋に戻す」を押して、部屋の小物を1つ選ぶと入れ替えられます。",
      tidySwapGuide:"上限を超えるので、部屋の小物を1つしまってください",
      tidySwapCancel:"やめる",
      tidySwappedToast:"入れ替えました",
      tidyBoxCount:function(n){ return n + "個"; },
      putInBox:"箱に入れる", returnToRoom:"部屋に戻す",
      boxedToast:"箱に入れました", returnedToast:"部屋に戻しました",
      saveFail:"保存できませんでした。再読み込みで消えるかもしれません",
      saveFailNote:"ただし保存できませんでした。再読み込みで消えるかもしれません。",
      itemAdded:"アイテムがひとつ増えた",
      pngLabel:function(n, date){ return "InnerRoom ・ メモ " + n + " ・ " + date; },
      shared:"共有しました",
      shareFail:"共有できませんでした。長押しやダウンロードを使ってください",
      copied:"コピーしました", copyFail:"コピーできませんでした",
      copyUnsupported:"この環境ではコピーできません",
      pngFail:"画像を作れませんでした",
      importBadFormat:"読み込めませんでした。JSONの形を確認してください。",
      importNoMemos:"読み込めるメモが入っていませんでした。",
      importResult:function(added, duplicates, valid, total){
        if (added && duplicates)
          return added + "件を追加しました（" + duplicates +
            "件は記録済みのため追加していません）。現在" + total + "件です。";
        if (added)
          return added + "件を記録しました。現在" + total + "件です。";
        return valid + "件すべて、すでに記録済みでした。追加は0件です（現在" +
          total + "件）。";
      },
      fileReadFail:"ファイルを読めませんでした。もう一度選んでください。",
      errTimeout:"時間がかかりすぎたため中止しました。もう一度試してください。",
      errShape:"インスタンスの応答を読み取れませんでした。時間をおいてもう一度試してください。",
      errNotFound:function(h){
        return h + " が見つかりませんでした。アカウント名とインスタンスを確認してください。";
      },
      errNoLogin:"このインスタンスでは、ログインなしで投稿を取得できませんでした。",
      errRate:"アクセスが集中しています。少し待ってからもう一度試してください。",
      errHttp:function(status){
        return "取得できませんでした（エラー " + status + "）。時間をおいてもう一度試してください。";
      },
      errConnect:"インスタンスに接続できませんでした。名前を確認するか、時間をおいてもう一度試してください。",
      snsBadHandle:"「@user@instance.example」の形で入力してください。",
      importing:"取り込み中…",
      checking:function(h){ return h + " の投稿を確認しています…"; },
      snsResult:function(o){
        var label = o.isNew ? "新しい投稿" : "投稿", msg;
        if (o.added)
          msg = label + o.checked + "件を確認し、" +
            o.added + "件を新しく取り込みました。";
        else if (o.checked)
          msg = label + o.checked + "件を確認しました。" +
            (o.isNew ? "取り込む投稿はありませんでした。"
                     : "新しい投稿はありませんでした。");
        else if (o.sinceId)
          msg = "新しい投稿はありませんでした。";
        else
          msg = "取り込める投稿がありませんでした。";
        if (o.duplicates) msg += "（" + o.duplicates + "件は記録済み）";
        if (o.excluded) msg += "（対象外" + o.excluded + "件）";
        msg += "現在" + o.total + "件です。";
        return msg;
      },
      importedToast:function(n){ return n + "件を取り込みました"; },
      showPassphrase:"合言葉を表示",
      passphraseLabel:"合言葉",
      copyPassphrase:"コピー",
      snsChallengeNote:function(h){
        return "本人確認のため、この合言葉を " + h +
          " のプロフィールの自己紹介欄か補足情報欄に一時的に貼って保存してください。保存できたら「確認する」を押してください。";
      },
      verifyPassphrase:"確認する", verifying:"確認中…",
      cancelChallenge:"やめる",
      snsVerifyingStatus:function(h){
        return h + " のプロフィールを確認しています…";
      },
      snsPassNotFound:"プロフィールに合言葉が見つかりませんでした。自己紹介欄か補足情報欄に貼って保存してから、少し待って「確認する」をもう一度押してください。",
      snsVerifiedNote:"本人確認できました。合言葉はプロフィールから消して大丈夫です。",
      snsPassSelectHint:"合言葉を選択しました。コピーしてください。",
      unlinked:"連携を解除しました。取り込んだメモは部屋に残ります。"
    },
    en:{
      desc:"Your Mastodon posts become a room.", countLabel:"Memos",
      copyImage:"Copy image",
      menu:"Menu", settings:"Settings", freqLabel:"How often items appear",
      roomLimitLabel:"Items shown in the room",
      roomLimitOption:function(n){ return n === "all" ? "All" : String(n); },
      themeLabel:"Room color",
      freqOption:function(n){
        return n === 1 ? "Every memo" : "Every " + n + " memos";
      },
      themeNames:{ ao:"Blue", momo:"Peach", midori:"Green",
        cream:"Cream", murasaki:"Lavender" },
      dashboard:"Dashboard",
      dashPeriod:"Period", dashPeriod7:"1 week",
      dashPeriod30:"1 month", dashPeriod90:"3 months",
      dashGenre:"Flow of kinds",
      dashWave:"Posting wave & tone",
      dashCoverage:"Coverage",
      dashCoverageNote:function(a, b){
        return a + " of " + b + " memos matched a polarity word (a word with a good or bad impression)";
      },
      dashHours:"Star field of posting times",
      dashBurst:"Bursts and gaps by time of day",
      dashLongestBurst:function(dur, range){
        return dur ? "Longest burst " + dur + " (" + range + ")"
          : "Longest burst none";
      },
      dashLongestGap:function(dur, range){
        return dur ? "Longest gap " + dur + " (" + range + ")"
          : "Longest gap none";
      },
      dashDur:function(days, hours, mins){
        if (days)
          return days + "d" + (hours ? " " + hours + "h" : "") +
            (mins ? " " + mins + "m" : "");
        if (hours)
          return hours + "h" + (mins ? " " + mins + "m" : "");
        if (mins) return mins + "m";
        return "under 1m";
      },
      dashDurMin:function(mins){
        return mins ? mins + "m" : "under 1m";
      },
      dashBurstDay:function(label, burst, gap){
        return label + " · longest burst " + (burst || "none") +
          " · longest gap " + (gap || "none");
      },
      dashLegendBurstBand:"burst (darker = more posts)",
      dashLegendGapBand:"gap of 3h or more",
      dashLegendNightBand:"0–6h",
      dashBurstBarTitle:"Total burst time per day",
      dashDurZero:"0m",
      dashBurstBarStats:function(total, avg){
        return "Period total " + total +
          " · daily average " + avg;
      },
      dashBurstBarDay:function(label, total, bursts, posts){
        return label + " · burst total " + total + " · " +
          bursts + (bursts === 1 ? " burst" : " bursts") +
          " · " + posts + (posts === 1 ? " post" : " posts");
      },
      dashLegendBurstBar:"burst total per day",
      dashLegendWeekAvg:"weekly average (per day)",
      dashLegendZeroDay:"posts but no burst (0m)",
      dashWeekdays:"Sun,Mon,Tue,Wed,Thu,Fri,Sat",
      dashWeekdayMark:function(day){ return " " + day; },
      dashOriginMastodon:"Mastodon", dashOriginManual:"By hand",
      dashOriginUnknown:"Unknown",
      dashPos:"Pos", dashNeg:"Neg", dashDiff:"Diff",
      dashPosMore:"More positive", dashNegMore:"More negative",
      dashToneNeutral:"Small difference · neutral",
      dashNoWords:"No matched words", dashNightBand:"0–5h",
      dashSummary:function(total, range, shown){
        return total + " memos · " + range +
          (shown && shown !== total
            ? " (showing the latest " + shown + ")" : "") +
          " · tap a picture for that period's numbers";
      },
      dashWaveReadout:function(label, perDay, count, pos, neg){
        var diff = pos - neg;
        return label + " · " + perDay + " a day (" + count +
          ") · pos " + pos + " / neg " + neg + " (diff " +
          (diff > 0 ? "+" + diff : diff) + ")";
      },
      dashPeak:function(date, n){
        return "busiest day " + date + " · " + n;
      },
      dashStarReadout:function(label, night, count){
        return label + " · night / early morning (0–5h) " + night +
          " / " + count + (count
            ? " (" + Math.round(night / count * 100) + "%)" : "");
      },
      dashStreamReadout:function(label, parts){
        return label + " · " + parts;
      },
      dashEmpty:"No memos yet.",
      dashGenreCredit:"Source: Bunrui Goihyo code correspondence table (NINJAL, CC BY 4.0) vocabulary + this app's own list of 2,490 keywords, some derived from Japanese WordNet, + 3,273 proper nouns from Wikidata (CC0): cars and motorbikes, ramen shops, railways, mountains and anime, taken in popularity order (by sitelink count) and capped at 800 per field (ramen shops 73). The graph counts matched words as they are, splitting a memo that matches several kinds between them (no special case such as halving feelings). The room itself \u2014 furniture, skeleton features, floor, lamp, window decoration, falling things, colour tone and items \u2014 is worked out differently: words that are rare in your own posts count for more, and kinds that come up often are discounted (while posts are still few, it stays closer to the plain counts). Each item is chosen by its representative word's category in the same correspondence table, which decides the family of items it comes from (だるい → 飢渇・酔い・疲労・睡眠など → a rest item), so the same word gives the same item — unless that item is already there, when an item from the same family that has not appeared yet takes its place (items repeat only once a family runs out); a proper noun as the representative word gives an item from its field’s family instead. Ramen, café and railway words (とんこつ, スタバ, 特急…) are matched from the app's own list and bring items from those families.",
      dashPolarityCredit:"Source: Japanese Sentiment Polarity Dictionary ver.1.0 (Tohoku University, Inui-Okazaki Lab), Kobayashi et al. 2005 / Higashiyama et al. 2008. The noun volume used part of Hiroya Takamura's word sentiment polarity table as seed data.",
      dashHoursCredit:"Source: memo times — posting time for imported Mastodon posts, recording time for memos recorded by hand.",
      dashOpen:"Open the graphs", dashBack:"← Back to the room",
      dashBubble:"Graphs",
      dashTabsLabel:"Graph type",
      dashTabWave:"Wave", dashTabStar:"Stars", dashTabStream:"Flow", dashTabBurst:"Bursts",
      dashInfoLabel:function(name){ return "About: " + name; },
      dashCopyLabel:function(name){ return "Copy image: " + name; },
      dashGenreInfo:"Time runs left to right across the chosen period (the latest week, month or three months) and the thickness of each coloured band is that period\u2019s share of the kind, smoothed a little into the periods either side; a washed-out stretch is a stretch with no posts. Tap a band for that period\u2019s leading kinds. The numbers below are the shares over all memos. Each memo is split among nature, food, movement, feelings, making and other by the number of matched words. If several kinds match, the memo is divided between them (each memo adds up to 1). That is the graph\u2019s plain counting. The room is worked out differently: for the furniture, skeleton features, floor, lamp, window decoration, falling things, colour tone, and the items\u2019 colours and representative words, a word that is rare in your own posts counts for more and a kind that comes up often is discounted, so common words and kinds do not paint the whole room one colour; there is no special case such as halving feelings alone. While posts are still few (until roughly 200 have gathered) the discount is eased in gradually, staying closer to the plain counts. So the shares in this graph and the balance you see in the room differ a little. Each item in the room is chosen by the representative matched word for its group of memos (the word with the greatest total under the room weighting): the word is looked up in the Bunrui Goihyo code correspondence table's categories, and the item comes from the family that fits that category (だるい → 飢渇・酔い・疲労・睡眠など → a rest item; うれしい → 快・喜び → a bright, celebratory item; 猫 → 哺乳類 → a mammal item). The same word gives the same item — unless that item is already there, when an item from the same family that has not appeared yet takes its place (items repeat only once a family runs out) — and tapping an item shows its representative word, category and family; a group with no matched word keeps the previous way of choosing. Proper nouns — car and motorbike names, ramen shops, railway stations and lines, mountains and anime titles (Wikidata, CC0) — also count, and as the representative word they bring an item from their field’s family (car and motorbike, ramen, trains, mountain or anime). Ramen, café and railway words (とんこつ, みそ, しょうゆ, しお, まぜそば, スタバ, フラペチーノ, タンブラー, 特急, 通勤電車, 蒸気機関車…) also count, and as the representative word each brings its own item — a ramen bowl in its own colours and toppings, a green cup or tumbler, a train in its own livery; a station or line name brings only a train item, and the major stations and lines each bring a different colour or kind of train. The furniture follows the room weighting described above. Cries like 「はーー」, intentions (しよう) and ほしい count as feelings. Verbs and adjectives also match in their conjugated forms (がんばろう counts as がんばる). Short kana words such as かも or しか only count when they stand at a clause boundary, so they do not fire inside かもしれない or ありがとう. A memo with no matching word counts as other. It cannot read the meaning of a sentence, so take it as a rough guide.",
      dashCoverageInfo:"The filled dots out of ten show the share. It is the share of memos containing at least one polarity word (a word with a good or bad impression). If this is low, the trend is based on only some of your memos. No match does not mean neutral.",
      dashWaveInfo:"Time runs left to right. The height of the wave is posts per day, smoothed into the periods either side, so a high stretch is a stretch of heavy posting; the small dots are each day\u2019s actual count. Height is compressed in proportion to the square root of the count, so a period with four times the posts stands twice as high (so quiet periods stay visible); tap for the exact numbers. The colour of the wave is the difference in tone: orange where bright words (positive) ran ahead and blue where hard or bad-impression words (negative) did. The smaller the smoothed difference per day, the closer the colour is to neutral grey; the larger the difference, the stronger the colour, reaching full strength at a difference of eight words or more. The palest grey is where no word matched. Tap the wave for that period\u2019s posts per day and positive / negative counts. It only counts words \u2014 it is not a judgment of how you actually felt. The period buttons above choose the latest week, month or three months for all four pictures at once, ending on the newest memo\u2019s day; memos before the window still count in the overall kind shares and the coverage.",
      dashHoursInfo:"One dot is one memo: date runs left to right and the time of day top (0h) to bottom (24h). The pale band at the top is night and early morning (0\u20135h), so a period when dots gather there is easy to see. The hill at the right edge is the shape of the counts by hour. Tap a period for its night / early-morning share. Mastodon posts are the yellow dots, at the time they were posted; memos recorded by hand (at the time they were recorded) and ones of unknown origin are muted. Memos with no recorded origin (older ones, and ones read in from JSON) are shown as unknown. The period buttons above choose how far back the picture runs.",
      dashBurstInfo:"One row is one day, and the time of day runs across it from 0h to 24h. A blue band is a burst, darker the more posts it holds. A burst is a run of 3 or more posts where each post follows the one before within 30 minutes (exactly 30 minutes still counts; a lone post, or just two posts, is not a burst and draws no band). A burst lasts from its first post to its last; one that runs past midnight is split between the two days\u2019 rows, but its length is the whole of it. A green band is a gap of 3 hours or more between neighbouring posts inside the chosen period; the quiet before the period\u2019s first post and after its last is not counted. The purple part is 0\u20136h. The bar chart under the bands is the total burst time per day: one orange bar per day, with a burst\u2019s whole length counted on the day it started, even when it runs past midnight. The blue line is the daily average for each week counted back in sevens from the latest day, with its number (a short week at the edge divides by its own days). A grey dot is a day that had posts but no burst, a total of 0m. The numbers are the longest burst and the longest gap in the period, and the bar chart\u2019s period total and daily average (divided by the days in the period); when the longest gap is under 3 hours, no green band shows. Tap a row for the longest burst and the longest gap touching that day, each at its whole length even past midnight. Tap a bar for that day\u2019s burst total, number of bursts and number of posts. Only posts inside the chosen period are counted, so a burst cut by the start of the period counts only the posts inside it (and is no burst at all if two or fewer remain). The period buttons above choose the latest week, month or three months.",
      kindNames:{ nature:"Nature", food:"Food", movement:"Movement",
        feelings:"Feelings", making:"Making", other:"Other" },
      sns:"Mastodon",
      snsNote:"Imports your public and unlisted Mastodon posts as memos (replies, boosts, followers-only and direct posts are excluded). The first import takes the latest 40 posts; after that, only new posts are imported. Once linked, it checks automatically each time you open the page. No login or password — you confirm the account is yours by putting a passphrase in your profile for a moment.",
      snsGuide:"See the steps in pictures", snsGuideEnlarge:"Enlarge the steps image",
      snsGuideNote:"1 Enter your ID. 2 Put the passphrase in your profile for a moment and save. 3 Press \u201cVerify\u201d to start linking. 4 You can then remove the passphrase. Tap the image to enlarge it. (The image is in Japanese.)",
      snsGuideAlt:"Four steps for linking Mastodon with a passphrase: 1 enter your ID, 2 put the passphrase in your profile for a moment, 3 once confirmed, linking starts, 4 you can remove the passphrase",
      mastodonAccount:"Mastodon account",
      resync:"Sync again", unlink:"Unlink",
      linked:function(a){ return "Linked: " + a; },
      snsLeadTitle:"Mastodon",
      snsLeadSub:"Link with a passphrase check",
      snsLeadLinkedSub:"Checks automatically on open",
      snsLeadLink:"Link",
      pastMemos:"Past memos (JSON)",
      exportJson:"Export JSON", copyJson:"Copy JSON",
      exported:function(n){
        return "Exported " + n + (n === 1 ? " memo." : " memos.");
      },
      importJson:"Import JSON", clearRoom:"Clear the room",
      clearConfirm:"Really clear it?",
      clearWarning:"The room and all your memos will be deleted. Press again to delete them.",
      cleared:"The room is clear again.",
      roomImage:"Picture of the room", share:"Share", download:"Download",
      close:"Close",
      pngNoteFail:"Couldn't copy. Long-press the image to save or share it, or download it.",
      roomAria:function(cap){ return "A room with walls and a floor reaching to the edges of the screen; the floor is marble, a round woven rug with a leaf border laid in the middle with wood floor round its edges, dark brown wood, pale wood, grey tile carpet, or a pink-and-white European rug laid in the middle with wood floor round its edges, depending on the posts. High on the right wall is a long fixed window with no lattice, the sun by day and the moon by night are visible through it (dawn and dusk are coloured sky alone), the sky outside follows the time of day through dawn, day, dusk and night, clouds drift slowly past, and sunlight streams into the room, pooling on the floor. The lower windows on the left and right walls are sliding windows, open, with curtains swaying a little, drawing gradually in when recent posts run sad (never fully closed, white light always left in the middle) and opening when they run happy. Meister sits on a bed with white sheets. There is a long shelf on the left, a desk and wooden chair on the right, a large sofa and low table in front, and a houseplant in the front right corner (it becomes a Christmas tree from December 1 to 25 and a kadomatsu from December 26 to January 7). Hoshi floats inside the room, glowing softly. A ceiling lamp — a chandelier, a modern pendant, a Japanese andon-style pendant, a bare bulb, a glass shade, or a star lamp, depending on the posts — hangs glowing in a soft round white light and swaying slowly. As memos of each kind add up, a window-side decoration whose shape follows the leading kind of post (ivy creeping over the frame and planter for nature, herbs and small berries for food, a small train running slowly on a track along the top of the window for movement, blooming flowers for feelings, a paper garland and hanging origami for making, succulents and a cactus for other), a kitchen shelf, a map and entry mat, thicker curtains and cushions, a work table, and stacked boxes appear and stay, several kinds coexisting in one room, and when one kind clearly dominates, the sofa, shelf, bed, desk, rug and low table themselves change shape and material to match it, and each piece's taste — a white cat-leg shelf for feelings, a wooden cat-leg shelf for nature, a pipe shelf, an antique or rugged desk, a glass or tray-top low table, a European or modern sofa — also varies from person to person with what they post. Petals and leaves, soft out-of-focus orbs of light, paper planes, yellow sparkles of light or pale hearts, star grains or soap bubbles drift quietly in the air depending on the main kind of post (when a railway, car, mountain, anime, ramen or cafe name appears in roughly the latest hundred posts, small trains, cars, mountains, film frames, ramen bowls or cups drift through instead); when recent posts are happy there are more of them and they turn vivid, happy posts let more yellow sparkles fall, very happy posts let pale hearts fall, and ordinary or sad posts leave only a few dimmer sparkles, thin the rest out, slow them down, or leave only leaves. Small items also appear as memos add up; " + (cap === Infinity
        ? "all of them are placed in the room, and only items put away by hand go in the tidy box beside the graph entry, in the same frame at the lower right. "
        : "at most " + cap + " items are in the room at once, dragged items and items brought back from the box stay first, and the rest go in the tidy box beside the graph entry, in the same frame at the lower right. ") + "The items, Meister and the box can be dragged."; },
      meisterAria:"Meister. Drag to move",
      dragSuffix:". Tap for why it was chosen, drag to move", item:"Item",
      whyRep:function(w, k){
        return "Chosen by the representative word “" + w + "” (" + k + ")";
      },
      whyRepCat:function(w, cat, pool){
        return "Representative word “" + w + "” (" + cat +
          ") → a " + pool + " item";
      },
      whyNoWord:"No word matched, so it was chosen from the kind shares",
      whyKinds:"Kind shares: ", whyJoin:", ",
      tidyBox:"Tidy box", tidyBoxShort:"Box",
      tidyBoxAria:"Tidy box. Tap to open, drag to move",
      tidyBoxNote:function(room, cap, boxed){
        if (cap === Infinity)
          return "All items are shown in the room (choose 20, 40, 60 or all in settings; " +
            room + " now, " + boxed + " in the box). " +
            "Tap a picture for its name. Post text is never shown.";
        return "Up to " + cap + " items in the room (choose 20, 40, 60 or all in settings; " +
          room + " now, " + boxed + " in the box). " +
          "Tap a picture for its name. Post text is never shown.";
      },
      tidyItemNameToggle:"Show or hide the item's name",
      tidyBoxEmpty:"The box is empty.",
      tidyBoxFull:"The room is full. Press \u201cBack to the room\u201d, then tap one item in the room to swap it.",
      tidySwapGuide:"That would pass the limit \u2014 tap one item in the room to put it away.",
      tidySwapCancel:"Cancel",
      tidySwappedToast:"Swapped",
      tidyBoxCount:function(n){ return n + (n === 1 ? " item" : " items"); },
      putInBox:"Put in the box", returnToRoom:"Back to the room",
      boxedToast:"Put in the box", returnedToast:"Back in the room",
      saveFail:"Couldn't save. It may be gone after reloading",
      saveFailNote:" But it couldn't be saved, so it may be gone after reloading.",
      itemAdded:"A new item appeared",
      pngLabel:function(n, date){
        return "InnerRoom · " + n + (n === 1 ? " memo" : " memos") + " · " + date;
      },
      shared:"Shared",
      shareFail:"Couldn't share. Try long-pressing or downloading instead",
      copied:"Copied", copyFail:"Couldn't copy",
      copyUnsupported:"Copying isn't available here",
      pngFail:"Couldn't make the image",
      importBadFormat:"Couldn't import. Please check the shape of the JSON.",
      importNoMemos:"There were no memos to import in that file.",
      importResult:function(added, duplicates, valid, total){
        if (added && duplicates)
          return "Added " + added + " (" + duplicates +
            " were already recorded, so they weren't added). " +
            total + " memos now.";
        if (added)
          return "Recorded " + added + ". " + total + " memos now.";
        return "All " + valid + " were already recorded. Nothing added (" +
          total + " memos now).";
      },
      fileReadFail:"Couldn't read the file. Please choose it again.",
      errTimeout:"It took too long, so it was stopped. Please try again.",
      errShape:"Couldn't read the instance's response. Please wait a bit and try again.",
      errNotFound:function(h){
        return "Couldn't find " + h + ". Please check the account name and instance.";
      },
      errNoLogin:"This instance doesn't let posts be fetched without logging in.",
      errRate:"Too many requests right now. Please wait a bit and try again.",
      errHttp:function(status){
        return "Couldn't fetch posts (error " + status + "). Please wait a bit and try again.";
      },
      errConnect:"Couldn't connect to the instance. Please check the name, or wait a bit and try again.",
      snsBadHandle:"Please enter it in the form “@user@instance.example”.",
      importing:"Importing…",
      checking:function(h){ return "Checking " + h + "'s posts…"; },
      snsResult:function(o){
        var msg;
        if (o.added)
          msg = "Checked " + o.checked + (o.isNew ? " new posts" : " posts") +
            " and imported " + o.added + " new " +
            (o.added === 1 ? "one." : "ones.");
        else if (o.checked)
          msg = "Checked " + o.checked + (o.isNew ? " new posts" : " posts") +
            ". " + (o.isNew ? "There was nothing to import."
                            : "There were no new posts.");
        else if (o.sinceId)
          msg = "There were no new posts.";
        else
          msg = "There were no posts to import.";
        if (o.duplicates) msg += " (" + o.duplicates + " already recorded)";
        if (o.excluded) msg += " (" + o.excluded + " excluded)";
        msg += " " + o.total + (o.total === 1 ? " memo" : " memos") + " now.";
        return msg;
      },
      importedToast:function(n){
        return "Imported " + n + (n === 1 ? " post" : " posts");
      },
      showPassphrase:"Show a passphrase",
      passphraseLabel:"Passphrase",
      copyPassphrase:"Copy",
      snsChallengeNote:function(h){
        return "To confirm this account is yours, paste this passphrase into the bio or profile fields of " +
          h + " for a moment and save. Then press “Verify”.";
      },
      verifyPassphrase:"Verify", verifying:"Verifying…",
      cancelChallenge:"Cancel",
      snsVerifyingStatus:function(h){
        return "Checking " + h + "'s profile…";
      },
      snsPassNotFound:"The passphrase wasn't in the profile yet. Paste it into the bio or profile fields, save, wait a moment, then press “Verify” again.",
      snsVerifiedNote:"Confirmed — you can remove the passphrase from your profile now. ",
      snsPassSelectHint:"Passphrase selected — please copy it.",
      unlinked:"Unlinked. The imported memos stay in the room."
    }
  };
  function t(key){
    var s = STR[lang][key];
    if (typeof s === "function")
      return s.apply(null, Array.prototype.slice.call(arguments, 1));
    return s;
  }
  function el(id){ return document.getElementById(id); }
  function applyLanguage(){
    /* an open why card would stay in the old language */
    if (typeof closeItemWhy === "function") closeItemWhy();
    /* the tidy box and its list follow the language too */
    if (typeof refreshTidyBoxUi === "function") refreshTidyBoxUi();
    document.documentElement.lang = lang;
    el("headDesc").textContent = t("desc");
    el("countLabel").textContent = t("countLabel");
    el("pngCopyBtn").setAttribute("aria-label", t("copyImage"));
    el("pngCopyBtn").title = t("copyImage");
    el("menuBtn").setAttribute("aria-label", t("menu"));
    el("menuBtn").title = t("menu");
    el("menuPanel").setAttribute("aria-label", t("menu"));
    el("settingsTitle").textContent = t("settings");
    el("setFreqLabel").textContent = t("freqLabel");
    el("setRoomLimitLabel").textContent = t("roomLimitLabel");
    el("setThemeLabel").textContent = t("themeLabel");
    Array.prototype.forEach.call(
      el("freqOpts").querySelectorAll("[data-per]"), function(btn){
        var n = parseInt(btn.getAttribute("data-per"), 10);
        btn.textContent = t("freqOption", n);
        btn.setAttribute("aria-pressed",
          n === settings.perItem ? "true" : "false");
      });
    Array.prototype.forEach.call(
      el("roomLimitOpts").querySelectorAll("[data-room-limit]"),
      function(btn){
        var v = btn.getAttribute("data-room-limit");
        btn.textContent = t("roomLimitOption",
                            v === "all" ? "all" : parseInt(v, 10));
        btn.setAttribute("aria-pressed",
          v === String(settings.roomLimit) ? "true" : "false");
      });
    Array.prototype.forEach.call(
      el("themeOpts").querySelectorAll("[data-theme]"), function(btn){
        var id = btn.getAttribute("data-theme");
        btn.querySelector(".set-name").textContent =
          STR[lang].themeNames[id] || id;
        btn.setAttribute("aria-pressed",
          id === settings.theme ? "true" : "false");
      });
    el("dashOverlay").setAttribute("aria-label", t("dashboard"));
    el("dashClose").textContent = t("dashBack");
    if (typeof syncDashBubble === "function") syncDashBubble();
    if (typeof syncDashTabs === "function") syncDashTabs();
    syncDashPeriodButtons();
    if (!el("dashOverlay").hidden &&
        typeof renderDashboard === "function" &&
        typeof memos !== "undefined") renderDashboard();
    el("snsSummary").textContent = t("sns");
    el("snsNote").textContent = t("snsNote");
    el("snsGuideSummary").textContent = t("snsGuide");
    el("snsGuideNote").textContent = t("snsGuideNote");
    el("snsGuideImg").alt = t("snsGuideAlt");
    el("snsGuideLink").setAttribute("aria-label", t("snsGuideEnlarge"));
    el("snsAccount").setAttribute("aria-label", t("mastodonAccount"));
    el("snsUnlinkBtn").textContent = t("unlink");
    el("snsPassCopy").textContent = t("copyPassphrase");
    el("snsPass").setAttribute("aria-label", t("passphraseLabel"));
    el("jsonSummary").textContent = t("pastMemos");
    el("exportBtn").textContent = t("exportJson");
    el("copyJsonBtn").textContent = t("copyJson");
    el("importBtn").textContent = t("importJson");
    el("clearBtn").textContent =
      (typeof clearArmed !== "undefined" && clearArmed)
        ? t("clearConfirm") : t("clearRoom");
    el("pngOverlay").setAttribute("aria-label", t("roomImage"));
    el("pngNote").textContent = t("pngNoteFail");
    el("pngImg").alt = t("roomImage");
    el("pngShare").textContent = t("share");
    el("pngDownload").textContent = t("download");
    el("pngClose").textContent = t("close");
    el("roomSvg").setAttribute("aria-label",
      t("roomAria", roomItemLimit()));
    el("meisterPos").setAttribute("aria-label", t("meisterAria"));
    var toggle = el("langToggle");
    toggle.textContent = lang === "en" ? "Language　日本語" : "言語　English";
    var toggleLabel = lang === "en" ? "日本語に切り替え" : "Switch to English";
    toggle.setAttribute("aria-label", toggleLabel);
    toggle.title = toggleLabel;
  }
  /* the hamburger opens the menu — SNS, JSON,
     settings and language all live in there; only the copy
     icon stays out. Choosing a setting applies and saves
     it at once and leaves the menu open, so colours and
     frequency can be tried in the room behind it. A tap
     elsewhere, or Escape, closes it. */
  (function wireMenu(){
    var btn = el("menuBtn"), panel = el("menuPanel");
    function setOpen(open){
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function(){ setOpen(panel.hidden); });
    document.addEventListener("click", function(ev){
      if (!panel.hidden && !panel.contains(ev.target) &&
          !btn.contains(ev.target)) setOpen(false);
    });
    document.addEventListener("keydown", function(ev){
      if (ev.key === "Escape" && !panel.hidden){
        setOpen(false); btn.focus();
      }
    });
    el("freqOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest ? ev.target.closest("[data-per]") : null;
      if (!opt) return;
      settings.perItem = parseInt(opt.getAttribute("data-per"), 10);
      saveSettings(); applyLanguage();
      if (typeof renderRoom === "function") renderRoom();
    });
    el("roomLimitOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest
        ? ev.target.closest("[data-room-limit]") : null;
      if (!opt) return;
      var v = opt.getAttribute("data-room-limit");
      settings.roomLimit = v === "all" ? "all" : parseInt(v, 10);
      saveSettings(); applyLanguage();
      if (typeof renderRoom === "function") renderRoom();
    });
    el("themeOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest ? ev.target.closest("[data-theme]") : null;
      if (!opt) return;
      settings.theme = opt.getAttribute("data-theme");
      saveSettings(); applyLanguage(); applyThemeVars();
      if (typeof renderRoom === "function") renderRoom();
    });
  })();
  el("langToggle").addEventListener("click", function(){
    lang = lang === "en" ? "ja" : "en";
    try{ localStorage.setItem(LANG_KEY, lang); }catch(e){}
    applyLanguage();
    /* status lines from before the switch would stay in
       the old language, so they start over — except the
       clear warning and an in-progress sync, which are
       restated in the new language */
    el("status").textContent =
      (typeof clearArmed !== "undefined" && clearArmed)
        ? t("clearWarning") : "";
    el("snsStatus").textContent =
      (typeof snsBusy !== "undefined" && snsBusy && snsCheckingHandle)
        ? t("checking", snsCheckingHandle) : "";
    if (typeof refreshSnsUi === "function") refreshSnsUi();
    if (typeof snsBusy !== "undefined" && snsBusy){
      el("snsSyncBtn").textContent = t("importing");
      el("snsLeadAction").textContent = t("importing");
    }
    if (typeof renderRoom === "function") renderRoom();
  });


  var KINDS = {
    nature:   { label:"自然",     color:"#8fb69a" },
    food:     { label:"たべもの", color:"#d8ac84" },
    movement: { label:"動き",     color:"#93b8c9" },
    feelings: { label:"気持ち",   color:"#dcb3c2" },
    making:   { label:"つくる",   color:"#b8aec9" },
    other:    { label:"その他",   color:"#aebbb2" }
  };
  var PALETTES = {
    nature:["#8fb69a","#a8c8ae","#7fae9f","#bcd3ac","#93b79b"],
    food:["#d6a184","#dfb083","#e3c88f","#cf8b8b","#e2c0cc"],
    movement:["#93b8c9","#8aa8b2","#a9c9d8","#d6a184","#e3c88f"],
    feelings:["#d8aab9","#eccdd3","#efc6ae","#c9bcd8","#ecd9ae"],
    making:["#b3a6c6","#c98f7a","#8aa8b2","#dcb287","#93b79b"],
    other:["#ddd0b2","#bfd0c4","#e3c6cd","#ecd9ae","#b9ccd8"]
  };

