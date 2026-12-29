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
      dashGenreCredit:"出典：分類語彙表 新旧コード対応表（国立国語研究所、CC BY 4.0）＋アプリ独自のキーワード（一部は日本語ワードネット由来）＋Wikidata（CC0）の固有名詞。",
      dashPolarityCredit:"出典：日本語評価極性辞書 ver.1.0（東北大学 乾・岡崎研究室）小林ほか2005／東山ほか2008。名詞編は高村大也氏『単語感情極性対応表』の一部をシードデータとして利用。",
      dashHoursCredit:"出典：メモの時刻（マストドンから取り込んだものは投稿時刻、手で記録したものは記録時刻）。",
      dashOpen:"グラフを開く", dashBack:"← 部屋に戻る",
      dashBubble:"グラフ",
      dashTabsLabel:"グラフの種類",
      dashTabWave:"波", dashTabStar:"星空", dashTabStream:"流れ",
      dashTopics:"話題トップ5",
      dashTopicPeriodLabel:"話題の表示期間",
      dashNoDated:"日付のあるメモがまだありません。",
      dashTopicPeriod1w:"1週間", dashTopicPeriod3m:"3か月",
      dashTopicPeriod1y:"1年",
      dashTopicPeriodSoon:"まだ使えません",
      dashTopicRange:function(cur, prev){
        return "今 " + cur + " ・ ふだん " + prev;
      },
      dashTopicCounts:function(a, c, b, d){
        return "今 " + c + "件中" + a + "件 ・ ふだん " +
          d + "件中" + b + "件";
      },
      dashTopicLoading:function(done, total){
        return "辞書を読み込んでいます（" + done + " / " +
          total + "ファイル、約18MB。初回だけです）";
      },
      dashTopicCounting:"数えています…",
      dashTopicLoadFail:"辞書を読み込めませんでした。通信を確認して、もう一度試してください。",
      dashTopicRetry:"もう一度読み込む",
      dashTopicEmpty:"メモがまだありません。",
      dashTopicNoCurrent:"今の期間の投稿がありません。",
      dashTopicPastShort:"比べる過去の投稿が足りません。今の期間の直前7日ぶんまで記録がたまると出ます。",
      dashTopicNone:"今の期間で、ふだんより増えた言葉は見つかりませんでした。",
      dashTopicMore:"確認用に20位まで見る",
      dashTopicPostsTitle:function(word, n){
        return "「" + word + "」の今の期間の投稿（" + n + "件）";
      },
      dashTopicPostsClose:"投稿を閉じる",
      dashTopicEdit:"不要語・まとめ語・下限を編集",
      dashTopicStopLabel:"不要語（1行に1語。数えない言葉）",
      dashTopicAliasLabel:"まとめ語（1行に1つ。例：鯖→サーバー）",
      dashTopicMinLabel:"下限（今の期間でこの件数以上の言葉だけ）",
      dashTopicSave:"保存して数え直す",
      dashTopicReset:"初期に戻す",
      dashTopicSaved:"保存しました。",
      dashTopicSaveFail:"保存できませんでした。再読み込みで消えるかもしれません。",
      dashTopicCredit:"出典：kuromoji.js 0.1.2（Apache License 2.0）＋mecab-ipadic 2.7.0-20070801（NAIST・ICOTの条件。NOTICE.md参照）。",
      dashTopicInfo:"いちばん新しい投稿の日を右端にして、今の7日と、その直前の7日（重なりません）を比べます。投稿本文からURLと引用元の表記を取り除き、ハッシュタグは記号だけ外して言葉を残し、形態素解析で名詞（一般・固有名詞・サ変接続・形容動詞語幹・副詞可能。代名詞・数・接尾・非自立は除きます）を基本形で拾います。同じ投稿に何回出ても、その投稿では1件と数えます。今の期間で下限（初期値は5件）以上の言葉のうち、割合がふだんより増えたものだけを、増え方の偏り（対数尤度比 G2）の大きい順に出します。a＝今の期間でその言葉を含む投稿数、b＝直前の期間で含む投稿数、c＝今の全投稿数、d＝直前の全投稿数として、E1＝c(a+b)/(c+d)、E2＝d(a+b)/(c+d)、G2＝2(a ln(a/E1)＋b ln(b/E2))です（0の項は0）。時刻がちょうど00:00:00.000Zの投稿は、表示確認用のダミーとして数えません。比べる直前7日の途中からしか記録がないときは、過去が足りないものとして順位を出しません。言葉をタップすると、今の期間でその言葉を含む投稿だけがこの画面の中に出て、閉じると画面から消えます。集計はすべてこの端末の中で行い、本文を外へ送りません。",
      dashInfoLabel:function(name){ return name + "の説明"; },
      dashCopyLabel:function(name){ return name + "の画像をコピー"; },
      dashGenreInfo:"色の帯の太さが、その時期のジャンル割合です。帯をタップすると上位ジャンルが出ます。下の数字は全メモでの割合です。メモごとに当たった言葉の数で分け、複数に当たったらその分だけ分けます。当たらなければ「その他」です。部屋への反映は計算が違うので、割合は少し違います。",
      dashCoverageInfo:"点10個のうち、色がついた分が割合です。極性語（良い・悪い印象の言葉）が1つでも入っていたメモの割合で、低いと、ネガポジ推移は一部のメモだけで見ていることになります。当たらなかった＝普通・中立、ではありません。",
      dashWaveInfo:"横軸は時間です。波の高さは1日あたりの投稿数（前後の時期となめらかにつないだもの）で、高い時期ほど連投が多かった時期です。小さな点はその日の実際の件数です。高さは件数の平方根に比例させて圧縮しているので、件数が4倍の時期でも高さは2倍です（少ない時期も見えるようにするためです）。正確な件数はタップで出ます。波の色はネガポジの差です。明るい言葉（ポジ）が多めの時期は橙、つらい・悪い印象の言葉（ネガ）が多めの時期は青で、前後となめらかにつないだ1日あたりの差が小さいほど灰色（中立）に近く、差が大きいほど色が濃くなります（差が8語以上でいちばん濃くなります）。いちばん薄い灰色は判定できる言葉がなかった時期です。波をタップすると、その時期の1日あたり件数とポジ・ネガの数が出ます。言葉の数だけで、気持ちそのものの判定ではありません。表示期間は上のボタンで直近1週間・1か月・3か月から選べ、波・星空（連投の帯と棒も）・流れのグラフに効きます（流れタブの下の話題トップ5の期間は、話題の見出しの下のボタンで別に決まります）（いちばん新しいメモの日を右端にします）。期間より前のメモは全体のジャンル割合と判定カバー率にだけ入ります。",
      dashHoursInfo:"1つの点が1件のメモで、横軸は日付、縦軸は時刻です（上が0時、下が24時）。上のうすい帯が夜中・早朝（0〜5時）で、点がそこに集まってくる時期が見えます。右端の山は、時間帯ごとの件数の形です。時期をタップすると、その時期の夜中・早朝の割合が出ます。黄色の点がマストドンから取り込んだもので投稿した時刻、控えめな色の点は手で記録したもの（記録した時刻）と由来不明の分です。由来を記録していない分（これまでの分やJSONから読み込んだ分）は「不明」です。表示期間は上のボタンで選べます。",
      dashBurstInfo:"1行が1日で、横軸は0時から24時までの時刻です。青い帯は連投で、件数が多いほど濃くなります。連投とは、投稿と投稿のあいだが30分以内でつながり、3件以上続いたものです（ちょうど30分でもつながります。1件だけの投稿と、2件だけの投稿は連投ではないので、帯は出ません）。連投の長さは最初の投稿から最後の投稿までで、日付をまたぐ連投は両日の行に分かれて出ますが、長さは全体で数えます。緑の帯は、表示期間の中で隣り合う投稿と投稿のあいだが3時間以上あいた空白です。表示期間の最初より前と最後よりあとは数えません。紫の部分は0時から6時です。数字は、表示期間の中で一番長い連投と一番長い空白です（一番長い空白が3時間未満のときは、緑の帯は出ません）。行をタップすると、その日にかかる一番長い連投と一番長い空白が出ます（日付をまたぐ場合も、長さは全体です）。表示期間の中の投稿だけで数えるので、期間の最初で切れた連投は、期間の中に残った分だけで数えます（残りが2件以下なら連投になりません）。表示期間は上のボタンで1週間・1か月・3か月から選べ、星空と下の棒グラフにも同じ期間が効きます。",
      dashBurstBarInfo:"橙の棒が1日1本で、その日の連投合計時間です。連投とは、投稿と投稿のあいだが30分以内でつながり、3件以上続いたもので、長さは最初の投稿から最後の投稿までです。連投の時間は始まった日に全部計上します（日付をまたぐ連投も、始まった日の棒に入ります）。青い線は、最新日から7日ごとに区切った週の1日あたりの平均で、数字も出ます（端の週は、その週の日数で割ります）。灰色の点は、投稿はあったのに連投がなかった日（合計0分）です。数字は、期間合計と1日平均（期間の日数で割ったもの）です。棒をタップすると、その日の連投合計・連投の回数・投稿件数が出ます。表示期間の中の投稿だけで数えるので、期間の最初で切れた連投は、期間の中に残った分だけで数えます（残りが2件以下なら連投になりません）。表示期間は上のボタンで1週間・1か月・3か月から選べ、星空と上の帯にも同じ期間が効きます。",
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
      importJson:"JSONを読み込む", clearRoom:"保存データを全部消す",
      clearConfirm:"ほんとうに全部消す",
      clearWarning:"消えるもの：投稿（メモ）とそのバックアップ、小物の配置とお片付け箱、投稿の由来、ライフログ、部屋の設定、言語、話題の不要語・まとめ語・下限、Mastodonの連携先（解除されます）。もう一度押すと全部消えます。",
      cleared:"保存データを全部消しました。",
      privacyNote:"投稿はこの端末のブラウザに保存され、アプリの運営者には送られません。取得のときだけ、あなたのインスタンスに接続します。共用の端末では使わないでください。",
      roomImage:"部屋の画像", share:"共有", download:"ダウンロード",
      close:"閉じる",
      pngNoteFail:"コピーできませんでした。画像を長押しして保存・共有するか、ダウンロードしてください。",
      roomAria:function(cap){ return "画面の端まで壁と床が広がる部屋。床は投稿に応じて大理石、中央に敷いた葉の縁取りの丸い編みラグ（端は木の床）、濃い茶色の木、今みたいな淡い木、灰色のタイルカーペット、中央に敷いたピンクと白のヨーロピアンな絨毯（端は木の床）のどれかになります。右の壁の高いところに格子のない横長のフィックス窓があり、昼は太陽、夜は月がそこから見え（朝焼けと夕焼けは空の色だけです）、窓の外の空は時刻に合わせて朝焼け・昼・夕焼け・夜と変わり、雲がゆっくり流れ、光が部屋に差し込んで床に光だまりを作っています。左の壁と右の壁の下の方の窓は引き違いで開いていて、カーテンが少し揺れ、悲しい投稿が続くと少しずつ閉じて開きが狭くなり（完全には閉じず、白い光が残ります）、嬉しい投稿が続くと開きます。白いシーツのベッドにメイスターが座っています。左に横長の棚、右に机と木の椅子、手前に大きくソファとローテーブルがあり、右手前には観葉植物が常設されていて（12月1日から25日まではクリスマスツリー、12月26日から1月7日までは門松になります）、ほしが部屋の中に浮かんで小さく光っています。天井からは投稿に応じた照明（シャンデリア、モダンなペンダント、和風の行灯風、裸電球、ガラスシェード、星型ランプのどれか）が吊るされ、丸く白くぼんやり光ってゆっくり揺れています。ジャンルごとのメモの累計で、窓辺の飾り（形は今いちばん多いジャンルで変わり、自然は窓枠とプランターを這う蔦、たべものはハーブと小さな実、動きは窓の上部の線路をゆっくり走る小さな列車、気持ちは咲く花、つくるは紙のガーランドと吊る下がる折り紙、その他は多肉植物とサボテンになります）、キッチン棚、地図と玄関マット、厚いカーテンとクッション、作業台、積み重ねた箱などが増えて消えずに同居し、主ジャンルがはっきりするとソファ・棚・ベッド・机・ラグ・ローテーブルの形や素材もそのジャンルらしく変わり、家具ごとのテイスト（気持ちの白い猫足の棚や自然の木製の猫足の棚、パイプの棚、アンティークや武骨な机、ガラスやトレイ天板のローテーブル、ヨーロピアンやモダンなソファなど）も投稿の内容で人ごとに変わります。空気の中には主ジャンルに応じた花びらと葉、ピンぼけのような丸い光、紙飛行機、黄色く光るキラキラや薄いハート、星粒、シャボン玉のどれかが静かに漂い（最近約100件の投稿に鉄道・車・山・アニメ・ラーメン・カフェの固有名詞や言葉があれば、小さな列車・車・山・フィルム・ラーメン丼・カップが代わりに流れます）、嬉しい投稿が続くと増えて花びらや虹色のシャボン玉などが鮮やかになり、嬉しい投稿が多いときは黄色いキラキラが増えて降り、すごく嬉しいときは薄いハートが降り、普段や悲しい投稿が続くときはキラキラが少なく暗めになり、葉っぱだけになったりします。メモがたまると小物も増え、" + (cap === Infinity
        ? "小物は全部部屋に出て、手で箱に入れた分だけが、右下のフロアでノートとグラフと並んで同じ枠に入ったお片付け箱に入ります。"
        : "部屋の小物は" + cap + "個までで、ドラッグした小物と箱から戻した小物が優先され、超えた分は、右下のフロアでノートとグラフと並んで同じ枠に入ったお片付け箱に入ります。") + "小物とメイスターと箱はドラッグで動かせます。箱とグラフの間のノートをタップするとライフログが開きます。"; },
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
      lifelog:"ライフログ", lifelogShort:"ノート",
      lifelogOpen:"ライフログを開く",
      lifelogBack:"← 部屋に戻る",
      lifelogNote:"日ごとに、その日の投稿の件数と、自動で決めた1件を年表に残します。10分以内に続いた投稿はひとまとまりにして、件数が一番多いまとまりの代表をその日の1件にします（同じ件数のまとまりが複数あるときは、代表の強い方、新しい方を先にします）。代表は、まとまりの中で完成・作った系の言葉、リンク、長さの順で決めます。",
      lifelogTimeline:"年表",
      lifelogTimelineEmpty:"この期間の投稿はありません。",
      lifelogDayCount:function(n){ return n + "件"; },
      lifelogGroup:function(n){ return n + "件のまとまり"; },
      lifelogReasonMade:"完成・作った系の言葉",
      lifelogReasonLink:"リンクあり",
      lifelogReasonLong:"長め",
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
      dashGenreCredit:"Source: Bunrui Goihyo code correspondence table (NINJAL, CC BY 4.0) + this app’s own keywords (some derived from Japanese WordNet) + proper nouns from Wikidata (CC0).",
      dashPolarityCredit:"Source: Japanese Sentiment Polarity Dictionary ver.1.0 (Tohoku University, Inui-Okazaki Lab), Kobayashi et al. 2005 / Higashiyama et al. 2008. The noun volume used part of Hiroya Takamura's word sentiment polarity table as seed data.",
      dashHoursCredit:"Source: memo times — posting time for imported Mastodon posts, recording time for memos recorded by hand.",
      dashOpen:"Open the graphs", dashBack:"← Back to the room",
      dashBubble:"Graphs",
      dashTabsLabel:"Graph type",
      dashTabWave:"Wave", dashTabStar:"Stars", dashTabStream:"Flow",
      dashTopics:"Top 5 topics",
      dashTopicPeriodLabel:"Topic period",
      dashNoDated:"No memos with a date yet.",
      dashTopicPeriod1w:"1 week", dashTopicPeriod3m:"3 months",
      dashTopicPeriod1y:"1 year",
      dashTopicPeriodSoon:"Not available yet",
      dashTopicRange:function(cur, prev){
        return "Now " + cur + " · usually " + prev;
      },
      dashTopicCounts:function(a, c, b, d){
        return "now " + a + " of " + c + " · usually " +
          b + " of " + d;
      },
      dashTopicLoading:function(done, total){
        return "Loading the dictionary (" + done + " / " +
          total + " files, about 18 MB, first time only)";
      },
      dashTopicCounting:"Counting…",
      dashTopicLoadFail:"Couldn't load the dictionary. Check your connection and try again.",
      dashTopicRetry:"Load again",
      dashTopicEmpty:"No memos yet.",
      dashTopicNoCurrent:"No posts in the current period.",
      dashTopicPastShort:"Not enough past posts to compare with. This appears once records cover the 7 days before the current period.",
      dashTopicNone:"No word came up more often than usual in this period.",
      dashTopicMore:"See up to 20th place",
      dashTopicPostsTitle:function(word, n){
        return "Posts with “" + word + "” in this period (" + n + ")";
      },
      dashTopicPostsClose:"Close posts",
      dashTopicEdit:"Edit excluded words, merged words and the minimum",
      dashTopicStopLabel:"Excluded words (one per line)",
      dashTopicAliasLabel:"Merged words (one per line, e.g. 鯖→サーバー)",
      dashTopicMinLabel:"Minimum (words in at least this many current posts)",
      dashTopicSave:"Save and recount",
      dashTopicReset:"Back to the defaults",
      dashTopicSaved:"Saved.",
      dashTopicSaveFail:"Couldn't save. It may be gone after reloading.",
      dashTopicCredit:"Source: kuromoji.js 0.1.2 (Apache License 2.0) with mecab-ipadic 2.7.0-20070801 (NAIST / ICOT terms; see NOTICE.md).",
      dashTopicInfo:"The newest post's day is the right edge: the current 7 days are compared with the 7 days just before them, with no overlap. URLs and attribution lines are removed from each post, hashtag symbols are dropped but the word is kept, and nouns (general, proper, sahen, adjectival stems and adverb-capable; pronouns, numbers, suffixes and dependent nouns excluded) are taken in their basic form by morphological analysis. A word counts once per post however often it appears there. Of the words in at least the minimum number of current posts (5 by default) whose share rose against the previous period, the ones with the largest log-likelihood ratio G2 come first: with a = current posts containing the word, b = previous posts containing it, c = all current posts and d = all previous posts, E1 = c(a+b)/(c+d), E2 = d(a+b)/(c+d) and G2 = 2(a ln(a/E1) + b ln(b/E2)), zero terms counting as 0. Posts timestamped exactly 00:00:00.000Z are treated as display-test dummies and not counted. If records only start partway into the previous 7 days, no ranking is shown. Tapping a word shows only this period's posts containing it, inside this screen; closing removes them from the screen. Everything is counted on this device; post text is never sent anywhere.",
      dashInfoLabel:function(name){ return "About: " + name; },
      dashCopyLabel:function(name){ return "Copy image: " + name; },
      dashGenreInfo:"The thickness of each coloured band is that period’s share of the kind. Tap a band for its leading kinds. The numbers below are the shares over all memos. Each memo is split by the number of matched words, divided between kinds when several match; no match counts as other. The room is worked out differently, so its balance differs a little.",
      dashCoverageInfo:"The filled dots out of ten show the share. It is the share of memos containing at least one polarity word (a word with a good or bad impression). If this is low, the trend is based on only some of your memos. No match does not mean neutral.",
      dashWaveInfo:"Time runs left to right. The height of the wave is posts per day, smoothed into the periods either side, so a high stretch is a stretch of heavy posting; the small dots are each day\u2019s actual count. Height is compressed in proportion to the square root of the count, so a period with four times the posts stands twice as high (so quiet periods stay visible); tap for the exact numbers. The colour of the wave is the difference in tone: orange where bright words (positive) ran ahead and blue where hard or bad-impression words (negative) did. The smaller the smoothed difference per day, the closer the colour is to neutral grey; the larger the difference, the stronger the colour, reaching full strength at a difference of eight words or more. The palest grey is where no word matched. Tap the wave for that period\u2019s posts per day and positive / negative counts. It only counts words \u2014 it is not a judgment of how you actually felt. The period buttons above choose the latest week, month or three months for the wave, stars (and the burst bands and bars under them) and flow graphs at once, ending on the newest memo\u2019s day (the Top 5 topics under the flow graph has its own period buttons under its heading); memos before the window still count in the overall kind shares and the coverage.",
      dashHoursInfo:"One dot is one memo: date runs left to right and the time of day top (0h) to bottom (24h). The pale band at the top is night and early morning (0\u20135h), so a period when dots gather there is easy to see. The hill at the right edge is the shape of the counts by hour. Tap a period for its night / early-morning share. Mastodon posts are the yellow dots, at the time they were posted; memos recorded by hand (at the time they were recorded) and ones of unknown origin are muted. Memos with no recorded origin (older ones, and ones read in from JSON) are shown as unknown. The period buttons above choose how far back the picture runs.",
      dashBurstInfo:"One row is one day, and the time of day runs across it from 0h to 24h. A blue band is a burst, darker the more posts it holds. A burst is a run of 3 or more posts where each post follows the one before within 30 minutes (exactly 30 minutes still counts; a lone post, or just two posts, is not a burst and draws no band). A burst lasts from its first post to its last; one that runs past midnight is split between the two days\u2019 rows, but its length is the whole of it. A green band is a gap of 3 hours or more between neighbouring posts inside the chosen period; the quiet before the period\u2019s first post and after its last is not counted. The purple part is 0\u20136h. The numbers are the longest burst and the longest gap in the period; when the longest gap is under 3 hours, no green band shows. Tap a row for the longest burst and the longest gap touching that day, each at its whole length even past midnight. Only posts inside the chosen period are counted, so a burst cut by the start of the period counts only the posts inside it (and is no burst at all if two or fewer remain). The period buttons above choose the latest week, month or three months, and the same period moves the star field and the bar chart below.",
      dashBurstBarInfo:"One orange bar per day: that day\u2019s total burst time. A burst is a run of 3 or more posts where each post follows the one before within 30 minutes, lasting from its first post to its last, and its whole length is counted on the day it started, even when it runs past midnight. The blue line is the daily average for each week counted back in sevens from the latest day, with its number (a short week at the edge divides by its own days). A grey dot is a day that had posts but no burst, a total of 0m. The numbers are the period total and the daily average (divided by the days in the period). Tap a bar for that day\u2019s burst total, number of bursts and number of posts. Only posts inside the chosen period are counted, so a burst cut by the start of the period counts only the posts inside it (and is no burst at all if two or fewer remain). The period buttons above choose the latest week, month or three months, and the same period moves the star field and the bands above.",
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
      importJson:"Import JSON", clearRoom:"Delete all saved data",
      clearConfirm:"Really delete everything?",
      clearWarning:"This deletes: your posts (memos) and their backup, item positions and the tidy box, post origins, the lifelog, room settings, language, topic excluded/merged words and minimum, and your Mastodon link (it will be unlinked). Press again to delete everything.",
      cleared:"All saved data has been deleted.",
      privacyNote:"Your posts are saved in this device's browser and are never sent to the app's operator. The app connects to your instance only when fetching posts. Please don't use it on a shared device.",
      roomImage:"Picture of the room", share:"Share", download:"Download",
      close:"Close",
      pngNoteFail:"Couldn't copy. Long-press the image to save or share it, or download it.",
      roomAria:function(cap){ return "A room with walls and a floor reaching to the edges of the screen; the floor is marble, a round woven rug with a leaf border laid in the middle with wood floor round its edges, dark brown wood, pale wood, grey tile carpet, or a pink-and-white European rug laid in the middle with wood floor round its edges, depending on the posts. High on the right wall is a long fixed window with no lattice, the sun by day and the moon by night are visible through it (dawn and dusk are coloured sky alone), the sky outside follows the time of day through dawn, day, dusk and night, clouds drift slowly past, and sunlight streams into the room, pooling on the floor. The lower windows on the left and right walls are sliding windows, open, with curtains swaying a little, drawing gradually in when recent posts run sad (never fully closed, white light always left in the middle) and opening when they run happy. Meister sits on a bed with white sheets. There is a long shelf on the left, a desk and wooden chair on the right, a large sofa and low table in front, and a houseplant in the front right corner (it becomes a Christmas tree from December 1 to 25 and a kadomatsu from December 26 to January 7). Hoshi floats inside the room, glowing softly. A ceiling lamp — a chandelier, a modern pendant, a Japanese andon-style pendant, a bare bulb, a glass shade, or a star lamp, depending on the posts — hangs glowing in a soft round white light and swaying slowly. As memos of each kind add up, a window-side decoration whose shape follows the leading kind of post (ivy creeping over the frame and planter for nature, herbs and small berries for food, a small train running slowly on a track along the top of the window for movement, blooming flowers for feelings, a paper garland and hanging origami for making, succulents and a cactus for other), a kitchen shelf, a map and entry mat, thicker curtains and cushions, a work table, and stacked boxes appear and stay, several kinds coexisting in one room, and when one kind clearly dominates, the sofa, shelf, bed, desk, rug and low table themselves change shape and material to match it, and each piece's taste — a white cat-leg shelf for feelings, a wooden cat-leg shelf for nature, a pipe shelf, an antique or rugged desk, a glass or tray-top low table, a European or modern sofa — also varies from person to person with what they post. Petals and leaves, soft out-of-focus orbs of light, paper planes, yellow sparkles of light or pale hearts, star grains or soap bubbles drift quietly in the air depending on the main kind of post (when a railway, car, mountain, anime, ramen or cafe name appears in roughly the latest hundred posts, small trains, cars, mountains, film frames, ramen bowls or cups drift through instead); when recent posts are happy there are more of them and they turn vivid, happy posts let more yellow sparkles fall, very happy posts let pale hearts fall, and ordinary or sad posts leave only a few dimmer sparkles, thin the rest out, slow them down, or leave only leaves. Small items also appear as memos add up; " + (cap === Infinity
        ? "all of them are placed in the room, and only items put away by hand go in the tidy box beside the notebook and the graph entry, in the same frame at the lower right. "
        : "at most " + cap + " items are in the room at once, dragged items and items brought back from the box stay first, and the rest go in the tidy box beside the notebook and the graph entry, in the same frame at the lower right. ") + "The items, Meister and the box can be dragged. Tapping the notebook between the box and the graphs opens the lifelog."; },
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
      lifelog:"Lifelog", lifelogShort:"Notes",
      lifelogOpen:"Open the lifelog",
      lifelogBack:"← Back to the room",
      lifelogNote:"For each day, the timeline keeps the day's post count and one post picked automatically. Posts within ten minutes of each other form one group, and the representative of the day's largest group becomes that day's one (when groups tie for size, the stronger representative, then the newest, comes first). Inside a group the representative is picked by made-or-finished words first, then links, then length.",
      lifelogTimeline:"Timeline",
      lifelogTimelineEmpty:"No posts in this period.",
      lifelogDayCount:function(n){
        return n + (n === 1 ? " post" : " posts");
      },
      lifelogGroup:function(n){
        return "a group of " + n + (n === 1 ? " post" : " posts");
      },
      lifelogReasonMade:"a made-or-finished word",
      lifelogReasonLink:"has a link",
      lifelogReasonLong:"on the long side",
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
    /* the notebook entry and, if open, the lifelog page */
    if (typeof syncLifelogUi === "function") syncLifelogUi();
    syncDashPeriodButtons();
    if (!el("dashOverlay").hidden &&
        typeof renderDashboard === "function" &&
        typeof memos !== "undefined") renderDashboard();
    el("snsSummary").textContent = t("sns");
    el("snsNote").textContent = t("snsNote");
    el("privacyNote").textContent = t("privacyNote");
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

