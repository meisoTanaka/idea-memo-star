"use strict";
/* UI の文言（日本語のみ）とメニュー */
  var STR = {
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
    weatherRegion:"天気の地域", weatherUnselected:"未選択",
    weatherRegionNote:"天気の地域です。未選択のときは既定の座標を使います。",
    weatherLoading:"天気を取得しています…",
    weatherFail:"天気を取得できませんでした。",
    weatherRetry:"もう一度取得",
    weatherTendency:function(weather, metric, positive, days){
      var weatherName = { temp:"気温", humidity:"湿度",
        pressureDiff:"気圧" }[weather];
      var weatherSide = weather === "pressureDiff"
        ? (positive ? "上がった" : "下がった")
        : (positive ? "高い" : "低い");
      var metricSide = {
        posts:"投稿が多め",
        tone:"ネガポジがポジ寄り",
        night:"夜中の投稿が多め"
      }[metric];
      return "この期間は、" + weatherName + "が" +
        weatherSide + "日ほど" + metricSide +
        "でした（" + days + "日）。";
    },
    weatherTendencyNote:"偶然の可能性もあります。無関係なデータでも20回に1回ほどは表示される基準（5%、推定）です。原因を示すものではありません。",
    weatherCreditBefore:"出典：",
    weatherCreditAfter:"（CC BY 4.0、日平均に加工）",
    compareTabsLabel:"くらべる種類",
    compareTab24h:"24時間",
    compareTab7d:"7日", compareTab30d:"30日",
    dashCompareTitle:function(length){
      return "直近" + length + "と普段";
    },
    dashCompareRecentCol:function(length){
      return "直近" + length;
    },
    dashCompareUsualCol:"普段（中央値）",
    dashCompareTrendCol:"見え方",
    dashComparePosts:"投稿数", dashCompareBurst:"連投時間",
    dashCompareTone:"ネガポジ差", dashCompareNight:"夜中（0–6時）",
    dashCompareSummary:function(curLabel, curRange, n){
      return curLabel + " " + curRange + " ・ 普段（中央値） " +
        (n ? "過去" + n + "期間分"
           : "そろった過去期間なし");
    },
    dashCompareHeadlineMore:function(usual){
      return "投稿は" + usual + "より多めに見えます。";
    },
    dashCompareHeadlineAbout:function(usual){
      return "投稿は" + usual + "と同じくらいに見えます。";
    },
    dashCompareHeadlineLess:function(usual){
      return "投稿は" + usual + "より少なめに見えます。";
    },
    dashCompareHeadlineNone:function(cur){
      return "普段（中央値）と比べる記録がそろっていないので、" +
        cur + "の分だけ出しています。";
    },
    dashCompareTrendMore:"多め", dashCompareTrendLess:"少なめ",
    dashCompareTrendAbout:"同じくらい",
    dashCompareTrendLonger:"長め", dashCompareTrendShorter:"短め",
    dashCompareTrendPos:"ポジ寄り", dashCompareTrendNeg:"ネガ寄り",
    dashCompareTrendNone:"—",
    dashCompareCount:function(n){ return n + "件"; },
    dashCompareDiff:function(n){ return (n > 0 ? "+" : "") + n; },
    dashCompareNoteFull:function(n, max){
      return "普段は、直近の直前から重ならない同じ長さの過去" +
        n + "期間（最大" + max + "期間）の中央値です。";
    },
    dashCompareNotePartial:function(firstDateTime, n, max){
      return "記録は" + firstDateTime + "からなので、" +
        "普段は過去" + n + "期間分（最大" + max +
        "期間）の中央値です。";
    },
    dashCompareNoteUsualShort:function(firstDateTime, cur){
      return "記録は" + firstDateTime + "からなので、" +
        "普段（中央値）は同じ長さにそろった過去期間がなく" +
        "「—」にしています。" + cur + "はそろっています。";
    },
    dashCompareNoteShort:function(firstDateTime, cur){
      return "記録は" + firstDateTime + "からなので、" +
        "普段（中央値）は同じ長さにそろった過去期間がなく" +
        "「—」にしています。" + cur +
        "は記録がある分だけ出しています。";
    },
    dashCompareNoteNoRecords:"記録がまだありません。" +
      "普段（中央値）は同じ長さにそろった過去期間がないので" +
      "「—」にしています。",
    dashCompareCredit:function(cur, max){
      return "定義：" + cur +
        "と普段（中央値）を比べます。期間は暦ではなく時刻で区切ります。" +
        "いまの時刻を右端にして、" + cur +
        "はその長さだけ前よりあとからいままでです。" +
        "普段は、" + cur +
        "の直前から重ならない同じ長さの過去期間を最大" + max +
        "期間並べ、投稿数・連投時間・ネガポジ差・夜中（0時から6時前まで）ごとに、" +
        "期間ごとの値の中央値を取ったものです" +
        "（期間数が偶数のときは真ん中2つの平均で、3.5件のような値になることがあります）。" +
        "使うのは、記録がその期間の始まり以前からある、完全にそろった期間だけです。" +
        "そろった期間が最大" + max +
        "期間に満たないときは、使えた期間数分の中央値を出し、記録の始まりと不足を表示します。" +
        "そろった期間が1つもないとき（記録がないときも同じです）は普段を「—」にして見え方を出しません。" +
        cur + "は記録がある分だけ出します。投稿のない期間は0として中央値に入ります。" +
        "境目の時刻ちょうどの投稿は古い側の期間に入り、いまちょうどの投稿は" + cur +
        "に入ります。いまより後の投稿はまだ数えません。" +
        "連投時間は、全記録で投稿間隔30分以内に3件以上つながった連投の最初から最後までを合計し、" +
        "始まった時刻が入る期間に全体を計上します（期間をまたいでも切りません。" +
        "始まりが使う期間の外のときは、どこにも入れません）。" +
        "ネガポジ差はポジの言葉の数からネガの言葉の数を引いたもので、言葉の数だけを見ています。" +
        "時刻がちょうど00:00:00.000Zの投稿は表示確認用のダミーとして数えず、記録の始まりにもしません。" +
        "「多め・少なめ」などの見え方は、普段（中央値）との差が、" +
        "投稿数と夜中とネガポジ差では1、連投時間では5分、または" +
        "普段の絶対値の2割のうち大きい方を超えたときに付けます（超えなければ「同じくらい」です）。" +
        "一言は投稿数をもとにした見え方で、断定ではありません。気持ちや体調を判定するものではありません。" +
        "「これまで」の表示期間には連動せず、保存はしません。";
    },
    dashCompareInfo:function(cur, max){
      return cur +
        "と普段（中央値）を比べます。期間は暦ではなく時刻で区切ります。" +
        "いまの時刻を右端にして、" + cur +
        "はその長さだけ前よりあとからいままでです。" +
        "普段は、" + cur +
        "の直前から重ならない同じ長さの過去期間を最大" + max +
        "期間並べ、投稿数・連投時間・ネガポジ差・夜中ごとに、" +
        "期間ごとの値の中央値を取ったものです" +
        "（期間数が偶数のときは真ん中2つの平均で、3.5件のような値になることがあります）。" +
        "使うのは、記録がその期間の始まり以前からある、完全にそろった期間だけです。" +
        "そろった期間が最大" + max +
        "期間に満たないときは、使えた期間数分の中央値を出し、記録の始まりと不足を表示します。" +
        "そろった期間が1つもないとき（記録がないときも同じです）は普段を「—」にして見え方を出しません。" +
        cur + "は記録がある分だけ出します。投稿のない期間は0として中央値に入ります。" +
        "境目の時刻ちょうどの投稿は古い側の期間に入り、いまちょうどの投稿は" + cur +
        "に入ります。いまより後の時刻の投稿はまだ数えません。" +
        "投稿数は期間の件数、連投時間は全記録で投稿間隔30分以内に3件以上つながった連投の最初から最後までの合計" +
        "（始まった時刻が入る期間に全体を計上し、期間をまたいでも切りません。" +
        "始まりが使う期間の外のときは、どこにも入れません）、" +
        "ネガポジ差はポジの言葉の数からネガの言葉の数を引いたもの、夜中は0時から6時前までの投稿数です。" +
        "時刻がちょうど00:00:00.000Zの投稿は表示確認用のダミーとして数えず、記録の始まりにもしません。" +
        "「多め・少なめ」などの見え方は、普段（中央値）との差が、" +
        "投稿数と夜中とネガポジ差では1、連投時間では5分、または" +
        "普段の絶対値の2割のうち大きい方を超えたときに付けます（超えなければ「同じくらい」です）。" +
        "一言は投稿数をもとにした見え方で、断定ではありません。言葉の数だけを見ていて、気持ちや体調の判定ではありません。" +
        "「これまで」の表示期間には連動しません。保存はせず、開くたびに記録から計算します。";
    },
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
    dashWaveInfo:"高さは1日あたりの投稿数（点はその日の件数）。色はネガポジの差で、ポジ多めは橙、ネガ多めは青、差が小さいほど灰色です。言葉の数だけで、気持ちの判定ではありません。天気との関係が強く出たときだけ、波の下に一言出ます（28日以上・4組だけ比較・偶然の可能性あり）。",
    dashHoursInfo:"1つの点が1件のメモで、横軸は日付、縦軸は時刻です（上が0時、下が24時）。上のうすい帯が夜中・早朝（0〜5時）で、点がそこに集まってくる時期が見えます。右端の山は、時間帯ごとの件数の形です。時期をタップすると、その時期の夜中・早朝の割合が出ます。黄色の点がマストドンから取り込んだもので投稿した時刻、控えめな色の点は手で記録したもの（記録した時刻）と由来不明の分です。由来を記録していない分（これまでの分やJSONから読み込んだ分）は「不明」です。表示期間は上のボタンで選べます。",
    dashBurstInfo:"1行が1日で、横軸は0時から24時までの時刻です。黄色い帯は連投で、件数が多いほど濃くなります。連投とは、投稿と投稿のあいだが30分以内でつながり、3件以上続いたものです（ちょうど30分でもつながります。1件だけの投稿と、2件だけの投稿は連投ではないので、帯は出ません）。連投の長さは最初の投稿から最後の投稿までで、日付をまたぐ連投は両日の行に分かれて出ますが、長さは全体で数えます。水色の帯は、表示期間の中で隣り合う投稿と投稿のあいだが3時間以上あいた空白です。表示期間の最初より前と最後よりあとは数えません。白っぽい部分は0時から6時です。数字は、表示期間の中で一番長い連投と一番長い空白です（一番長い空白が3時間未満のときは、水色の帯は出ません）。行をタップすると、その日にかかる一番長い連投と一番長い空白が出ます（日付をまたぐ場合も、長さは全体です）。表示期間の中の投稿だけで数えるので、期間の最初で切れた連投は、期間の中に残った分だけで数えます（残りが2件以下なら連投になりません）。表示期間は上のボタンで1週間・1か月・3か月から選べ、星空と下の棒グラフにも同じ期間が効きます。",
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
    clearWarning:"消えるもの：投稿（メモ）とそのバックアップ、小物の配置とお片付け箱、投稿の由来、日記、部屋の設定、言語、話題の不要語・まとめ語・下限、天気（地域と日ごと・今日の値）、生理の期間、Mastodonの連携先（解除されます）。もう一度押すと全部消えます。",
    cleared:"保存データを全部消しました。",
    privacyNote:"投稿はこの端末のブラウザに保存され、アプリの運営者には送られません。取得のときだけ、あなたのインスタンスとOpen-Meteoに接続します。送るのは座標と期間だけです。共用の端末では使わないでください。",
    roomImage:"部屋の画像", share:"共有", download:"ダウンロード",
    close:"閉じる",
    pngNoteFail:"コピーできませんでした。画像を長押しして保存・共有するか、ダウンロードしてください。",
    roomAria:function(cap){ return "画面の端まで壁と床が広がる部屋。床は投稿に応じて大理石、中央に敷いた葉の縁取りの丸い編みラグ（端は木の床）、濃い茶色の木、今みたいな淡い木、灰色のタイルカーペット、中央に敷いたピンクと白のヨーロピアンな絨毯（端は木の床）のどれかになります。右の壁の高いところに格子のない横長のフィックス窓があり、昼は太陽、夜は月がそこから見え（朝焼けと夕焼けは空の色だけです）、窓の外の空は時刻に合わせて朝焼け・昼・夕焼け・夜と変わり、今日の天気で雨粒・雪・雲の濃さも変わり（取得できないときは従来の空です）、雲がゆっくり流れ、光が部屋に差し込んで床に光だまりを作っています。左の壁と右の壁の下の方の窓は引き違いで開いていて、カーテンが少し揺れ、悲しい投稿が続くと少しずつ閉じて開きが狭くなり（完全には閉じず、白い光が残ります）、嬉しい投稿が続くと開きます。白いシーツのベッドにメイスターが座っています。左に横長の棚、右に机と木の椅子、手前に大きくソファとローテーブルがあり、右手前には観葉植物が常設されていて（12月1日から25日まではクリスマスツリー、12月26日から1月7日までは門松になります）、ほしが部屋の中に浮かんで小さく光っています。天井からは投稿に応じた照明（シャンデリア、モダンなペンダント、和風の行灯風、裸電球、ガラスシェード、星型ランプのどれか）が吊るされ、丸く白くぼんやり光ってゆっくり揺れています。ジャンルごとのメモの累計で、窓辺の飾り（形は今いちばん多いジャンルで変わり、自然は窓枠とプランターを這う蔦、たべものはハーブと小さな実、動きは窓の上部の線路をゆっくり走る小さな列車、気持ちは咲く花、つくるは紙のガーランドと吊る下がる折り紙、その他は多肉植物とサボテンになります）、キッチン棚、地図と玄関マット、厚いカーテンとクッション、作業台、積み重ねた箱などが増えて消えずに同居し、主ジャンルがはっきりするとソファ・棚・ベッド・机・ラグ・ローテーブルの形や素材もそのジャンルらしく変わり、家具ごとのテイスト（気持ちの白い猫足の棚や自然の木製の猫足の棚、パイプの棚、アンティークや武骨な机、ガラスやトレイ天板のローテーブル、ヨーロピアンやモダンなソファなど）も投稿の内容で人ごとに変わります。空気の中には主ジャンルに応じた花びらと葉、ピンぼけのような丸い光、紙飛行機、黄色く光るキラキラや薄いハート、星粒、シャボン玉のどれかが静かに漂い（最近約100件の投稿に鉄道・車・山・アニメ・ラーメン・カフェの固有名詞や言葉があれば、小さな列車・車・山・フィルム・ラーメン丼・カップが代わりに流れます）、嬉しい投稿が続くと増えて花びらや虹色のシャボン玉などが鮮やかになり、嬉しい投稿が多いときは黄色いキラキラが増えて降り、すごく嬉しいときは薄いハートが降り、普段や悲しい投稿が続くときはキラキラが少なく暗めになり、葉っぱだけになったりします。メモがたまると小物も増え、" + (cap === Infinity
      ? "小物は全部部屋に出て、手で箱に入れた分だけが、右下のフロアで日記とグラフと並んで同じ枠に入ったお片付け箱に入ります。"
      : "部屋の小物は" + cap + "個までで、ドラッグした小物と箱から戻した小物が優先され、超えた分は、右下のフロアで日記とグラフと並んで同じ枠に入ったお片付け箱に入ります。") + "小物とメイスターと箱はドラッグで動かせます。箱とグラフの間の日記をタップすると日記が開きます。"; },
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
    lifelog:"日記", lifelogShort:"日記",
    lifelogOpen:"日記を開く",
    lifelogTabsLabel:"日記の種類",
    lifelogTabUsual:"くらべる", lifelogTabTimeline:"これまで",
    lifelogBack:"← 部屋に戻る",
    lifelogNote:"日ごとに、その日の投稿の件数と、自動で決めた1件を「これまで」に残します。10分以内に続いた投稿はひとまとまりにして、件数が一番多いまとまりの代表をその日の1件にします（同じ件数のまとまりが複数あるときは、代表の強い方、新しい方を先にします）。代表は、まとまりの中で完成・作った系の言葉、リンク、長さの順で決めます。",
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
  };
  function t(key){
    var s = STR[key];
    if (typeof s === "function")
      return s.apply(null, Array.prototype.slice.call(arguments, 1));
    return s;
  }
  function el(id){ return document.getElementById(id); }
  function applyWording(){
    /* an open why card is restated with the wording */
    if (typeof closeItemWhy === "function") closeItemWhy();
    /* the tidy box and its list follow too */
    if (typeof refreshTidyBoxUi === "function") refreshTidyBoxUi();
    document.documentElement.lang = "ja";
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
    /* the weather region choice in the settings
       follows the saved region */
    if (typeof syncWeatherRegionUi === "function")
      syncWeatherRegionUi();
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
          STR.themeNames[id] || id;
        btn.setAttribute("aria-pressed",
          id === settings.theme ? "true" : "false");
      });
    el("dashOverlay").setAttribute("aria-label", t("dashboard"));
    el("dashClose").textContent = t("dashBack");
    if (typeof syncDashBubble === "function") syncDashBubble();
    if (typeof syncDashTabs === "function") syncDashTabs();
    /* the diary entry and, if open, the diary page */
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
  }
  /* the hamburger opens the menu — SNS, JSON and
     settings all live in there; only the copy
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
      saveSettings(); applyWording();
      if (typeof renderRoom === "function") renderRoom();
    });
    el("roomLimitOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest
        ? ev.target.closest("[data-room-limit]") : null;
      if (!opt) return;
      var v = opt.getAttribute("data-room-limit");
      settings.roomLimit = v === "all" ? "all" : parseInt(v, 10);
      saveSettings(); applyWording();
      if (typeof renderRoom === "function") renderRoom();
    });
    el("themeOpts").addEventListener("click", function(ev){
      var opt = ev.target.closest ? ev.target.closest("[data-theme]") : null;
      if (!opt) return;
      settings.theme = opt.getAttribute("data-theme");
      saveSettings(); applyWording(); applyThemeVars();
      if (typeof renderRoom === "function") renderRoom();
    });
  })();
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

