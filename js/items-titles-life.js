"use strict";
/* 名前つきの小物（気持ち・つくる・暮らし） */
  /* ---- feelings / people ---- */
  function letterShape(t,c){
    if(/封筒/.test(t)) return aR(-24,-36,48,32,5,A_CREAM)+aP("-24,-36 24,-36 0,-16",A_WHITE)+
      aL("M-24 -36 L0 -16 L24 -36",A_GREY,2.6)+aHeart(0,-22,1.1,A_ROSE)+aR(14,-33,7,8,2,A_SKY);
    if(/瓶入り手紙/.test(t)) return aR(-6,-54,12,8,3,A_WOOD2)+
      aD("M-6 -47 L6 -47 L13 -36 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4 L-13 -36Z","#dcefe8")+
      aR(-8,-34,16,26,4,A_CREAM)+aL("M-5 -27 L5 -27 M-5 -20 L3 -20",A_GREY,2.4)+aHeart(0,-13,.8,A_ROSE);
    if(/伝言メモ|付箋メモ|伝言ボード|掲示板|寄せ書きボード|いってらっしゃいボード|おかえりボード/.test(t))
      return boardShape(t,c);
    return aR(-16,-50,32,48,4,A_WHITE)+aL("M-10 -40 L10 -40 M-10 -32 L10 -32 M-10 -24 L4 -24",A_GREY,2.8)+
      aHeart(9,-13,1.2,A_ROSE)+aP("16,-14 16,-2 4,-2",A_SKY);
  }
  function boardShape(t,c){
    var s=aR(-24,-48,48,44,5,A_WOOD)+aR(-20,-44,40,36,4,/掲示板|寄せ書き/.test(t)?A_CREAM:A_WHITE);
    if(/付箋/.test(t)) s+=aR(-16,-40,14,14,2,A_YELLOW)+aR(2,-38,14,14,2,A_PINK)+aR(-8,-22,14,14,2,A_MINT);
    else if(/いってらっしゃい/.test(t)) s+=aC(0,-32,9,A_YELLOW)+aL("M-14 -16 Q0 -22 14 -16",A_TEAL,3.4)+aP("10,-20 18,-16 10,-12",A_TEAL);
    else if(/おかえり/.test(t)) s+=aP("-13,-32 0,-43 13,-32 13,-30 -13,-30",A_POT)+aR(-9,-30,18,15,3,A_CREAM)+aHeart(0,-22,1,A_ROSE);
    else if(/伝言メモ/.test(t)) s+=aR(-15,-41,15,15,2,A_YELLOW)+aR(3,-39,14,14,2,A_PINK)+aHeart(0,-16,1,A_ROSE);
    else if(/寄せ書き/.test(t)) s+=aHeart(-10,-34,1,A_ROSE)+aStar(8,-36,5,A_YELLOW)+aL("M-14 -24 L4 -24 M-8 -16 L12 -16",A_GREY,2.6);
    else s+=aL("M-14 -36 L12 -36 M-14 -28 L8 -28 M-14 -20 L13 -20",A_GREY,2.8)+aHeart(13,-14,.9,A_ROSE)+aC(-15,-40,3,A_RED);
    return s;
  }
  function bookShape(t,c){
    var s=aR(-17,-48,34,46,5,c)+aR(-17,-48,8,46,4,A_WHITE)+aR(-5,-40,17,20,3,A_WHITE);
    if(/卒業アルバム/.test(t)) s+=aC(3,-34,5,A_PEACH)+aP("-4,-22 3,-29 12,-22",A_NAVY)+aStar(10,-38,4,A_YELLOW);
    else if(/写真集/.test(t)) s+=aC(8,-36,4,A_YELLOW)+aP("-4,-22 2,-34 12,-22",A_DEEP);
    else if(/アルバム/.test(t)) s+=aC(3,-33,4.6,A_YELLOW)+aP("-4,-22 3,-31 12,-22",A_LEAF);
    else if(/スクラップブック/.test(t)) s+=aR(-3,-39,12,14,2,A_SKY)+aC(3,-34,3,A_YELLOW)+aHeart(8,-18,.9,A_ROSE);
    else if(/交換日記/.test(t)) s+=aHeart(3,-30,1.3,A_ROSE)+aL("M-4 -18 L11 -18",A_WHITE,2.6);
    else if(/日記帳/.test(t)) s+=aStar(3,-30,6,A_YELLOW);
    else if(/辞書|図鑑/.test(t)) s=aR(-19,-48,38,46,5,c)+aR(-19,-48,9,46,4,A_WHITE)+
      aL("M-6 -38 L14 -38 M-6 -30 L14 -30 M-6 -22 L8 -22",A_WHITE,3.4)+(/図鑑/.test(t)?animalTitle("うさぎの置物",c):aC(9,-13,4.6,A_GOLD));
    else if(/絵本/.test(t)) s+=animalTitle("うさぎの置物",c).replace(/translate/g,"");
    else if(/漫画/.test(t)) s+=aR(-4,-39,7,8,2,A_SKY)+aR(5,-39,7,8,2,A_PINK)+aR(-4,-29,16,8,2,A_YELLOW);
    else if(/小説/.test(t)) s+=aC(3,-33,5,A_YELLOW)+aL("M-4 -22 Q3 -27 12 -22",A_TEAL,3);
    else if(/詩集/.test(t)) s+=petals(3,-30,8,A_PINK,A_YELLOW,5);
    else if(/楽譜/.test(t)) s+=aL("M-4 -36 L12 -36 M-4 -30 L12 -30 M-4 -24 L12 -24",A_GREY,2.2)+
      aC(0,-27,3,A_GREY)+aL("M3 -27 L3 -38",A_GREY,2.4)+aC(9,-33,3,A_GREY)+aL("M12 -33 L12 -44",A_GREY,2.4);
    else if(/地図帳/.test(t)) s+=aE(0,-32,8,6,A_LEAF,-18)+aE(9,-25,6,5,A_SKY,16);
    else if(/連絡帳/.test(t)) s+=aL("M-4 -36 L12 -36 M-4 -29 L12 -29 M-4 -22 L6 -22",A_GREY,2.6)+aStar(9,-14,5,A_YELLOW);
    else s+=aStar(3,-30,7,A_YELLOW);
    return s;
  }
  function giftShape(t,c){
    if(/プレゼント袋/.test(t)) return aL("M-9 -36 Q-9 -52 0 -52 Q9 -52 9 -36",A_ROSE,4)+
      aD("M-19 -36 L19 -36 L16 -3 L-16 -3Z",c)+aHeart(0,-19,1.4,A_WHITE)+aL("M-19 -36 L19 -36",A_WHITE,4);
    return aR(-19,-32,38,30,4,c)+aR(-22,-40,44,10,4,A_WHITE)+aL("M0 -40 L0 -3",A_ROSE,6)+
      aE(-8,-46,8,5,A_ROSE,-28)+aE(8,-46,8,5,A_ROSE,28);
  }
  function plushShape(t,c){
    if(/ハグするぬいぐるみ/.test(t)) return '<g transform="translate(-11 0) scale(.82)">'+plushShape("テディベア",A_PEACH)+'</g>'+
      '<g transform="translate(12 0) scale(.82)">'+plushShape("テディベア",A_SKY)+'</g>'+aHeart(0,-42,1.2,A_ROSE);
    if(/謝罪のぬいぐるみ/.test(t)) return plushShape("テディベア",c)+aR(-13,-16,26,13,4,A_WHITE)+aHeart(0,-10,.8,A_ROSE);
    if(t==="ぬいぐるみ") return quad({body:c,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1})+aHeart(0,-24,1.1,A_ROSE);
    if(/テディベア/.test(t)) return aC(-13,-42,7.6,c)+aC(13,-42,7.6,c)+aC(-13,-42,3.6,A_PEACH)+aC(13,-42,3.6,A_PEACH)+
      aE(0,-17,16,15,c)+aE(0,-14,9.6,10,A_CREAM)+aC(0,-36,13,c)+aE(0,-31,7,5.4,A_CREAM)+
      eye(-5,-38)+eye(5,-38)+aC(0,-33,2.4,A_BROWN)+smile(0,-29)+
      aE(-17,-22,6,10,c,28)+aE(17,-22,6,10,c,-28)+aE(-11,-3,8,5,c)+aE(11,-3,8,5,c);
    return null;
  }
  function feelingsTitle(t,c){
    if(/手紙|封筒|伝言|付箋|掲示板|寄せ書き|いってらっしゃい|おかえり/.test(t)) return letterShape(t,c);
    if(/絵はがき立て|はがき立て/.test(t)) return aL("M-20 0 L20 0 M-14 0 L-14 -30 M14 0 L14 -30",A_WOOD2,4)+
      aR(-19,-48,17,24,3,A_WHITE)+aR(2,-44,17,24,3,A_CREAM)+aC(-11,-40,4,A_YELLOW)+aP("-18,-27 -10,-36 -3,-27",A_LEAF)+
      petals(10,-34,6,A_PINK,A_YELLOW,5)+(/セット/.test(t)?aR(-24,-30,15,20,3,A_CREAM)+aHeart(-16,-20,.8,A_ROSE):"");
    if(/花束|ドライフラワー束/.test(t)) return (/置物/.test(t)?basePlinth(A_WOOD):"")+bouquetShape(t,c,/ドライ/.test(t));
    if(/交換日記|アルバム|日記帳|スクラップブック|連絡帳/.test(t)) return bookShape(t,c);
    if(/写真立て|家族写真|集合写真|写真額|似顔絵額|押し花額/.test(t)) return photoFrameShape(t,c);
    if(/誕生日ケーキ/.test(t)) return birthdayCakeShape(/ろうそく/.test(t));
    if(/招待状/.test(t)) return aR(-22,-38,44,34,5,A_WHITE)+aP("-22,-38 22,-38 0,-18",A_ROSE)+
      aHeart(0,-25,1.2,A_WHITE)+aC(-15,-12,3,A_GOLD)+aC(15,-12,3,A_GOLD);
    if(/干支/.test(t)) return quad({body:A_PEACH,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1})+aC(0,-56,9,A_RED)+aStar(0,-56,5.4,A_YELLOW);
    if(/風鈴/.test(t)) return aL("M0 -58 L0 -46",A_GREY,2.6)+aD("M-14 -30 A14 15 0 0 1 14 -30 L14 -26 L-14 -26Z",A_SKY)+
      aL("M-14 -26 L14 -26",A_WHITE,3.4)+aL("M0 -26 L0 -16",A_GREY,2.4)+aR(-7,-16,14,16,3,A_WHITE)+
      aHeart(0,-8,.8,A_ROSE)+aC(-8,-36,3,A_WHITE)+(/置物/.test(t)?basePlinth(A_WOOD):"");
    if(/ハート型の小物入れ/.test(t)) return aHeart(0,-24,2.2,c)+aL("M-18 -30 Q0 -22 18 -30",A_WHITE,3.4)+aC(0,-27,3.4,A_GOLD);
    if(/リボン付きギフト箱|プレゼント袋/.test(t)) return giftShape(t,c);
    var p=plushShape(t,c); if(p) return p;
    if(/花かんむり/.test(t)) return natureTitle(t,c);
    if(/バースデーバルーン|ハート型風船/.test(t)) return /ハート/.test(t)?
      aHeart(0,-40,1.9,A_ROSE)+aL("M0 -22 Q-6 -10 1 2",A_GREY,2.4) : balloonShape(A_ROSE)+aStar(0,-40,7,A_YELLOW);
    if(/パーティー帽子/.test(t)) return hatShape(t,c);
    if(/クラッカー/.test(t)) return '<g transform="rotate(24)">'+aP("-9,-34 9,-34 13,0 -13,0",A_ROSE)+
      aL("M-11 -22 L11 -22 M-12 -12 L12 -12",A_YELLOW,4)+'</g>'+
      aStar(-18,-44,6,A_YELLOW)+aStar(16,-50,5,A_SKY)+aC(24,-36,3.4,A_ROSE)+aC(-24,-30,3.2,A_TEAL)+
      aL("M-8 -40 q-6 -8 -13 -8 M8 -44 q6 -8 13 -7",A_GOLD,2.6);
    if(/紙吹雪/.test(t)){ var s="",cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT,A_LILAC],i;
      for(i=0;i<14;i++){ var x=-22+(i*37)%45, y=-52+(i*23)%46;
        s+=aR(x,y,7,4,2,cols[i%5]); } return s; }
    if(/ガーランド/.test(t)){ var s2=aL("M-28 -50 Q0 -34 28 -50",A_GREY,2.6),cols2=[A_ROSE,A_YELLOW,A_SKY,A_MINT],j;
      for(j=0;j<5;j++){ var x2=-22+j*11, y2=-46+Math.sin(j/4*Math.PI)*7;
        s2+=aP(x2+","+f1(y2)+" "+(x2+10)+","+f1(y2-1)+" "+(x2+5)+","+f1(y2+13),cols2[j%4]); } return s2; }
    if(/提灯|ちょうちん/.test(t)) return aL("M0 -58 L0 -48",A_GREY,2.6)+aR(-8,-50,16,6,3,A_BROWN)+
      aE(0,-28,17,19,/ちょうちん/.test(t)?A_ROSE:A_YELLOW)+
      aL("M-16 -36 Q0 -30 16 -36 M-17 -27 Q0 -21 17 -27 M-15 -18 Q0 -13 15 -18",A_ORANGE,2.6)+
      aR(-8,-10,16,6,3,A_BROWN)+aL("M0 -4 L0 3",A_RED,3);
    if(/クリスマスリース|紅葉のリース/.test(t)) return wreathShape(t,c);
    if(/クリスマスツリー飾り/.test(t)) return aR(-5,-8,10,8,3,A_BROWN)+aP("-20,-8 20,-8 0,-34",A_DGREEN)+
      aP("-15,-26 15,-26 0,-48",A_LEAF)+aStar(0,-52,7,A_YELLOW)+aC(-9,-20,3.4,A_RED)+aC(8,-28,3.4,A_GOLD)+aC(-4,-36,3,A_ROSE);
    if(/七夕飾り/.test(t)) return aL("M0 0 L0 -56",A_DGREEN,4)+leafAt(-12,-50,11,5,-34)+leafAt(12,-54,11,5,30,A_MINT)+
      aR(-20,-44,9,20,3,A_ROSE)+aR(11,-40,9,20,3,A_SKY)+aStar(0,-34,7,A_YELLOW)+aL("M-15 -24 L-15 -14 M15 -20 L15 -10",A_GREY,2);
    if(/ひな人形/.test(t)) return aR(-26,-6,52,6,3,A_RED)+
      aD("M-20 -6 L-14 -34 L-4 -34 L2 -6Z",A_TEAL)+aC(-9,-40,7,A_PEACH)+aP("-15,-45 -3,-45 -9,-53",A_GREY)+
      aD("M4 -6 L10 -34 L20 -34 L26 -6Z",A_ROSE)+aC(15,-40,7,A_PEACH)+aC(15,-48,4,A_GOLD)+
      eye(-11,-41)+eye(-7,-41)+eye(13,-41)+eye(17,-41);
    if(/こいのぼり/.test(t)) return aL("M-24 2 L-24 -56",A_GREY,4)+
      aD("M-24 -52 Q2 -60 24 -48 Q10 -40 -2 -43 Q8 -36 22 -38 Q2 -26 -24 -34Z",A_BLUE)+
      aC(-16,-47,4,A_WHITE)+eye(-16,-47)+aL("M-8 -52 Q-4 -44 -8 -37 M4 -50 Q8 -43 4 -37",A_WHITE,2.8)+
      aD("M-24 -30 Q-4 -36 14 -28 Q2 -22 -8 -24 Q2 -18 12 -20 Q-6 -10 -24 -18Z",A_ROSE)+aC(-17,-26,3.2,A_WHITE);
    if(/抱き枕/.test(t)) return aR(-13,-52,26,52,13,c)+aC(0,-40,8,A_WHITE)+eye(-3,-41)+eye(3,-41)+smile(0,-36)+
      aC(-6,-36,2.6,A_ROSE)+aC(6,-36,2.6,A_ROSE)+aHeart(0,-18,1.2,A_WHITE);
    if(/ビーズクッション/.test(t)) return chairShape(c,"beanbag");
    if(/クッション/.test(t)) return cushionShape(/休息/.test(t)?A_MINT:c,/ハート/.test(t)?"heart":"plain");
    if(/電気ひざ掛け|電気毛布/.test(t)) return aR(-22,-32,44,30,9,/ひざ/.test(t)?A_ROSE:c)+aL("M-22 -22 L22 -22 M-22 -13 L22 -13",A_WHITE,3)+aL("M14 -6 Q24 -2 22 4",A_GREY,3)+aP("22,4 27,-2 29,6",A_GOLD);
    if(/毛布|ひざ掛け/.test(t)) return aR(-22,-30,44,28,/ひざ/.test(t)?9:9,/ひざ/.test(t)?A_ROSE:c)+aR(-22,-30,44,10,5,A_WHITE)+
      aL("M-22 -14 L22 -14",A_WHITE,3.4)+aStar(0,-22,6,A_YELLOW)+aL("M-16 -2 L-16 4 M-6 -2 L-6 4 M5 -2 L5 4 M15 -2 L15 4",c,3);
    if(/こたつ/.test(t)) return aD("M-26 -22 L26 -22 L20 -2 L-20 -2Z",A_ROSE)+aR(-28,-30,56,9,4,A_WOOD)+
      aL("M-20 -14 Q0 -8 20 -14",A_WHITE,3.4)+aC(-10,-36,5,A_PEACH)+aC(11,-36,5,A_PEACH);
    if(/湯たんぽ/.test(t)) return aR(-16,-36,32,34,13,c)+aR(-8,-44,16,10,5,A_GREY)+
      aHeart(0,-19,1.3,A_WHITE)+steam(-18,-40)+steam(18,-40);
    if(/お茶セット|ティーポットセット|ハーブティーセット/.test(t))
      return teapotShape(c)+aD("M14 -14 L27 -14 L25 -3 Q20 0 16 -3Z",A_WHITE)+aE(20.5,-14,6.5,2.4,"#c98a5f")+
        (/ハーブ/.test(t)? leafAt(-18,-8,8,4,-28,A_LEAF):/お茶セット/.test(t)? aD("M-28 -12 L-16 -12 L-18 -3 L-26 -3Z",A_WHITE)+aE(-22,-12,6,2.2,"#c98a5f"):"");
    if(/クッキー缶/.test(t)) return aR(-20,-34,40,32,6,c)+aR(-22,-41,44,10,5,A_WHITE)+
      aC(0,-19,9,"#e8c49a")+aC(-3,-22,2,A_BROWN)+aC(4,-16,2,A_BROWN);
    if(/キャンディ瓶/.test(t)) return aR(-15,-38,30,38,8,"#dcefe8")+aR(-16,-45,32,9,4,A_ROSE)+
      aC(-7,-26,6,A_ROSE)+aC(7,-29,6,A_SKY)+aC(0,-15,6.4,A_YELLOW)+aC(-9,-11,5,A_MINT)+aC(9,-12,5,A_LILAC);
    if(/はちみつレモン/.test(t)) return aC(-9,-18,13,A_YELLOW)+aC(12,-24,11,"#f6e3a1")+
      aL("M-16 -24 Q-9 -18 -2 -24 M5 -30 Q12 -24 19 -30",A_WHITE,2.8)+honeyJarShape().replace(/translate/g,"");
    if(/りんごのコンポート/.test(t)) return bowlFood(A_ROSE,aE(-9,-29,8,6,A_RED,-18)+aE(7,-30,8,6,A_ROSE,16)+
      leafAt(0,-36,7,3.6,-20,A_DGREEN),A_WHITE);
    if(/スープジャー/.test(t)) return aR(-14,-42,28,42,9,c)+aR(-15,-50,30,11,5,A_WHITE)+
      aL("M-14 -28 L14 -28",A_WHITE,3.6)+aHeart(0,-17,1,A_WHITE)+steam(0,-56);
    if(/花見弁当/.test(t)) return bentoShape(t,c)+petals(-20,-44,7,A_PINK,A_YELLOW,5)+petals(20,-48,6,A_ROSE,A_YELLOW,5);
    if(/弁当/.test(t)) return bentoShape(t,c);
    if(/ピクニックバスケット/.test(t)) return aL("M-15 -30 Q0 -54 15 -30",A_BROWN,4.4)+
      aD("M-23 -30 L23 -30 L18 -3 L-18 -3Z",A_WOOD)+aL("M-21 -20 L21 -20 M-19 -11 L19 -11",A_WOOD2,3)+
      aP("-23,-30 23,-30 18,-38 -18,-38",A_ROSE)+aC(-8,-40,4.6,A_RED)+aE(8,-41,7,4.4,A_SAND,-16);
    if(/レジャーシート/.test(t)) return natureTitle(t,c);
    if(/ベンチ/.test(t)) return benchShape(c);
    if(/水筒型マグカップ/.test(t)) return bottleShape(c,"heart");
    if(/椅子|ロッキングチェア|ハンモックチェア/.test(t)){
      var ch=chairShape(/子ども/.test(t)?A_YELLOW:c,/ロッキング/.test(t)?"rocking":/ハンモック/.test(t)?"hammock":"plain");
      if(/窓辺/.test(t)) ch=aR(-26,-58,30,42,4,"#cfe8ef")+aL("M-11 -58 L-11 -16 M-26 -37 L4 -37",A_WHITE,3)+aC(-19,-50,4,A_YELLOW)+ch;
      if(/読み聞かせ/.test(t)) ch+=bookShape("絵本",A_ROSE);
      return ch;
    }
    if(/座布団/.test(t)) return (/縁側/.test(t)?aR(-28,-6,56,7,3,A_WOOD)+aL("M-20 -6 L-20 1 M0 -6 L0 1 M20 -6 L20 1",A_WOOD2,2.6):"")+aP("-26,-8 0,-18 26,-8 0,3",/縁側/.test(t)?A_TEAL:c)+aP("-18,-9 0,-15 18,-9 0,-1",A_WHITE)+aC(0,-8,3.4,A_ROSE);
    if(/畳型ラグ|ただいまマット|玄関マット|石畳柄の玄関マット/.test(t)) return rugShape(t,/玄関/.test(t)?A_TEAL:c)+
      (/ただいま/.test(t)? aHeart(0,-16,1,A_ROSE):"");
    if(/暖炉/.test(t)) return aR(-24,-48,48,46,5,"#c98b8b")+aD("M-14 -4 L-14 -28 A14 14 0 0 1 14 -28 L14 -4Z","#8a6a6a")+
      aL("M-9 -8 L8 -13 M8 -8 L-7 -14",A_BROWN,4.6)+aD("M0 -34 Q10 -22 5 -13 Q2 -9 0 -12 Q-3 -9 -6 -14 Q-10 -24 0 -34Z",A_ORANGE)+
      aR(-27,-54,54,8,4,A_WOOD)+aC(-16,-58,4,A_RED)+aC(16,-58,4,A_LEAF);
    if(/ストーブ/.test(t)) return stoveShape(t,c);
    if(/電気ひざ掛け|電気毛布/.test(t)) return aR(-22,-32,44,30,9,c)+aL("M-22 -22 L22 -22 M-22 -13 L22 -13",A_WHITE,3)+
      aL("M14 -6 Q24 -2 22 4",A_GREY,3)+aP("22,4 27,-2 29,6",A_GOLD);
    if(/アイマスク/.test(t)) return aL("M-24 -34 Q0 -44 24 -34",A_GREY,3.4)+
      aD("M-22 -36 Q-11 -44 0 -36 Q11 -44 22 -36 Q20 -20 9 -19 Q0 -24 -9 -19 Q-20 -20 -22 -36Z",c)+
      aStar(-11,-30,5,A_YELLOW)+aStar(11,-30,5,A_YELLOW);
    if(/耳栓ケース/.test(t)) return aR(-16,-28,32,24,10,c)+aL("M-16 -20 L16 -20",A_WHITE,3)+
      aD("M-9 -34 Q-4 -42 1 -34 L0 -27 L-8 -27Z",A_YELLOW)+aD("M5 -34 Q10 -42 15 -34 L14 -27 L6 -27Z",A_SKY);
    if(/バスボム/.test(t)) return aC(0,-18,16,A_LILAC)+aC(-6,-24,3.4,A_WHITE)+aC(7,-14,2.8,A_WHITE)+
      aC(-16,-36,5,"#e6f3f7")+aC(14,-40,6,"#dcefe8")+aC(2,-48,4.4,"#f6e8ee");
    if(/アロマキャンドル|ろうそく/.test(t)) return candleShape(c);
    if(/お香立て/.test(t)) return aE(0,-6,20,6,A_WOOD)+aL("M0 -8 L10 -44",A_BROWN,3.4)+aC(10,-45,3,A_ORANGE)+
      aL("M12 -50 q6 -6 1 -12 q-4 -5 1 -10",A_GREY,2.6);
    if(/足湯桶/.test(t)) return aD("M-22 -26 L22 -26 L17 -2 L-17 -2Z",A_WOOD)+aE(0,-26,22,6,"#cfe8ef")+
      aE(-8,-30,6,4,A_PEACH,-18)+aE(8,-30,6,4,A_PEACH,18)+steam(-13,-36)+steam(13,-36);
    if(/結婚指輪|指輪ケース/.test(t)){
      if(/ケース/.test(t)) return aR(-18,-22,36,20,6,A_ROSE)+aD("M-18 -22 L18 -22 L14 -40 L-14 -40Z",A_PINK)+
        '<circle cx="0" cy="-30" r="9" fill="none" stroke="'+A_GOLD+'" stroke-width="3.6"/>'+aP("-5,-42 0,-50 5,-42 0,-38",A_SKY);
      return '<circle cx="-8" cy="-20" r="14" fill="none" stroke="'+A_GOLD+'" stroke-width="5"/>'+
        '<circle cx="10" cy="-16" r="12" fill="none" stroke="#e8c96b" stroke-width="5"/>'+
        aP("-13,-38 -8,-47 -3,-38 -8,-34",A_SKY);
    }
    if(/ネックレス/.test(t)) return aL("M-18 -52 Q0 -14 18 -52",A_GOLD,3)+aHeart(0,-22,1.5,A_ROSE)+aC(-13,-40,2.6,A_GOLD)+aC(13,-40,2.6,A_GOLD);
    if(/ブレスレット|ミサンガ/.test(t)) return '<circle cx="0" cy="-24" r="18" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aC(-13,-37,4,A_ROSE)+aC(13,-37,4,A_SKY)+aC(0,-6,4.4,A_YELLOW)+(/ミサンガ/.test(t)?aL("M-16 -34 Q0 -24 16 -34 M-18 -24 Q0 -14 18 -24",A_WHITE,2.6):aStar(0,-24,6,A_WHITE));
    if(/イヤリング/.test(t)) return aC(-12,-46,4,A_GOLD)+aC(12,-46,4,A_GOLD)+
      aL("M-12 -42 L-12 -34 M12 -42 L12 -34",A_GOLD,2.6)+aHeart(-12,-24,1.3,A_ROSE)+aHeart(12,-24,1.3,A_ROSE);
    if(/ヘアピン/.test(t)) return aL("M-18 -14 L14 -40 M-12 -8 L20 -34",A_GOLD,4.4)+
      petals(16,-42,8,A_PINK,A_YELLOW,5)+aC(-19,-12,3.6,A_ROSE);
    if(/リボンヘアゴム/.test(t)) return '<circle cx="0" cy="-18" r="13" fill="none" stroke="'+A_ROSE+'" stroke-width="5"/>'+
      aE(-11,-38,10,6,A_PINK,-28)+aE(11,-38,10,6,A_PINK,28)+aC(0,-36,5,A_ROSE);
    if(/帽子掛け|コート掛け|コートフック/.test(t)) return aL("M0 0 L0 -54",A_WOOD2,5)+
      aL("M0 -48 L-18 -40 M0 -48 L18 -40 M0 -36 L-16 -29 M0 -36 L16 -29",A_WOOD2,4)+
      hatShape("帽子",A_SAND)+(/コート/.test(t)? '<g transform="translate(14 6) scale(.72)">'+garmentShape("coat",A_TEAL)+'</g>':"");
    if(/傘立て/.test(t)) return gearTitle(t,c);
    if(/ドアベル/.test(t)) return aR(-13,-48,26,42,7,A_CREAM)+aC(0,-34,7,A_GOLD)+aL("M-5 -20 L5 -20",A_GREY,3.4)+aHeart(0,-13,.8,A_ROSE);
    if(/表札/.test(t)) return aR(-22,-42,44,30,6,A_WOOD)+aL("M-14 -32 L14 -32 M-10 -23 L10 -23",A_WHITE,3.6)+petals(16,-38,5.4,A_PINK,A_YELLOW,5);
    if(/郵便受け/.test(t)) return aL("M0 0 L0 -18",A_GREY,5)+aR(-21,-46,42,29,8,A_RED)+aR(-14,-40,28,6,3,A_GREY)+
      aR(-10,-30,20,12,3,A_WHITE)+aHeart(0,-24,.8,A_ROSE);
    if(/鍵束|キーホルダー/.test(t)) return keysShape(t);
    if(/財布/.test(t)) return aR(-21,-34,42,30,8,c)+aL("M-21 -24 L21 -24",A_WHITE,3)+aC(13,-15,4.6,A_GOLD)+aR(-16,-42,24,10,4,"#f6e3a1");
    if(/ハンドバッグ|トートバッグ|ポーチ/.test(t)) return bagShape(t,c);
    if(/赤ちゃんの靴/.test(t)) return shoePair(A_ROSE,A_WHITE);
    if(/ベビー服/.test(t)) return garmentShape("baby",c);
    if(/哺乳瓶/.test(t)) return aD("M-6 -48 Q0 -58 6 -48 L7 -40 L-7 -40Z",A_PEACH)+aR(-9,-41,18,8,3.6,A_SKY)+
      aD("M-11 -34 L11 -34 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",A_WHITE)+aL("M-13 -24 L13 -24 M-13 -15 L13 -15","#dcefe8",3);
    if(/おしゃぶり/.test(t)) return aE(0,-34,15,10,A_SKY)+aD("M-6 -26 Q0 -12 6 -26Z",A_PEACH)+
      '<circle cx="0" cy="-12" r="9" fill="none" stroke="'+A_ROSE+'" stroke-width="4.4"/>';
    if(/よだれかけ/.test(t)) return aD("M-18 -46 Q0 -34 18 -46 L14 -14 Q0 -4 -14 -14Z",c)+
      aD("M-10 -43 Q0 -37 10 -43 Q8 -34 0 -33 Q-8 -34 -10 -43Z",A_WHITE)+aHeart(0,-20,1.1,A_WHITE);
    if(/ベビーベッド/.test(t)) return aR(-26,-30,52,8,4,A_WHITE)+aL("M-22 -22 L-22 0 M22 -22 L22 0",A_WOOD2,4.6)+
      aL("M-22 -44 L22 -44 M-22 -44 L-22 -30 M22 -44 L22 -30 M-11 -44 L-11 -30 M0 -44 L0 -30 M11 -44 L11 -30",A_WOOD,3.6)+
      aC(-12,-34,6,A_PEACH)+aD("M-18 -30 Q-6 -38 8 -30 L8 -26 L-18 -26Z",A_SKY);
    if(/木馬/.test(t)) return aL("M-24 -4 Q0 4 24 -4",A_WOOD2,5)+
      quad({body:A_WOOD,ear:"pointy",tail:"fluffy",accent:A_BROWN,snout:A_SAND})+aR(-6,-34,15,9,4,A_ROSE);
    if(/積み木/.test(t)) return blocksShape(t,c);
    if(/ランドセル/.test(t)) return bagShape(t,c);
    if(/通学帽子/.test(t)) return hatShape(t,c);
    if(/上履き袋|給食袋/.test(t)) return bagShape(t,c);
    if(/卒業証書筒/.test(t)) return '<g transform="rotate(24)">'+aR(-9,-52,18,52,8,A_NAVY)+
      aR(-9,-38,18,8,3,A_GOLD)+aC(0,-12,5,A_GOLD)+'</g>';
    if(/卒業アルバム/.test(t)) return bookShape("アルバム",c);
    if(/トロフィー/.test(t)) return aD("M-16 -52 L16 -52 Q15 -30 0 -27 Q-15 -30 -16 -52Z",A_GOLD)+
      aL("M-16 -48 Q-27 -46 -24 -36 Q-21 -29 -13 -31 M16 -48 Q27 -46 24 -36 Q21 -29 13 -31",A_GOLD,4.4)+
      aR(-4,-27,8,12,3,A_GOLD)+aR(-14,-15,28,8,3,A_BROWN)+aStar(0,-40,7,A_WHITE);
    if(/メダル/.test(t)) return aP("-12,-56 -3,-56 0,-34 -9,-30",A_BLUE)+aP("12,-56 3,-56 0,-34 9,-30",A_RED)+
      aC(0,-20,15,A_GOLD)+aStar(0,-20,8,A_YELLOW);
    if(/応援旗/.test(t)) return aL("M-18 2 L-18 -56",A_WOOD2,4.4)+aD("M-18 -56 Q2 -62 24 -52 Q4 -44 -18 -42Z",c)+aStar(2,-51,7,A_WHITE);
    if(/応援うちわ|うちわ/.test(t)) return aL("M0 -18 L0 2",A_WOOD2,5)+aC(0,-36,19,c)+(/応援/.test(t)?aStar(0,-36,8,A_YELLOW):aHeart(0,-36,1.4,A_WHITE));
    if(/メガホン/.test(t)) return '<g transform="rotate(-18)">'+aP("-24,-42 20,-54 20,-14 -24,-24",c)+
      aE(20,-34,6,20,A_WHITE)+aR(-18,-24,10,18,4,A_GREY)+'</g>'+aL("M24 -48 q7 6 0 12 M30 -54 q10 10 0 22",A_GOLD,3);
    if(/横断幕/.test(t)) return aL("M-28 -52 L-28 -6 M28 -52 L28 -6",A_WOOD2,4)+
      aR(-28,-52,56,30,4,A_WHITE)+aL("M-20 -42 L20 -42 M-14 -32 L14 -32",c,5)+aStar(0,-47,5,A_YELLOW);
    if(/拍手型|ハイタッチ型|握手型/.test(t)) return handsShape(t,c);
    if(/肩たたき棒/.test(t)) return aL("M-6 0 L10 -38",A_WOOD2,5)+aC(14,-44,10,c)+aC(10,-48,3.4,A_WHITE)+
      aL("M-18 -44 q-5 6 0 12 M24 -30 q6 5 2 12",A_GOLD,3);
    if(/お手伝いエプロン/.test(t)) return garmentShape("apron",A_ROSE);
    if(/応援タオル|バスタオル|ハンドタオル/.test(t)) return aR(-22,-44,44,38,7,/応援/.test(t)?A_ROSE:/バス/.test(t)?A_SKY:A_MINT)+
      aL("M-22 -34 L22 -34 M-22 -14 L22 -14",A_WHITE,4)+aStar(0,-24,7,A_WHITE);
    if(/星空観察用シート/.test(t)) return rugShape("ラグ",A_NAVY)+aStar(-12,-22,6,A_YELLOW)+aStar(10,-28,5,A_WHITE)+aStar(16,-14,4.4,A_YELLOW);
    if(/月見団子/.test(t)) return aP("-20,-6 20,-6 14,0 -14,0",A_WOOD)+
      aC(-11,-13,7.6,A_WHITE)+aC(0,-14,7.6,A_WHITE)+aC(11,-13,7.6,A_WHITE)+aC(-6,-25,7.2,A_WHITE)+aC(6,-25,7.2,A_WHITE)+aC(0,-36,7.2,A_WHITE)+
      aD("M16 -52 A13 13 0 1 0 16 -28 A10 10 0 1 1 16 -52Z",A_YELLOW);
    if(/花見弁当/.test(t)) return bentoShape(t,c)+petals(-20,-44,7,A_PINK,A_YELLOW,5)+petals(20,-48,6,A_ROSE,A_YELLOW,5);
    if(/雪景色のスノードーム/.test(t)) return aD("M-20 -12 A20 22 0 0 1 20 -12Z","#dcefe8")+
      aP("-12,-12 12,-12 0,-34",A_DGREEN)+aC(0,-37,3.4,A_YELLOW)+aC(-12,-28,2.4,A_WHITE)+aC(11,-24,2.4,A_WHITE)+aC(4,-18,2,A_WHITE)+
      aR(-22,-13,44,11,4,A_POT);
    if(/大きな傘/.test(t)) return '<g transform="scale(1.18)">'+umbrellaShape(c,false)+'</g>';
    if(/貝殻入りの瓶|どんぐり入りの瓶/.test(t)) return aR(-6,-54,12,8,3,A_WOOD2)+
      aD("M-6 -47 L6 -47 L14 -36 L14 -4 Q14 0 9 0 L-9 0 Q-14 0 -14 -4 L-14 -36Z","#dcefe8")+
      (/貝殻/.test(t)? aD("M-9 -8 L-12 -24 A12 12 0 0 1 8 -24 L4 -8Z",A_PEACH)+aC(7,-12,4.6,A_ROSE)
                     : aC(-6,-14,6.4,"#e0b184")+aC(6,-12,6,"#e8c49a")+aD("M-12 -18 Q-6 -26 0 -18Z",A_BROWN)+aD("M0 -16 Q6 -24 12 -16Z",A_BROWN));
    if(/山登り記念バッジ/.test(t)) return aC(0,-26,20,c)+aP("-14,-18 -4,-36 3,-26 8,-33 15,-18",A_WHITE)+aC(9,-38,4,A_YELLOW)+
      aL("M-8 -8 L-13 4 M8 -8 L13 4",A_ROSE,5);
    if(/水切り石/.test(t)) return aE(-8,-8,16,7,A_GREY,-8)+aE(10,-20,13,6,"#c9d4da",10)+aE(-4,-32,10,5,A_GREY,-6)+
      aL("M-24 0 q7 -5 14 0 q7 5 14 0 q7 -5 14 0",A_SKY,3);
    if(/猫の首輪/.test(t)) return '<circle cx="0" cy="-24" r="18" fill="none" stroke="'+A_ROSE+'" stroke-width="7"/>'+
      aC(0,-5,6,A_GOLD)+aL("M-4 -5 L4 -5",A_BROWN,2.4)+aHeart(0,-42,1,A_WHITE);
    if(/犬のリード/.test(t)) return aL("M-16 -48 Q18 -52 14 -28 Q11 -8 -8 -12",A_BLUE,5)+
      aR(-22,-54,15,10,5,A_GREY)+aC(-8,-12,5,A_GOLD)+aL("M-8 -12 L-2 -2",A_GREY,3.4);
    if(/鳥の羽根ペン/.test(t)) return aD("M8 -58 Q26 -44 18 -20 Q12 -4 -8 0 Q-2 -18 2 -34 Q4 -48 8 -58Z",A_WHITE)+
      aL("M8 -56 Q2 -28 -8 0",A_GREY,2.8)+aR(-18,-10,22,10,4,A_NAVY);
    if(/朝日の目覚ましランプ/.test(t)) return sunClockShape(t);
    if(/思い出箱|宝箱/.test(t)) return chestShape(t,c);
    if(/タイムカプセル/.test(t)) return '<g transform="rotate(24)">'+aR(-13,-50,26,50,13,A_GREY)+
      aL("M-13 -34 L13 -34 M-13 -16 L13 -16",A_WHITE,4)+aHeart(0,-25,1,A_ROSE)+'</g>';
    if(/押し花しおり/.test(t)) return natureTitle(t,c);
    if(/お守り/.test(t)) return aL("M0 -56 L0 -44",A_RED,3)+aD("M-14 -44 L14 -44 L17 -8 Q0 1 -17 -8Z",A_ROSE)+
      aL("M-14 -36 L14 -36",A_GOLD,4)+aStar(0,-22,7,A_WHITE)+aL("M0 -6 L0 4",A_RED,3.4);
    if(/絵馬/.test(t)) return aP("-22,-44 22,-44 22,-12 0,-2 -22,-12",A_WOOD)+
      animalTitle("うまの置物",c).replace(/translate/g,"")+aL("M-8 -44 Q0 -56 8 -44",A_RED,3);
    if(/願い事の星型飾り|星型ランプ/.test(t)) return aStar(0,-28,23,A_YELLOW)+eye(-4,-29)+eye(4,-29)+smile(0,-24)+
      (/ランプ/.test(t)? aR(-12,-6,24,5,2.5,A_WOOD):aL("M0 -51 L0 -58",A_GREY,2.6));
    if(/ハート型クッション/.test(t)) return cushionShape(c,"heart");
    if(/ハート型クッキー型/.test(t)) return aHeart(0,-24,2.1,A_GREY)+aHeart(0,-24,1.55,A_WHITE);
    if(/笑顔マグカップ/.test(t)) return drinkTitle(t,c);
    if(/泣き顔ティッシュケース|ティッシュケース/.test(t)) return tissueShape(t,c);
    return null;
  }
  function bentoShape(t,c){
    var s=aR(-24,-28,48,26,6,c)+aR(-26,-36,52,10,5,A_WHITE)+
      aL("M0 -26 L0 -4 M-24 -15 L24 -15",A_WHITE,3);
    if(/おにぎり/.test(t)) s+=aP("-17,-16 -6,-16 -11.5,-26",A_WHITE)+aC(11,-21,5.4,A_RED)+aC(12,-9,4.6,A_YELLOW);
    else if(/サンドイッチ/.test(t)) s+=aP("-20,-17 -4,-17 -20,-27",A_CREAM)+aP("4,-17 20,-17 4,-27",A_CREAM)+aC(0,-9,4.6,A_ROSE);
    else if(/フルーツ|花見/.test(t)) s+=aC(-12,-21,5.4,A_RED)+aC(11,-21,5.4,A_ORANGE)+aC(-11,-9,4.6,A_YELLOW)+aC(12,-9,4.6,A_LEAF);
    else s+=aC(-12,-21,5.6,A_YELLOW)+aC(11,-21,5.6,A_ROSE)+aC(-11,-9,4.8,A_LEAF)+aC(12,-9,4.8,A_ORANGE);
    return s;
  }
  function benchShape(c){
    return aL("M-20 -18 L-20 0 M20 -18 L20 0",A_WOOD2,5.4)+aR(-26,-26,52,9,4,c)+
      aL("M-20 -26 L-20 -48 M20 -26 L20 -48",A_WOOD2,4.6)+aR(-24,-52,48,8,4,c)+aR(-22,-40,44,7,3.4,A_WOOD);
  }
  function stoveShape(t,c){
    if(/電気ストーブ|ヒーター/.test(t)) return aR(-18,-44,36,40,8,/ヒーター/.test(t)?A_WHITE:A_GREY)+aR(-13,-39,26,26,6,"#f6d9c9")+
      aL("M-9 -34 L9 -34 M-9 -26 L9 -26 M-9 -18 L9 -18",A_ORANGE,4)+aL("M-12 -4 L-14 2 M12 -4 L14 2",A_GREY,4);
    return aR(-17,-38,34,34,8,c)+aR(-12,-33,24,20,6,"#f6d9c9")+
      aD("M0 -31 Q8 -22 4 -15 Q1 -12 0 -15 Q-2 -12 -5 -16 Q-8 -24 0 -31Z",A_ORANGE)+
      aL("M8 -38 L14 -50",A_GREY,4.6)+aL("M-12 -4 L-14 2 M12 -4 L14 2",A_GREY,4);
  }
  function candleShape(c){
    return aE(0,-4,19,5.4,A_GOLD)+aR(-11,-34,22,30,6,c)+aL("M-11 -26 Q-5 -20 0 -26 Q5 -32 11 -26",A_WHITE,4)+
      aL("M0 -34 L0 -40",A_BROWN,2.6)+aD("M0 -54 Q8 -44 0 -38 Q-8 -44 0 -54Z",A_YELLOW)+aC(0,-46,3,A_WHITE);
  }
  function blocksShape(t,c){
    var s=aR(-24,-20,21,20,3,A_ROSE)+aR(-2,-20,21,20,3,A_SKY)+aR(-13,-41,21,20,3,A_YELLOW)+
      aStar(-13.5,-10,6,A_WHITE)+aC(8.5,-10,5.4,A_WHITE)+aP("-2.5,-36 8,-36 2.5,-27",A_WHITE);
    if(/タワー/.test(t)) s+=aR(-8,-61,17,20,3,A_MINT)+aC(0.5,-51,4.6,A_WHITE);
    return s;
  }
  function handsShape(t,c){
    function hand(x,flip,col){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-8 -6 L-8 -34 Q-8 -44 0 -44 Q8 -44 8 -34 L8 -22 Q16 -28 17 -19 Q18 -10 8 -12 L8 -6Z",col)+
      aL("M-3 -42 L-3 -30 M3 -42 L3 -30",A_WHITE,2.4)+'</g>'; }
    if(/握手/.test(t)) return aD("M-28 -34 L-8 -26 L-12 -12 L-28 -18Z",A_BLUE)+aD("M28 -34 L8 -26 L12 -12 L28 -18Z",A_ROSE)+
      aE(0,-20,13,9,A_PEACH,-14)+aL("M-8 -26 Q0 -18 8 -26",A_WHITE,3);
    return hand(-13,1,A_PEACH)+hand(13,-1,A_PEACH)+
      (/拍手/.test(t)? aL("M-24 -48 l-5 -7 M0 -52 L0 -60 M24 -48 l5 -7",A_GOLD,3.4)
                     : aStar(0,-54,7,A_YELLOW));
  }
  function chestShape(t,c){
    var col=/宝箱/.test(t)?A_BROWN:c;
    return aR(-23,-30,46,28,5,col)+aD("M-23 -30 A23 16 0 0 1 23 -30Z",col)+
      aL("M-23 -30 L23 -30 M-12 -44 L-12 -3 M12 -44 L12 -3",A_GOLD,4)+aR(-6,-27,12,13,4,A_GOLD)+aC(0,-20,3,A_BROWN)+
      (/宝箱/.test(t)? aC(-14,-44,4,A_YELLOW)+aC(13,-46,4.4,A_ROSE)+aStar(0,-50,6,A_YELLOW):aHeart(0,-38,1,A_WHITE));
  }
  function tissueShape(t,c){
    return aR(-23,-26,46,24,7,c)+aE(0,-26,11,4,A_GREY)+
      aD("M-9 -27 Q-12 -46 -2 -50 Q4 -42 2 -34 Q8 -44 13 -40 Q12 -30 7 -27Z",A_WHITE)+
      (/泣き顔/.test(t)? eye(-9,-16)+eye(9,-16)+aL("M-5 -8 Q0 -13 5 -8",A_GREY,2.6)+
        aD("M-13 -12 Q-16 -6 -13 -4 Q-10 -6 -13 -12Z",A_SKY)+aD("M13 -12 Q16 -6 13 -4 Q10 -6 13 -12Z",A_SKY)
       : aHeart(0,-14,1,A_WHITE));
  }
  /* ---- making / thinking ---- */
  function pencilShape(t,c){
    if(/色鉛筆|クレヨン/.test(t)){
      var cols=[A_RED,A_YELLOW,A_LEAF,A_BLUE,A_PURPLE],s=aD("M-17 -24 L17 -24 L13 0 L-13 0Z",A_WOOD)+
        aL("M-15 -14 L15 -14",A_WOOD2,3);
      cols.forEach(function(col,i){ var x=-13+i*6.5;
        s+=aR(x,-48-(i%2)*5,5.4,26,2.4,col)+(/クレヨン/.test(t)?aP(x+","+(-48-(i%2)*5)+" "+(x+5.4)+","+(-48-(i%2)*5)+" "+(x+2.7)+","+(-54-(i%2)*5),col)
          :aP(x+","+(-48-(i%2)*5)+" "+(x+5.4)+","+(-48-(i%2)*5)+" "+(x+2.7)+","+(-56-(i%2)*5),A_SAND)); });
      return s;
    }
    return '<g transform="rotate(24)">'+aR(-5,-52,10,40,3,c)+aP("-5,-12 5,-12 0,2",A_SAND)+
      aP("-2,-4 2,-4 0,2",A_GREY)+aR(-5,-58,10,7,3,A_ROSE)+'</g>';
  }
  function penShape(t,c){
    if(/万年筆/.test(t)) return '<g transform="rotate(24)">'+aR(-6,-54,12,38,6,A_NAVY)+
      aP("-6,-16 6,-16 0,4",A_GOLD)+aL("M0 -14 L0 -2",A_BROWN,2.2)+aR(-6,-44,12,6,3,A_GOLD)+'</g>';
    if(/筆ペン|書道筆/.test(t)) return '<g transform="rotate(20)">'+aR(-4.4,-56,8.8,36,4,A_BROWN)+
      aD("M-6 -20 L6 -20 L2 -2 Q0 3 -2 -2Z",A_GREY)+'</g>'+(/書道/.test(t)?aE(14,-8,12,5,A_GREY):aR(8,-16,14,14,4,A_NAVY));
    if(/蛍光ペン|マーカー/.test(t)){
      var cols=[A_YELLOW,A_ROSE,A_MINT],s="";
      cols.forEach(function(col,i){ s+='<g transform="translate('+(-14+i*14)+' 0) rotate('+(i*8-8)+')">'+
        aR(-6,-48,12,42,5,col)+aR(-6,-48,12,/マーカー/.test(t)?16:11,5,A_WHITE)+'</g>'; });
      return s;
    }
    return '<g transform="rotate(24)">'+aR(-5,-54,10,42,5,c)+aP("-5,-12 5,-12 0,2",A_GREY)+
      aR(-5,-54,10,9,4,A_WHITE)+aL("M5 -48 L11 -40",A_GREY,3)+(/シャープ/.test(t)?aL("M0 2 L0 8",A_GREY,2):"")+'</g>';
  }
  function paperShape(t,c){
    if(/画用紙|半紙|設計図|青写真/.test(t)){
      var bg=/青写真/.test(t)?A_BLUE:A_WHITE, fg=/青写真/.test(t)?A_WHITE:A_GREY;
      return aR(-19,-52,38,50,3,bg)+
        (/設計図|青写真/.test(t)? aL("M-12 -14 L-12 -34 L12 -34 L12 -14 M-12 -24 L12 -24 M0 -34 L0 -14",fg,2.6)+aP("-14,-34 0,-44 14,-34",fg)
                               :/半紙/.test(t)? aL("M-8 -42 Q2 -36 -4 -26 Q-10 -18 4 -12",A_GREY,5)+aC(11,-14,3.6,A_RED) : aC(7,-40,5.4,A_YELLOW)+aP("-15,-10 -4,-28 6,-10",A_LEAF)+aP("0,-10 9,-22 15,-10",A_DEEP));
    }
    if(/スケッチブック|方眼ノート|ルーズリーフ|手帳|日記帳メモ帳/.test(t)||t==="ノート"){
      var s=aR(-18,-50,36,48,5,c)+aR(-18,-50,36,48,5,A_WHITE).replace('fill="#ffffff"','fill="#ffffff" opacity=".25"');
      if(/スケッチ|方眼|ルーズ/.test(t)) s+=aL("M-18 -42 L18 -42 M-18 -32 L18 -32 M-18 -22 L18 -22 M-18 -12 L18 -12 M-8 -50 L-8 -2 M4 -50 L4 -2","#dce8e2",2);
      if(/スケッチ/.test(t)) s+=aC(4,-34,5,A_YELLOW)+aP("-12,-8 -2,-24 9,-8",A_LEAF);
      if(/手帳/.test(t)) s+=aR(10,-50,6,48,3,A_ROSE)+aHeart(-2,-28,1.2,A_WHITE);
      if(t==="ノート") s+=aL("M-10 -38 L10 -38 M-10 -29 L10 -29 M-10 -20 L4 -20",A_GREY,2.6);
      if(/日記帳メモ帳/.test(t)) s+=aStar(0,-30,7,A_YELLOW);
      if(/ルーズ/.test(t)) s+=aC(-14,-42,2.6,A_GREY)+aC(-14,-30,2.6,A_GREY)+aC(-14,-18,2.6,A_GREY);
      return s;
    }
    if(/バインダー|クリップボード/.test(t)) return aR(-18,-50,36,48,5,c)+aR(-13,-42,26,36,3,A_WHITE)+
      (/クリップボード/.test(t)?aR(-8,-54,16,10,4,A_GREY)+aC(0,-49,3,A_WHITE):aL("M-18 -44 L-18 -8 M18 -44 L18 -8",A_GREY,3.4)+aC(-18,-38,3,A_GOLD)+aC(18,-38,3,A_GOLD))+aL("M-8 -32 L8 -32 M-8 -24 L8 -24 M-8 -16 L3 -16",A_GREY,2.6);
    if(/付箋パッド/.test(t)) return aR(-17,-34,34,32,4,A_YELLOW)+aR(-13,-40,34,32,4,A_PINK)+
      aL("M-7 -30 L15 -30 M-7 -22 L10 -22",A_WHITE,3);
    if(/インデックスシール|シールシート|ラベルシール|切手シート/.test(t)){
      var s2=aR(-18,-50,36,48,4,A_WHITE),cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT,A_LILAC,A_PEACH],i;
      for(i=0;i<6;i++){ var x=-12+(i%3)*12, y=-40+Math.floor(i/3)*20;
        s2+= /切手/.test(t)? aR(x-5,y-7,10,14,2,cols[i])+aC(x,y,2.6,A_WHITE) : /ラベル/.test(t)? aR(x-6,y-5,12,10,3,cols[i])+aL('M'+(x-3)+' '+y+' L'+(x+3)+' '+y,A_WHITE,2.2)
             : aC(x,y,6,cols[i])+aStar(x,y,3.6,A_WHITE); }
      if(/インデックス/.test(t)) s2+=aR(18,-44,7,10,3,A_ROSE)+aR(18,-30,7,10,3,A_YELLOW)+aR(18,-16,7,10,3,A_SKY);
      return s2;
    }
    if(/便箋セット/.test(t)) return aR(-19,-50,38,46,4,A_WHITE)+aR(-15,-46,38,46,4,A_CREAM)+aL("M-8 -36 L16 -36 M-8 -28 L16 -28 M-8 -20 L8 -20",A_GREY,2.6)+aHeart(12,-12,1,A_ROSE);
    if(/封筒セット/.test(t)) return aR(-22,-34,44,30,5,A_CREAM)+aP("-22,-34 22,-34 0,-14",A_WHITE)+
      aR(-18,-44,40,28,5,A_WHITE)+aL("M-12 -36 L14 -36 M-12 -29 L8 -29",A_GREY,2.6)+aHeart(14,-20,.9,A_ROSE);
    return null;
  }
  function makingTitle(t,c){
    if(/鉛筆|クレヨン/.test(t)) return pencilShape(t,c);
    if(/絵の具パレット/.test(t)) return aD("M-24 -14 Q-26 -38 -4 -42 Q20 -44 24 -28 Q26 -12 8 -10 Q0 -16 -6 -10 Q-18 -4 -24 -14Z",A_WOOD)+
      aC(-14,-32,5.4,A_RED)+aC(0,-37,5.4,A_YELLOW)+aC(14,-32,5.4,A_BLUE)+aC(-8,-18,5,A_LEAF)+aC(10,-17,5,A_PURPLE)+aC(-17,-15,4,A_WHITE);
    if(/水彩絵の具セット|アクリル絵の具/.test(t)){
      var cols=[A_RED,A_YELLOW,A_LEAF,A_BLUE],s=aR(-24,-26,48,22,6,A_WHITE);
      cols.forEach(function(col,i){ s+=aC(-16+i*10.6,-15,4.6,col)+aR(-20+i*10.6,-42,9,17,4,/アクリル/.test(t)?A_WHITE:col)+aR(-18+i*10.6,-47,5,6,2.4,A_GREY)+(/アクリル/.test(t)?aR(-20+i*10.6,-36,9,6,2,col):""); });
      return s+aL("M14 -8 L26 -30",A_WOOD2,3.6)+aD("M26 -30 L31 -38 L27 -26Z",A_BLUE);
    }
    if(/筆洗いバケツ/.test(t)) return aD("M-17 -30 L17 -30 L13 0 L-13 0Z",A_SKY)+aE(0,-30,17,5,"#cfe8ef")+
      aL("M-8 -30 L-16 -52 M4 -30 L8 -54",A_WOOD2,3.6)+aD("M-20 -58 L-12 -54 L-15 -46Z",A_BLUE)+aD("M5 -60 L13 -56 L9 -48Z",A_ROSE);
    var pp=paperShape(t,c); if(pp) return pp;
    if(t==="キャンバス") return aR(-21,-54,42,50,3,A_WOOD)+aR(-17,-50,34,42,2,A_WHITE)+aC(8,-41,5.4,A_YELLOW)+aP("-15,-12 -4,-32 6,-12",A_LEAF)+aP("0,-12 9,-26 15,-12",A_DEEP);
    if(/イーゼル/.test(t)) return aL("M0 -52 L-20 2 M0 -52 L20 2 M0 -30 L0 2",A_WOOD2,4.4)+
      aR(-19,-52,38,36,3,A_WHITE)+aC(8,-42,5.4,A_YELLOW)+aP("-16,-18 -5,-34 5,-18",A_LEAF)+aP("0,-18 9,-29 16,-18",A_DEEP)+
      aL("M-22 -14 L22 -14",A_WOOD2,4);
    if(/パレットナイフ/.test(t)) return '<g transform="rotate(28)">'+aR(-4,-58,8,30,4,A_BROWN)+
      aD("M-8 -28 L8 -28 L5 -2 Q0 4 -5 -2Z",A_GREY)+aC(0,-16,4,A_ROSE)+'</g>';
    if(/マスキングテープ/.test(t)) return aC(-8,-18,16,c)+aC(-8,-18,8,A_WHITE)+
      aD("M6 -28 L28 -20 L26 -8 L8 -12Z",A_WHITE)+aC(-13,-26,2.6,A_WHITE)+aC(-2,-12,2.6,A_WHITE);
    if(t==="のり"||/木工用ボンド/.test(t)) return aP("-6,-44 6,-44 3,-34 -3,-34",A_ORANGE)+
      aD("M-11 -34 L11 -34 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",/ボンド/.test(t)?A_YELLOW:A_WHITE)+aR(-13,-26,26,14,4,c)+aHeart(0,-19,.9,A_WHITE);
    if(/はさみ/.test(t)) return aL("M-4 -28 L14 -54 M6 -28 L-12 -52",A_GREY,4.4)+
      '<circle cx="-9" cy="-16" r="8" fill="none" stroke="'+c+'" stroke-width="4.6"/>'+
      '<circle cx="10" cy="-15" r="8" fill="none" stroke="'+c+'" stroke-width="4.6"/>'+aC(1,-29,3,A_GOLD);
    if(/カッター/.test(t)) return '<g transform="rotate(24)">'+aR(-7,-54,14,48,6,c)+
      aP("-7,-54 7,-54 7,-66 -2,-60",A_GREY)+aR(-4,-44,8,12,3,A_WHITE)+'</g>';
    if(/定規/.test(t)) return '<g transform="rotate(-18)">'+aR(-28,-34,56,15,3,"#f6e3a1")+
      aL("M-20 -34 L-20 -27 M-10 -34 L-10 -25 M0 -34 L0 -27 M10 -34 L10 -25 M20 -34 L20 -27",A_BROWN,2.4)+'</g>'+
      (/セット/.test(t)? '<g transform="translate(6 8) rotate(14)">'+aP("-24,-20 24,-20 0,4","#dcefe8")+'</g>':"");
    if(/コンパス型製図具/.test(t)) return aC(0,-52,5,A_GREY)+aL("M0 -48 L-18 -2 M0 -48 L18 -2",A_GREY,4.4)+
      aL("M-10 -28 L10 -28",A_GREY,2.8)+aP("14,-8 20,-8 18,2",A_ROSE)+aC(0,-20,16,"#dcefe8").replace('fill="#dcefe8"','fill="#dcefe8" opacity=".5"');
    if(/分度器/.test(t)) return aD("M-24 -14 A24 24 0 0 1 24 -14Z","#dcefe8")+
      aL("M-24 -14 L24 -14 M0 -38 L0 -14 M-17 -31 L-8 -14 M17 -31 L8 -14",A_GREY,2.4)+aC(0,-14,3,A_ROSE);
    if(/消しゴム/.test(t)) return '<g transform="rotate(-14)">'+aR(-22,-30,44,20,6,A_WHITE)+
      aR(-22,-30,26,20,6,A_BLUE)+aL("M-16 -20 L-2 -20",A_WHITE,3.4)+'</g>';
    if(/ブックスタンド/.test(t)) return aL("M-20 0 L20 0 M-20 0 L-20 -34 M20 0 L20 -34",A_GREY,4.6)+
      aR(-16,-42,10,42,3,A_RED)+aR(-5,-46,10,46,3,A_BLUE)+aR(6,-40,10,40,3,A_YELLOW);
    if(/ブックカート/.test(t)) return aR(-24,-48,48,40,5,c)+aL("M-24 -28 L24 -28",A_WHITE,4)+
      aR(-19,-44,8,16,2,A_RED)+aR(-9,-44,8,16,2,A_YELLOW)+aR(1,-44,8,16,2,A_LEAF)+
      aR(-16,-24,9,16,2,A_BLUE)+aR(-4,-24,9,16,2,A_ROSE)+aC(-16,-2,5,A_GREY)+aC(16,-2,5,A_GREY);
    if(/辞書|図鑑|絵本|漫画本|小説本|詩集|楽譜集|地図帳|写真集/.test(t)) return bookShape(t,c);
    if(/万年筆|ボールペン|シャープペンシル|蛍光ペン|マーカーセット|筆ペン|書道筆/.test(t)) return penShape(t,c);
    if(/墨汁/.test(t)) return aR(-13,-36,26,36,7,A_GREY)+aR(-8,-44,16,10,4,A_BROWN)+aR(-13,-28,26,15,4,A_WHITE)+aC(0,-20,4.6,A_GREY);
    if(/硯/.test(t)) return aE(0,-12,24,13,A_GREY)+aE(-6,-14,13,8,"#9fb2ba")+aE(11,-10,8,5,A_WHITE)+
      '<g transform="translate(14 -18) rotate(24)">'+aR(-3.4,-34,6.8,26,3.4,A_BROWN)+aD("M-5 -8 L5 -8 L2 4 Q0 7 -2 4Z",A_GREY)+'</g>';
    if(/印鑑/.test(t)) return aR(-8,-46,16,34,7,A_WOOD)+aC(0,-50,8,A_WOOD2)+aC(0,-8,11,A_RED)+aStar(0,-8,6,A_WHITE);
    if(/朱肉/.test(t)) return aC(0,-14,19,A_GREY)+aC(0,-17,15,A_RED)+aC(-5,-20,3.4,"#e3a7a7");
    if(/スタンプ台/.test(t)) return aR(-23,-22,46,18,6,A_GREY)+aE(0,-22,19,6,A_BLUE)+aL("M-14 -13 L14 -13",A_WHITE,3);
    if(/スタンプセット/.test(t)) return aR(-22,-16,44,13,5,A_GREY)+aE(0,-16,18,5,A_BLUE)+
      aR(-16,-38,13,18,5,A_WOOD)+aC(-9.5,-42,6,A_WOOD2)+aStar(-9.5,-29,4.6,A_WHITE)+
      aR(4,-36,13,16,5,A_ROSE)+aHeart(10.5,-28,.9,A_WHITE);
    if(t==="毛糸") return aD("M-18 -8 Q-22 -40 -6 -48 Q14 -52 18 -34 Q21 -14 6 -6 Q-8 0 -18 -8Z",c)+aL("M-16 -34 Q0 -26 16 -34 M-17 -20 Q0 -12 17 -20",A_WHITE,3)+aL("M10 -8 Q22 -4 20 4",c,3.4);
    if(/毛糸玉/.test(t)) return aC(-4,-22,19,c)+
      aL("M-20 -32 Q-4 -22 12 -32 M-22 -20 Q-4 -12 14 -20 M-16 -38 Q-8 -20 -14 -6 M6 -40 Q12 -22 6 -5",A_WHITE,2.8)+
      aL("M12 -10 Q24 -6 22 3",c,3.4)+aL("M6 -38 L22 -54 M12 -34 L28 -46",A_GREY,3);
    if(/かぎ針/.test(t)) return aL("M-6 0 L14 -50",A_GREY,4)+aL("M14 -50 q10 -2 8 7",A_GREY,3.6)+aC(-12,-14,12,A_PINK)+aL("M-22 -20 Q-12 -13 -2 -20",A_WHITE,2.6);
    if(/編み針/.test(t)) return aL("M-16 0 L10 -52 M2 0 L24 -44",A_GREY,3.6)+aC(11,-54,4,A_ROSE)+aC(25,-46,4,A_SKY)+
      aC(-12,-14,12,A_PINK)+aL("M-22 -20 Q-12 -13 -2 -20",A_WHITE,2.6);
    if(/刺繍枠/.test(t)) return '<circle cx="0" cy="-28" r="21" fill="#fdf8ec"/>'+
      '<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_WOOD2+'" stroke-width="4.6"/>'+
      aR(-5,-54,10,8,3,A_GREY)+petals(0,-30,9,A_PINK,A_YELLOW,6)+aL("M0 -22 L0 -14",A_DGREEN,2.8)+leafAt(-6,-17,7,3.4,-30);
    if(/刺繍糸/.test(t)){ var cols2=[A_ROSE,A_YELLOW,A_SKY],s3="";
      cols2.forEach(function(col,i){ s3+=aR(-20+i*14,-42,11,36,5,col)+aL("M"+(-20+i*14)+" -32 L"+(-9+i*14)+" -32 M"+(-20+i*14)+" -22 L"+(-9+i*14)+" -22",A_WHITE,2.6); });
      return s3; }
    if(/布地|ハギレ|フェルトシート/.test(t)) return aD("M-22 -44 Q-8 -52 4 -44 Q16 -52 22 -42 L20 -8 Q8 -2 -4 -8 Q-16 -2 -21 -10Z",c)+
      (/フェルト/.test(t)?aL("M-16 -36 L16 -36 M-16 -24 L16 -24 M-16 -12 L16 -12",A_WHITE,2.4):aC(-10,-32,3.4,A_WHITE)+aC(8,-28,3.4,A_WHITE)+aC(-2,-16,3.4,A_WHITE))+
      (/ハギレ/.test(t)? aD("M4 -30 L24 -24 L20 -4 L6 -8Z",A_YELLOW):"");
    if(/ミシン/.test(t)) return aR(-24,-12,48,10,4,A_WHITE)+aD("M-20 -12 L-20 -38 Q-20 -46 -10 -46 L16 -46 Q24 -46 24 -36 L24 -24 L12 -24 L12 -34 L-8 -34 L-8 -12Z",c)+
      aL("M18 -24 L18 -12",A_GREY,3.4)+aC(18,-10,2.6,A_RED)+aC(-14,-40,4.6,A_GOLD);
    if(/糸巻き|リボン巻き/.test(t)) return aR(-11,-44,22,8,3,A_WOOD)+aR(-11,-10,22,8,3,A_WOOD)+
      aR(-9,-38,18,30,5,c)+aL("M-9 -30 L9 -30 M-9 -21 L9 -21 M-9 -13 L9 -13",A_WHITE,2.8)+
      aL("M9 -16 Q22 -12 20 -2",c,3.4)+(/リボン/.test(t)?aE(-13,-48,9,5.4,A_ROSE,-28)+aE(13,-48,9,5.4,A_ROSE,28)+aC(0,-46,4.6,A_ROSE):"");
    if(/針山/.test(t)) return aD("M-19 -8 A19 16 0 0 1 19 -8Z",A_ROSE)+aE(0,-7,20,5,A_WOOD)+
      aL("M-10 -20 L-18 -38 M0 -24 L0 -44 M10 -20 L18 -36",A_GREY,2.6)+aC(-19,-40,3.6,A_YELLOW)+aC(0,-46,3.6,A_SKY)+aC(19,-38,3.6,A_MINT);
    if(/ボタン瓶|ビーズケース|スパンコールケース/.test(t)) return aR(-16,-40,32,40,8,"#dcefe8")+
      aR(-17,-47,34,9,4,c)+(/ボタン/.test(t)?aC(-8,-27,5.4,A_ROSE)+aC(7,-30,5.4,A_YELLOW)+aC(-3,-15,5.8,A_SKY)+aL("M-10 -29 L-6 -25 M5 -32 L9 -28",A_WHITE,2):/スパンコール/.test(t)?aStar(-8,-27,6,A_GOLD)+aStar(8,-29,6,A_ROSE)+aStar(0,-14,6.4,A_SKY):aC(-8,-27,5,A_ROSE)+aC(7,-30,5,A_YELLOW)+aC(-3,-16,5.4,A_SKY)+aC(9,-13,4.6,A_MINT)+aC(-10,-10,4.4,A_LILAC));
    if(/レース編み/.test(t)) return aC(0,-24,20,A_WHITE)+'<circle cx="0" cy="-24" r="20" fill="none" stroke="'+A_PINK+'" stroke-width="3.4"/>'+
      petals(0,-24,11,A_PINK,A_YELLOW,6)+aC(-14,-38,3,A_PINK)+aC(14,-38,3,A_PINK)+aC(-14,-10,3,A_PINK)+aC(14,-10,3,A_PINK);
    if(/羊毛フェルト/.test(t)) return animalTitle("うさぎの置物",A_WHITE)+aL("M16 -36 L28 -52",A_GREY,3)+aC(29,-54,3.4,A_ROSE);
    if(t==="粘土") return aE(-10,-14,15,12,A_ROSE,-14)+aE(11,-20,13,11,A_SKY,16)+aE(0,-32,11,9,A_YELLOW)+aC(-14,-20,3,A_WHITE);
    if(/陶芸ろくろ/.test(t)) return aE(0,-14,24,8,A_GREY)+aR(-6,-12,12,12,4,A_GREY)+
      aD("M-13 -16 Q-14 -36 -5 -42 L5 -42 Q14 -36 13 -16Z",A_POT)+aE(0,-42,7,3.4,A_BROWN)+aL("M-11 -28 Q0 -23 11 -28",A_WHITE,3);
    if(/木材板/.test(t)) return aR(-24,-38,48,15,4,A_WOOD)+aR(-20,-21,44,15,4,A_SAND)+
      aL("M-18 -31 Q0 -35 18 -31 M-14 -14 Q4 -18 20 -14",A_WOOD2,2.6)+aC(16,-31,3,A_WOOD2);
    if(/のこぎり/.test(t)) return aP("-26,-36 18,-44 22,-30 -20,-20",A_GREY)+
      aL("M-20 -20 l5 5 l5 -6 l5 5 l5 -6 l5 5 l5 -6",A_GREY,2.6)+aD("M18 -44 L30 -40 L28 -20 L20 -24Z",A_WOOD2)+aE(24,-32,4,7,A_CREAM);
    if(/かなづち/.test(t)) return '<g transform="rotate(24)">'+aR(-4,-34,8,36,4,A_WOOD2)+
      aR(-16,-52,32,17,5,A_GREY)+aP("-16,-52 -26,-44 -16,-38",A_GREY)+'</g>';
    if(/釘箱|ねじ箱/.test(t)) return aR(-21,-28,42,26,5,c)+aP("-21,-28 21,-28 15,-38 -15,-38",A_WHITE)+
      (/ねじ/.test(t)?aL("M-12 -36 L-8 -46 M0 -37 L2 -48 M11 -36 L16 -45",A_GREY,4.4)+aL("M-11 -42 L-6 -40 M0 -43 L5 -41 M13 -41 L18 -39",A_WHITE,2):aL("M-12 -36 L-8 -44 M0 -37 L2 -46 M11 -36 L16 -43",A_GREY,3.4)+aC(-8,-45,3,A_GREY)+aC(16,-44,3,A_GREY));
    if(/ドライバー/.test(t)) return '<g transform="rotate(28)">'+aR(-7,-30,14,30,7,A_RED)+
      aR(-3,-56,6,27,3,A_GREY)+aP("-3,-56 3,-56 0,-64",A_GREY)+'</g>';
    if(/ペンチ/.test(t)) return aL("M-6 -30 L-16 0 M6 -30 L16 0",A_BLUE,7)+
      aD("M-7 -30 L-4 -54 Q0 -58 3 -50 L4 -30Z",A_GREY)+aD("M7 -30 L4 -54 Q0 -58 -3 -50 L-4 -30Z","#c9d4da")+aC(0,-31,4.4,A_GOLD);
    if(/レンチ/.test(t)) return '<g transform="rotate(28)">'+aR(-5,-34,10,38,5,A_GREY)+
      aD("M-11 -34 A12 12 0 1 1 11 -34 L5 -40 L-5 -40Z",A_GREY)+'</g>';
    if(/巻尺/.test(t)) return aR(-18,-36,34,34,11,A_YELLOW)+aC(-1,-19,9,A_WHITE)+
      aD("M14 -14 L30 -8 L28 1 L14 -3Z",A_CREAM)+aL("M19 -11 L20 -5 M25 -9 L26 -3",A_GREY,2.2);
    if(/水平器/.test(t)) return aR(-27,-32,54,16,6,A_YELLOW)+aR(-9,-29,18,10,5,"#cfe8ef")+
      aC(0,-24,3.6,A_LEAF)+aR(-23,-29,10,10,4,"#cfe8ef")+aR(13,-29,10,10,4,"#cfe8ef");
    if(/サンドペーパー/.test(t)) return aR(-20,-42,40,38,4,"#d9b48f")+aR(-14,-48,40,38,4,"#e8c9a8")+
      aC(-6,-34,2,A_BROWN)+aC(8,-26,2,A_BROWN)+aC(-2,-16,2,A_BROWN)+aR(-8,-30,18,10,3,A_WHITE);
    if(/塗料缶|ペンキ刷毛|ローラー刷毛/.test(t)){
      if(/ローラー/.test(t)) return aR(-22,-52,38,15,7,A_WHITE)+aL("M16 -44 L24 -44 L24 -28 L8 -28 L8 -2",A_GREY,4.4)+
        aR(2,-16,12,17,5,A_ROSE)+aL("M-18 -45 L12 -45",A_ROSE,4);
      if(/刷毛/.test(t)) return '<g transform="rotate(20)">'+aR(-6,-56,12,30,5,A_WOOD)+
        aR(-10,-28,20,9,3,A_GREY)+aD("M-10 -19 L10 -19 L7 2 L-7 2Z",A_SAND)+aD("M-10 -19 L10 -19 L8 -8 L-8 -8Z",A_BLUE)+'</g>';
      return aR(-17,-38,34,36,6,A_GREY)+aE(0,-38,17,5.4,c)+aD("M-17 -36 Q-10 -26 -4 -34 L-4 -38Z",c)+
        aR(-12,-26,24,13,4,A_WHITE)+aC(0,-19.5,4.4,c)+aL("M14 -34 L26 -52",A_WOOD2,4)+aD("M22 -58 L31 -52 L25 -44Z",c);
    }
    if(/作業台/.test(t)) return tableShape(c,"work");
    if(/工具箱/.test(t)) return aL("M-11 -36 Q-11 -50 0 -50 Q11 -50 11 -36",A_GREY,4.4)+
      aR(-23,-36,46,34,7,c)+aL("M-23 -24 L23 -24",A_WHITE,3.6)+aR(-6,-29,12,10,3,A_GOLD);
    if(/作業手袋|園芸手袋/.test(t)) return mittenPair(/園芸/.test(t)?A_LEAF:A_SAND);
    if(/安全ゴーグル/.test(t)) return gearTitle(t,c);
    if(/作業エプロン/.test(t)) return garmentShape("apron",A_TEAL);
    var ins=instrumentTitle(t,c); if(ins) return ins;
    var sci=scienceTitle(t,c); if(sci) return sci;
    return null;
  }
  function tableShape(c,kind){
    if(kind==="low") return aP("-28,-24 28,-24 20,-12 -20,-12",A_WOOD)+
      aL("M-18 -12 L-18 0 M18 -12 L18 0",A_WOOD2,5)+aC(-8,-28,4.6,A_ROSE)+aR(4,-31,13,7,3,A_WHITE);
    if(kind==="side") return aE(0,-38,20,6.4,c)+aL("M0 -32 L0 -6",A_WOOD2,5.4)+aE(0,-4,14,4.6,A_WOOD2)+
      aR(-8,-50,16,11,3,A_WHITE)+aHeart(0,-44,.8,A_ROSE);
    if(kind==="dining") return aP("-29,-30 29,-30 21,-17 -21,-17",A_WOOD)+
      aL("M-19 -17 L-19 0 M19 -17 L19 0",A_WOOD2,5.4)+aE(-10,-33,8,3.4,A_WHITE)+aE(11,-33,8,3.4,A_WHITE)+
      petals(0,-40,6.4,A_PINK,A_YELLOW,5);
    if(kind==="work") return aR(-27,-34,54,9,4,A_WOOD)+aL("M-21 -25 L-21 0 M21 -25 L21 0",A_WOOD2,5.4)+
      aR(-21,-14,42,6,3,A_SAND)+aR(-16,-46,14,12,3,A_GREY)+aL("M6 -34 L18 -48",A_BROWN,4)+aC(20,-50,4.4,A_GREY);
    if(kind==="desk") return aR(-27,-36,54,8,4,A_WOOD)+aL("M-22 -28 L-22 0",A_WOOD2,5.4)+
      aR(8,-28,17,28,4,A_SAND)+aL("M8 -18 L25 -18 M8 -9 L25 -9",A_WOOD2,3)+aC(16,-23,2.6,A_BROWN)+aC(16,-13,2.6,A_BROWN)+
      aR(-18,-48,20,12,3,A_WHITE)+aL("M-14 -42 L-2 -42",A_GREY,2.6);
    return tableShape(c,"low");
  }
  function instrumentTitle(t,c){
    if(/ギター|ウクレレ/.test(t)){
      var sc=/ウクレレ/.test(t)?.82:1;
      return '<g transform="rotate(24) scale('+sc+')">'+aC(0,-16,16,c)+aC(0,-30,12,c)+aC(0,-24,6,A_BROWN)+
        aR(-4,-62,8,34,3.6,A_BROWN)+aR(-6,-68,12,10,4,A_WOOD2)+
        aL("M-3 -60 L-3 -12 M3 -60 L3 -12",A_WHITE,1.8)+'</g>';
    }
    if(/バイオリン|チェロ/.test(t)){
      var sc2=/チェロ/.test(t)?1:.86;
      return '<g transform="rotate(20) scale('+sc2+')">'+
        aD("M0 -6 Q17 -8 15 -22 Q20 -30 12 -36 Q16 -48 4 -50 L-4 -50 Q-16 -48 -12 -36 Q-20 -30 -15 -22 Q-17 -8 0 -6Z","#d9a86b")+
        aR(-3.4,-76,6.8,28,3,A_BROWN)+aC(0,-78,5,A_BROWN)+aL("M-2 -72 L-2 -16 M2 -72 L2 -16",A_WHITE,1.8)+
        aL("M-9 -30 q3 5 0 10 M9 -30 q-3 5 0 10",A_BROWN,2.4)+'</g>'+
        aL("M18 -52 L30 -14",A_BROWN,3);
    }
    if(/フルート|リコーダー/.test(t)) return '<g transform="rotate(32)">'+
      aR(-5,-58,10,58,5,/リコーダー/.test(t)?A_SAND:A_GREY)+
      aC(0,-44,2.4,A_WHITE)+aC(0,-34,2.4,A_WHITE)+aC(0,-24,2.4,A_WHITE)+aC(0,-14,2.4,A_WHITE)+'</g>';
    if(/クラリネット/.test(t)) return '<g transform="rotate(18)">'+aR(-5,-58,10,44,5,A_GREY)+
      aP("-9,-14 9,-14 13,2 -13,2",A_GREY)+aC(0,-46,2.4,A_GOLD)+aC(0,-36,2.4,A_GOLD)+aC(0,-26,2.4,A_GOLD)+'</g>';
    if(/トランペット|ホルン/.test(t)){
      if(/ホルン/.test(t)) return '<circle cx="0" cy="-26" r="19" fill="none" stroke="'+A_GOLD+'" stroke-width="6"/>'+
        '<circle cx="0" cy="-26" r="10" fill="none" stroke="#e8c96b" stroke-width="4.6"/>'+
        aP("14,-40 30,-48 30,-28 16,-30",A_GOLD)+aL("M-14 -40 L-24 -50",A_GOLD,4);
      return aL("M-24 -30 L14 -30",A_GOLD,6)+aP("12,-42 30,-48 30,-14 12,-20",A_GOLD)+
        aR(-16,-44,7,16,3,A_GOLD)+aR(-6,-44,7,16,3,A_GOLD)+aR(4,-44,7,16,3,A_GOLD)+
        aL("M-24 -30 L-30 -24",A_GOLD,5)+aC(-31,-23,4,A_GOLD);
    }
    if(/ピアノ|電子キーボード/.test(t)){
      if(/キーボード/.test(t)&&!/パソコン/.test(t)) return aR(-27,-26,54,20,6,A_GREY)+
        aR(-23,-22,46,12,3,A_WHITE)+aL("M-15 -22 L-15 -11 M-5 -22 L-5 -11 M5 -22 L5 -11 M15 -22 L15 -11",A_GREY,3.4)+
        aL("M-18 -6 L-22 2 M18 -6 L22 2",A_GREY,3.6);
      return aD("M-26 -34 L14 -34 Q27 -32 26 -20 L20 -12 L-26 -12Z",A_GREY)+
        aR(-26,-20,42,9,3,A_WHITE)+aL("M-18 -20 L-18 -12 M-9 -20 L-9 -12 M0 -20 L0 -12 M9 -20 L9 -12",A_GREY,3)+
        aL("M-20 -12 L-20 0 M16 -12 L16 0",A_GREY,5)+aD("M-26 -34 L8 -52 L24 -34Z","#9fb2ba");
    }
    if(/ドラム/.test(t)) return aE(0,-34,21,7,A_WHITE)+aD("M-21 -34 L21 -34 L18 -10 L-18 -10Z",c)+
      aL("M-19 -24 L19 -24",A_WHITE,3.4)+aL("M-14 -40 L-26 -56 M14 -40 L26 -56",A_WOOD2,3.6)+
      aC(-27,-58,3.6,A_WOOD)+aC(27,-58,3.6,A_WOOD)+aL("M-13 -10 L-17 0 M13 -10 L17 0",A_GREY,3.6);
    if(/タンバリン/.test(t)) return '<circle cx="0" cy="-26" r="20" fill="#fdf8ec"/>'+
      '<circle cx="0" cy="-26" r="20" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aC(-19,-36,4.4,A_GOLD)+aC(19,-36,4.4,A_GOLD)+aC(-19,-16,4.4,A_GOLD)+aC(19,-16,4.4,A_GOLD)+aStar(0,-26,7,A_ROSE);
    if(/カスタネット/.test(t)) return aC(-11,-24,13,A_WOOD2)+aC(12,-28,13,A_WOOD)+aL("M-11 -37 Q0 -48 12 -41",A_RED,3)+
      aC(-14,-28,3,A_SAND)+aC(9,-32,3,A_CREAM);
    if(/ハーモニカ/.test(t)) return aR(-25,-34,50,17,6,A_GREY)+aR(-25,-34,50,7,3.4,A_WOOD)+
      aL("M-17 -27 L-17 -19 M-8 -27 L-8 -19 M1 -27 L1 -19 M10 -27 L10 -19 M18 -27 L18 -19",A_WHITE,3);
    if(/オカリナ/.test(t)) return aE(0,-24,20,14,c,-12)+aP("12,-34 24,-40 20,-26",c)+
      aC(-8,-27,3,A_WHITE)+aC(2,-31,3,A_WHITE)+aC(8,-21,3,A_WHITE)+aC(-3,-18,2.6,A_WHITE);
    if(/木琴|鉄琴/.test(t)){
      var cols=/鉄琴/.test(t)?[A_GREY,A_SKY,A_GREY,A_SKY,A_GREY]:[A_ROSE,A_YELLOW,A_LEAF,A_SKY,A_PURPLE],s="";
      cols.forEach(function(col,i){ s+=aR(-25+i*10.4,-44+i*3,9,34-i*5,3.4,col); });
      return s+aL("M-14 -14 L-24 -34 M14 -14 L24 -34",A_WOOD2,3.4)+aC(-25,-36,4.4,A_RED)+aC(25,-36,4.4,A_RED);
    }
    if(/マラカス/.test(t)) return aL("M-10 -22 L-16 0 M12 -24 L18 0",A_WOOD2,5.4)+
      aE(-8,-36,12,15,A_ROSE,-14)+aE(14,-38,12,15,A_YELLOW,14)+aL("M-17 -40 Q-8 -34 1 -40 M5 -42 Q14 -36 23 -42",A_WHITE,3);
    if(t==="鈴") return aC(0,-24,17,A_GOLD)+aL("M-15 -18 Q0 -12 15 -18",A_BROWN,3.4)+aC(0,-12,3.4,A_BROWN)+
      aL("M0 -41 L0 -50",A_RED,4)+aC(-6,-32,3.4,A_WHITE);
    return null;
  }
  function scienceTitle(t,c){
    if(/顕微鏡/.test(t)) return aD("M-18 -4 L18 -4 L14 0 L-14 0Z",A_GREY)+aL("M-6 -6 L-6 -30",A_GREY,6)+
      '<g transform="rotate(24)">'+aR(-6,-58,12,34,5,A_GREY)+aR(-8,-62,16,9,4,A_BLUE)+'</g>'+
      aR(-16,-28,30,6,3,A_GREY)+aC(2,-18,5,A_YELLOW)+aC(12,-38,5,A_GOLD);
    if(/望遠鏡型天体観測具/.test(t)) return telescopeShape(A_NAVY)+aStar(-24,-34,5,A_YELLOW)+aC(24,-20,6,A_YELLOW);
    if(/虫眼鏡/.test(t)) return aC(-6,-36,18,"#dcefe8")+'<circle cx="-6" cy="-36" r="18" fill="none" stroke="'+A_GREY+'" stroke-width="4.6"/>'+
      aL("M7 -23 L22 -4",A_BROWN,7)+aL("M-16 -44 Q-10 -50 -3 -48",A_WHITE,3.4)+insect("ladybug",A_RED,A_GREY).replace(/translate/g,"");
    if(/試験管/.test(t)) return aR(-20,-16,40,7,3,A_WOOD)+aL("M-16 -9 L-16 0 M16 -9 L16 0",A_WOOD2,4)+
      aD("M-14 -48 L-4 -48 L-4 -18 Q-9 -12 -14 -18Z","#dcefe8")+aD("M-14 -30 L-4 -30 L-4 -18 Q-9 -12 -14 -18Z",A_ROSE)+
      aD("M4 -52 L14 -52 L14 -20 Q9 -14 4 -20Z","#dcefe8")+aD("M4 -36 L14 -36 L14 -20 Q9 -14 4 -20Z",A_SKY)+
      aC(-9,-36,2.4,A_WHITE)+aC(9,-42,2.4,A_WHITE);
    if(/フラスコ/.test(t)) return aR(-6,-54,12,16,4,"#dcefe8")+aD("M-6 -40 L6 -40 L19 -8 Q20 0 12 0 L-12 0 Q-20 0 -19 -8Z","#dcefe8")+
      aD("M-13 -18 L13 -18 L17 -8 Q18 0 11 0 L-11 0 Q-18 0 -17 -8Z",A_TEAL)+aC(-5,-10,3,A_WHITE)+aC(6,-14,2.6,A_WHITE);
    if(/ビーカー/.test(t)) return aD("M-16 -44 L16 -44 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z","#dcefe8")+
      aD("M-14 -26 L14 -26 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z",A_LILAC)+
      aL("M6 -38 L13 -38 M6 -31 L13 -31",A_GREY,2.4)+aC(-5,-14,3,A_WHITE);
    if(/アルコールランプ/.test(t)) return aD("M-15 -8 Q-17 -28 -7 -34 L7 -34 Q17 -28 15 -8 Q0 -2 -15 -8Z","#dcefe8")+
      aD("M-13 -16 L13 -16 L14 -9 Q0 -4 -14 -9Z",A_SKY)+aR(-5,-40,10,8,3,A_GREY)+
      aD("M0 -58 Q8 -48 0 -41 Q-8 -48 0 -58Z",A_ORANGE);
    if(/温度計|温度湿度計/.test(t)) return aR(-8,-56,16,50,8,A_WHITE)+aR(-3,-40,6,28,3,A_ROSE)+aC(0,-11,7,A_RED)+
      aL("M4 -48 L8 -48 M4 -38 L8 -38 M4 -28 L8 -28",A_GREY,2.2)+
      (/湿度/.test(t)? aC(16,-34,11,A_WHITE)+aL("M16 -34 L21 -40",A_BLUE,3):"");
    if(/気圧計/.test(t)) return aC(0,-28,21,A_WHITE)+'<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_WOOD2+'" stroke-width="5"/>'+
      aL("M0 -28 L11 -39",A_RED,3.6)+aC(0,-28,3.4,A_BROWN)+aC(-11,-38,3,A_SKY)+aC(12,-18,3,A_YELLOW)+(/時計/.test(t)?aL("M0 -28 L0 -42 M0 -28 L8 -23",A_BROWN,3):"");
    if(/雨量計/.test(t)) return aP("-16,-52 16,-52 7,-34 -7,-34",A_TEAL)+aR(-8,-34,16,30,5,"#dcefe8")+
      aD("M-8 -20 L8 -20 L8 -6 Q0 -3 -8 -6Z",A_SKY)+aL("M2 -30 L7 -30 M2 -23 L7 -23",A_GREY,2.2);
    if(/風向計/.test(t)) return aL("M0 0 L0 -40",A_GREY,4.4)+aL("M-24 -46 L18 -46",A_GOLD,4)+
      aP("18,-54 32,-46 18,-38",A_GOLD)+aP("-24,-54 -14,-46 -24,-38",A_GOLD)+
      bird({body:A_GOLD,beak:"point",crest:A_RED,tailFeathers:1,accent:A_ORANGE,wing:A_ORANGE});
    if(/地球儀/.test(t)) return aC(0,-34,20,A_SKY)+aE(-9,-40,9,7,A_LEAF,-24)+aE(10,-30,10,8,A_MINT,18)+aE(-4,-22,7,5,A_LEAF,14)+
      aL("M-20 -48 Q-26 -30 -14 -16",A_GOLD,3.4)+aL("M0 -14 L0 -6 M-14 -3 L14 -3",A_WOOD2,4.6);
    if(/世界地図|日本地図/.test(t)) return mapShape(t,c);
    if(/星座早見盤/.test(t)) return aC(0,-27,22,A_NAVY)+aStar(-10,-38,5,A_YELLOW)+aStar(8,-42,4.4,A_WHITE)+
      aStar(12,-24,5,A_YELLOW)+aStar(-6,-18,4,A_WHITE)+aL("M-10 -38 L8 -42 L12 -24 L-6 -18",A_WHITE,1.8)+
      aD("M14 -44 A9 9 0 1 0 14 -28 A7 7 0 1 1 14 -44Z",A_YELLOW);
    if(/砂時計/.test(t)) return aR(-16,-54,32,7,3.4,A_WOOD)+aR(-16,-7,32,7,3.4,A_WOOD)+
      aD("M-13 -47 L13 -47 L3 -27 L13 -7 L-13 -7 L-3 -27Z","#dcefe8")+
      aD("M-10 -44 L10 -44 L2 -30 L-2 -30Z",A_SAND)+aD("M-9 -9 L9 -9 L2 -20 L-2 -20Z",A_SAND);
    if(/ストップウォッチ/.test(t)) return aR(-6,-58,12,8,3.4,A_GREY)+aC(0,-28,21,A_WHITE)+
      '<circle cx="0" cy="-28" r="21" fill="none" stroke="'+A_GREY+'" stroke-width="5"/>'+
      aL("M0 -28 L0 -42 M0 -28 L9 -22",A_RED,3.4)+aC(0,-28,3.2,A_BROWN);
    if(/計算機/.test(t)) return aR(-17,-48,34,46,7,c)+aR(-12,-42,24,11,3,"#dcefe8")+
      aC(-8,-23,3.6,A_WHITE)+aC(0,-23,3.6,A_WHITE)+aC(8,-23,3.6,A_WHITE)+
      aC(-8,-13,3.6,A_WHITE)+aC(0,-13,3.6,A_WHITE)+aC(8,-13,3.6,A_ROSE);
    if(/そろばん/.test(t)){ var s=aR(-26,-40,52,34,5,A_WOOD)+aR(-21,-35,42,24,3,A_CREAM),i;
      for(i=0;i<5;i++){ var x=-16+i*8; s+=aL("M"+x+" -35 L"+x+" -11",A_GREY,2)+
        aE(x,-29+(i%2)*4,3.6,2.8,A_BROWN)+aE(x,-19+(i%3)*2,3.6,2.8,A_WOOD2); }
      return s+aL("M-21 -24 L21 -24",A_WOOD2,2.6); }
    if(t==="パソコン") return aR(-24,-52,48,34,6,A_GREY)+aR(-20,-48,40,26,4,"#cfe8ef")+aC(9,-41,4.6,A_YELLOW)+aP("-17,-24 -5,-37 6,-24",A_LEAF)+aL("M0 -18 L0 -11 M-12 -9 L12 -9",A_GREY,4.4)+aR(-20,-7,40,7,3.4,A_WHITE);
    if(/ノートパソコン/.test(t)) return aR(-22,-46,44,32,5,A_GREY)+aR(-18,-42,36,24,3,"#cfe8ef")+
      aC(8,-36,4.6,A_YELLOW)+aP("-16,-20 -5,-32 5,-20",A_LEAF)+aP("-24,-12 24,-12 28,-2 -28,-2",A_GREY)+
      aL("M-16 -8 L16 -8",A_WHITE,2.6);
    if(/タブレット|スマートフォン/.test(t)){
      var w=/タブレット/.test(t)?36:24, h=/タブレット/.test(t)?46:50;
      return aR(-w/2,-h,w,h,7,A_GREY)+aR(-w/2+4,-h+5,w-8,h-13,4,"#cfe8ef")+
        aC(w/2-10,-h+13,4,A_YELLOW)+aP((-w/2+5)+",-9 "+(-2)+","+(-h+22)+" "+(w/2-6)+",-9",A_LEAF)+aC(0,-4.5,2.4,A_WHITE);
    }
    if(t==="キーボード") return aR(-28,-28,56,22,7,A_WHITE)+
      aR(-23,-23,9,7,2.4,A_GREY)+aR(-11,-23,9,7,2.4,A_GREY)+aR(1,-23,9,7,2.4,A_GREY)+aR(13,-23,9,7,2.4,A_GREY)+
      aR(-16,-13,32,6,3,A_GREY);
    if(t==="マウス") return aE(0,-22,15,21,c)+aL("M0 -43 L0 -28",A_WHITE,3)+aC(0,-33,3,A_WHITE)+
      aL("M0 -43 Q14 -52 22 -46",A_GREY,2.6);
    if(/モニター|テレビ/.test(t)) return aR(-26,-48,52,36,6,A_GREY)+aR(-22,-44,44,28,4,"#cfe8ef")+
      aC(10,-37,5,A_YELLOW)+aP("-20,-18 -7,-32 5,-18",A_LEAF)+aP("0,-18 10,-28 20,-18",A_DEEP)+
      aL("M0 -12 L0 -5 M-13 -2 L13 -2",A_GREY,4.6)+(/テレビ/.test(t)? aL("M-8 -48 L-20 -60 M8 -48 L20 -60",A_GREY,2.8):"");
    if(/プリンター/.test(t)) return aR(-15,-52,30,20,3,A_WHITE)+aL("M-10 -44 L10 -44 M-10 -37 L6 -37",A_GREY,2.6)+
      aR(-24,-34,48,24,7,c)+aR(-14,-16,28,15,3,A_WHITE)+aHeart(0,-9,.9,A_ROSE)+aC(17,-28,3,A_LEAF);
    if(/スキャナー/.test(t)) return aR(-25,-24,50,18,7,c)+aR(-20,-42,40,20,4,A_WHITE)+
      aL("M-14 -34 L14 -34",A_SKY,4)+aC(17,-15,3,A_LEAF);
    if(/カメラ三脚/.test(t)) return cameraShape("カメラ",c)+aL("M0 -4 L-18 4 M0 -4 L0 5 M0 -4 L18 4",A_GREY,4);
    if(/一眼カメラ|フィルムカメラ|ビデオカメラ/.test(t)) return cameraShape(t,c);
    if(/マイク/.test(t)) return '<g transform="rotate(18)">'+aR(-9,-58,18,30,9,A_GREY)+
      aL("M-9 -48 L9 -48 M-9 -40 L9 -40",A_WHITE,2.6)+aR(-5,-30,10,30,5,c)+aC(0,-18,3.4,A_ROSE)+'</g>'+
      aL("M18 -44 q7 8 0 16 M24 -50 q10 14 0 28",A_GOLD,3);
    if(/ヘッドホン/.test(t)) return aL("M-19 -18 A20 22 0 0 1 19 -18",A_GREY,6)+
      aR(-26,-30,13,24,6,c)+aR(13,-30,13,24,6,c)+aHeart(-19.5,-18,.8,A_WHITE)+aHeart(19.5,-18,.8,A_WHITE);
    if(/スピーカー/.test(t)) return aR(-16,-50,32,48,7,c)+aC(0,-18,10,A_GREY)+aC(0,-18,5,A_WHITE)+aC(0,-40,5.4,A_GREY);
    if(/レコードプレーヤー/.test(t)) return aR(-26,-24,52,18,6,A_WOOD)+aC(-7,-27,17,A_GREY)+aC(-7,-27,6,A_ROSE)+
      aL("M18 -40 L6 -24",A_GREY,3.6)+aC(19,-42,4.6,A_GOLD);
    if(/カセットテープ/.test(t)) return aR(-25,-38,50,32,6,c)+aR(-18,-32,36,14,4,A_WHITE)+
      aC(-10,-25,5.4,A_GREY)+aC(10,-25,5.4,A_GREY)+aL("M-16 -12 L16 -12",A_WHITE,3.4);
    if(/ラジオ/.test(t)) return aL("M12 -36 L28 -58",A_GREY,3.4)+aC(29,-59,3.4,A_GREY)+
      aR(-24,-38,48,34,8,c)+aC(-11,-21,9,A_WHITE)+aC(-11,-21,4.6,A_GREY)+
      aR(3,-32,16,9,3,"#f6e3a1")+aC(7,-14,3.6,A_WHITE)+aC(16,-14,3.6,A_WHITE);
    if(/設計図|青写真/.test(t)) return paperShape(t,c);
    if(/家の模型|ジオラマ模型/.test(t)) return aR(-27,-8,54,7,3,A_LEAF)+
      aR(-16,-32,32,25,3,A_CREAM)+aP("-21,-32 21,-32 0,-50",A_POT)+aR(-5,-22,10,15,4,A_BROWN)+
      aR(-13,-28,7,8,2,"#cfe8ef")+aR(7,-28,7,8,2,"#cfe8ef")+aC(21,-18,7,A_LEAF)+aL("M21 -12 L21 -6",A_BROWN,3.4)+(/ジオラマ/.test(t)?aL("M-27 -4 Q0 -10 27 -4",A_GREY,4)+aC(-22,-16,6,A_MINT)+aL("M-22 -11 L-22 -6",A_BROWN,3):"");
    if(/模型飛行機/.test(t)) return airShape("飛行機",c)+aL("M0 -14 L0 -4 M-12 -2 L12 -2",A_WOOD2,4);
    if(/プラモデル/.test(t)) return aR(-24,-42,48,38,5,A_WHITE)+aR(-24,-42,48,12,5,c)+
      '<g transform="translate(0 16) scale(.72)">'+carShape("自動車",A_ROSE)+'</g>'+aStar(16,-36,5,A_YELLOW);
    if(/レゴブロック|積み木タワー/.test(t)) return blocksShape(t,c)+aC(-18,-24,4,A_ROSE)+aC(-8,-24,4,A_ROSE)+aC(4,-45,4,A_YELLOW)+aC(14,-45,4,A_YELLOW);
    if(t==="パズル") return aR(-22,-44,44,40,6,A_WHITE)+aR(-19,-41,13,17,3,A_ROSE)+aR(-4,-41,13,17,3,A_YELLOW)+aR(11,-41,9,17,3,A_SKY)+aR(-19,-21,13,15,3,A_MINT)+aR(-4,-21,13,15,3,A_LILAC)+aStar(15,-14,5,A_GOLD);
    if(/ジグソーパズル/.test(t)) return aR(-22,-44,44,40,5,"#cfe8ef")+
      aD("M-22 -44 L-4 -44 Q-8 -36 0 -34 Q8 -36 4 -44 L22 -44 L22 -24 Q14 -28 12 -20 Q14 -12 22 -16 L22 -4 L-22 -4Z",A_MINT)+
      aC(9,-35,4.6,A_YELLOW)+aP("-18,-8 -8,-22 2,-8",A_LEAF)+aD("M12 -16 Q20 -20 24 -12 Q20 -4 12 -8Z",A_ROSE);
    if(/ルービックキューブ/.test(t)){
      var cols3=[A_RED,A_YELLOW,A_LEAF,A_BLUE,A_WHITE,A_ORANGE],s2="",i2;
      for(i2=0;i2<9;i2++) s2+=aR(-21+(i2%3)*14.5,-46+Math.floor(i2/3)*14.5,13,13,3,cols3[(i2*2)%6]);
      return s2;
    }
    if(/チェス盤|将棋盤|囲碁盤/.test(t)){
      var s3=aR(-24,-42,48,40,4,A_WOOD)+aR(-20,-38,40,32,3,/囲碁|将棋/.test(t)?A_SAND:A_CREAM),i3;
      if(/チェス/.test(t)){ for(i3=0;i3<8;i3++) s3+=aR(-20+(i3%4)*20+(Math.floor(i3/4)%2)*10,-38+Math.floor(i3/4)*16,10,16,1,A_GREY);
        s3+=aP("-14,-14 -8,-30 -2,-14",A_WHITE)+aC(10,-24,6,A_GREY); }
      else { s3+=aL("M-10 -38 L-10 -6 M0 -38 L0 -6 M10 -38 L10 -6 M-20 -27 L20 -27 M-20 -16 L20 -16",A_WOOD2,2);
        if(/囲碁/.test(t)) s3+=aC(-10,-27,4.6,A_WHITE)+aC(0,-16,4.6,A_GREY)+aC(10,-27,4.6,A_WHITE)+aC(0,-32,4.2,A_GREY);
        else s3+=aP("-14,-12 -8,-26 -2,-12",A_SAND)+aP("4,-22 10,-34 16,-22",A_WOOD); }
      return s3;
    }
    if(/かるた|トランプ/.test(t)) return aR(-20,-44,26,38,5,A_WHITE)+aR(-6,-48,26,38,5,A_CREAM)+
      (/トランプ/.test(t)? aHeart(7,-30,1.5,A_RED)+aC(-13,-28,5,A_GREY)
                          : petals(7,-30,8,A_PINK,A_YELLOW,5)+aL("M-16 -36 L-8 -36 M-16 -28 L-8 -28",A_GREY,2.6));
    if(/サイコロ/.test(t)) return aR(-19,-42,38,38,8,A_WHITE)+aC(0,-23,6,A_RED)+
      aC(-11,-34,3.6,A_GREY)+aC(11,-34,3.6,A_GREY)+aC(-11,-12,3.6,A_GREY)+aC(11,-12,3.6,A_GREY);
    return null;
  }
  /* ---- other / daily life ---- */
  function lampShape(t,c){
    if(/ペンダントライト|玄関灯|門柱灯/.test(t)) return aL("M0 -60 L0 -42",A_GREY,3)+
      aD("M-19 -22 A19 19 0 0 1 19 -22Z",c)+aC(0,-20,7,A_YELLOW)+aL("M-14 -12 l-4 6 M0 -10 L0 -2 M14 -12 l4 6",A_GOLD,2.8)+
      (/門柱/.test(t)? aR(-5,-12,10,14,3,A_GREY):/玄関灯/.test(t)? aR(-24,-46,8,30,3,A_GREY)+aL("M-16 -42 L-8 -38",A_GREY,3.6):"");
    if(/スタンドライト/.test(t)) return aL("M0 -34 L0 -4",A_GREY,4.6)+aE(0,-3,14,4.6,A_GREY)+
      aP("-16,-34 16,-34 11,-54 -11,-54",c)+aC(0,-38,6,A_YELLOW);
    if(/星型ランプ/.test(t)) return feelingsTitle(t,c);
    if(/三日月/.test(t)) return natureTitle(t,c);
    return aP("-17,-28 17,-28 12,-50 -12,-50",c)+aC(0,-32,7,A_YELLOW)+
      aL("M0 -28 L0 -8",A_GREY,4.6)+aE(0,-5,14,4.6,A_WOOD);
  }
  function shelfShape(t,c){
    if(/本棚|食器棚|調味料棚|ネット棚|出窓型の棚|棚$/.test(t)){
      var s=aR(-22,-54,44,52,5,A_WOOD)+aR(-18,-50,36,44,3,A_CREAM)+
        aL("M-18 -35 L18 -35 M-18 -20 L18 -20",A_WOOD,4);
      if(/本棚/.test(t)) s+=aR(-15,-48,7,13,2,A_RED)+aR(-7,-48,7,13,2,A_BLUE)+aR(1,-48,7,13,2,A_YELLOW)+
        aR(-14,-33,8,13,2,A_TEAL)+aR(-4,-33,8,13,2,A_ROSE)+aC(11,-27,5,A_LEAF)+
        aR(-15,-18,9,12,2,A_PURPLE)+aC(8,-12,6,A_GOLD);
      else if(/食器棚/.test(t)) s+=aE(-9,-42,7,4.6,A_WHITE)+aE(9,-42,7,4.6,A_SKY)+
        aD("M-15 -27 L-3 -27 L-5 -21 L-13 -21Z",A_WHITE)+aC(9,-27,5.4,A_ROSE)+aR(-12,-17,9,11,3,A_TEAL)+aR(3,-17,9,11,3,A_YELLOW);
      else if(/調味料/.test(t)) s+=aR(-15,-47,8,12,3,A_RED)+aR(-5,-47,8,12,3,A_YELLOW)+aR(5,-47,8,12,3,A_LEAF)+
        aR(-13,-32,9,12,3,A_SKY)+aR(1,-32,9,12,3,A_ROSE)+aC(0,-12,5.4,A_GOLD);
      else if(/ネット棚/.test(t)) s+=aL("M-18 -50 L18 -6 M18 -50 L-18 -6 M-18 -35 L18 -35 M-18 -20 L18 -20",A_GREY,1.8)+aC(-9,-42,5,A_LEAF)+aC(10,-26,5,A_GOLD);
      else if(/出窓/.test(t)) s+=aR(-14,-48,28,20,4,"#cfe8ef")+aL("M0 -48 L0 -28 M-14 -38 L14 -38",A_WHITE,3)+petals(-8,-16,6,A_PINK,A_YELLOW,5)+aC(10,-15,5.4,A_LEAF);
      else s+=petals(-9,-42,6.4,A_PINK,A_YELLOW,5)+aC(10,-42,6,A_LEAF)+aR(-14,-32,11,12,3,c)+aC(9,-26,6,A_GOLD)+aR(-8,-17,16,11,3,A_WHITE);
      return s;
    }
    if(/引き出し箪笥|衣装ケース|靴箱|ファイルボックス|書類トレー/.test(t)){
      var s2=aR(-23,-48,46,46,6,c);
      if(/書類トレー/.test(t)) return aR(-24,-20,48,9,4,c)+aR(-20,-32,44,9,4,A_WHITE)+aR(-16,-44,40,9,4,c)+
        aL("M-12 -40 L12 -40",A_GREY,2.6);
      s2+=aL("M-23 -33 L23 -33 M-23 -18 L23 -18",A_WHITE,3.6)+(/衣装ケース/.test(t)?aR(-14,-44,28,7,3,"#dcefe8")+aR(-14,-29,28,7,3,"#dcefe8"):aR(-7,-28,14,5,2.5,A_GREY))+
        aR(-7,-13,14,5,2.5,A_GREY)+(/ファイル/.test(t)?aR(-16,-46,9,14,2,A_RED)+aR(-5,-46,9,14,2,A_BLUE)+aR(6,-46,9,14,2,A_YELLOW):aR(-7,-43,14,5,2.5,A_GREY));
      if(/靴箱/.test(t)) s2+=shoePair(A_ROSE,A_WHITE).replace(/translate/g,"");
      return s2;
    }
    if(/ハンガーラック|室内物干し|物干し竿/.test(t)){
      var rack=aL("M-24 0 L-24 -52 M24 0 L24 -52 M-26 -52 L26 -52",A_GREY,4.4);
      if(/物干し竿/.test(t)) return aL("M-30 -50 L30 -50",A_GREY,4.6)+aR(-22,-50,17,28,4,A_WHITE)+aR(2,-50,18,24,4,A_SKY)+aC(-18,-52,3,A_ROSE)+aC(16,-52,3,A_YELLOW);
      if(/室内物干し/.test(t)) return rack+aR(-20,-52,16,26,4,A_WHITE)+aR(3,-52,17,22,4,A_MINT)+aC(-16,-54,3,A_ROSE)+aC(16,-54,3,A_SKY);
      return rack+'<g transform="translate(-12 8) scale(.78)">'+garmentShape("tshirt",A_SKY)+'</g>'+
      '<g transform="translate(13 8) scale(.78)">'+garmentShape("dress",A_ROSE)+'</g>';
    }
    if(/鏡台|姿見|鏡キャビネット/.test(t)){
      if(/姿見/.test(t)) return aR(-16,-58,32,54,13,A_WOOD)+aR(-12,-54,24,46,10,"#dcefe8")+
        aL("M-7 -48 L5 -20 M2 -50 L12 -28",A_WHITE,3.6)+aL("M-12 0 L12 0",A_WOOD2,5);
      if(/鏡キャビネット/.test(t)) return aR(-18,-56,36,48,7,A_WHITE)+aR(-14,-52,28,40,5,"#dcefe8")+aL("M0 -52 L0 -12",A_WHITE,3.4)+aC(5,-32,3,A_GREY)+aL("M-8 -46 L3 -24",A_WHITE,3.4);
      return aC(0,-42,16,A_WOOD)+aC(0,-42,12.6,"#dcefe8")+aL("M-7 -50 L4 -34",A_WHITE,3.4)+
        aR(-23,-26,46,9,4,A_WOOD)+aL("M-18 -17 L-18 0 M18 -17 L18 0",A_WOOD2,4.6)+
        aR(-8,-21,16,6,3,A_ROSE)+aC(-15,-30,3.6,A_GOLD);
    }
    return null;
  }
  function applianceShape(t,c){
    if(/冷蔵庫/.test(t)) return aR(-18,-56,36,54,7,A_WHITE)+aL("M-18 -38 L18 -38",A_GREY,3.4)+
      aL("M12 -50 L12 -42 M12 -32 L12 -14",A_GREY,3.6)+aC(-9,-47,3.4,A_ROSE)+aR(-13,-30,10,8,3,A_YELLOW);
    if(/電子レンジ|オーブントースター/.test(t)) return aR(-25,-38,50,34,7,A_WHITE)+
      aR(-20,-33,30,24,4,"#cfe8ef")+aC(17,-28,4.4,A_GREY)+aC(17,-17,4.4,A_ROSE)+
      (/トースター/.test(t)? aD("M-12 -38 Q-12 -50 -2 -50 L6 -50 Q14 -50 13 -38Z","#f0d0a0"):"");
    if(/炊飯器/.test(t)) return aD("M-20 -8 Q-22 -34 -8 -40 L10 -40 Q22 -34 20 -8 Q0 -2 -20 -8Z",A_WHITE)+
      aE(0,-40,15,5.4,c)+aR(-8,-26,16,10,4,"#dcefe8")+aC(0,-21,3,A_RED)+steam(0,-48);
    if(/コーヒーメーカー/.test(t)) return aR(-18,-52,24,48,7,c)+aR(-13,-44,14,10,3,A_WHITE)+
      aD("M6 -34 L22 -34 L19 -8 L8 -8Z","#dcefe8")+aD("M8 -24 L20 -24 L19 -9 L9 -9Z","#a97c6b")+aC(-6,-18,3.6,A_RED);
    if(/ミキサー|フードプロセッサー/.test(t)) return aP("-14,-52 14,-52 10,-24 -10,-24","#dcefe8")+
      aR(-15,-56,30,7,3.4,c)+aD("M-13 -24 L13 -24 L16 -4 L-16 -4Z",c)+aC(0,-14,4.6,A_WHITE)+
      aC(-6,-38,4.6,A_ROSE)+aC(5,-42,4.2,A_YELLOW)+aL("M14 -46 Q24 -42 20 -32",A_GREY,3.6)+(/フード/.test(t)?aR(-17,-56,34,7,3.4,A_GREY):"");
    if(/食器洗いかご/.test(t)) return aD("M-23 -28 L23 -28 L18 -3 L-18 -3Z",A_SKY)+
      aL("M-20 -18 L20 -18 M-12 -28 L-10 -4 M0 -28 L0 -4 M12 -28 L10 -4",A_WHITE,2.8)+
      aE(-10,-33,9,5.4,A_WHITE,-18)+aE(9,-35,9,5.4,A_ROSE,16);
    if(/ゴミ箱/.test(t)) return aD("M-16 -40 L16 -40 L13 -3 Q12 0 8 0 L-8 0 Q-12 0 -13 -3Z",c)+
      aR(-18,-47,36,9,4.4,A_GREY)+aL("M-7 -32 L-6 -10 M7 -32 L6 -10",A_WHITE,3);
    if(/洗濯かご/.test(t)) return aD("M-23 -32 L23 -32 L18 -3 L-18 -3Z",A_WHITE)+
      aL("M-21 -21 L21 -21 M-19 -11 L19 -11 M-10 -32 L-8 -3 M10 -32 L8 -3",A_GREY,2.6)+
      aE(-9,-36,10,6,A_SKY,-16)+aE(9,-37,10,6,A_ROSE,14);
    if(/洗濯機|乾燥機/.test(t)) return aR(-20,-50,40,48,8,A_WHITE)+aC(0,-24,14,A_GREY)+aC(0,-24,10,"#cfe8ef")+
      aD("M-9 -20 Q0 -30 9 -20 Q4 -13 -4 -15Z",/乾燥機/.test(t)?A_PEACH:A_SKY)+aC(-13,-43,3.4,A_TEAL)+aR(2,-46,13,6,3,"#dcefe8")+(/乾燥機/.test(t)?steam(14,-52):aC(14,-40,2.6,A_SKY));
    if(/アイロン台/.test(t)) return aP("-28,-34 22,-34 28,-26 -20,-26",A_SKY)+
      aL("M-16 -26 L12 0 M14 -26 L-14 0",A_GREY,4.4)+garmentShape("tshirt",A_WHITE).replace(/translate/g,"");
    if(t==="アイロン") return aD("M-24 -8 Q-20 -26 -2 -28 L18 -26 Q27 -24 26 -14 L24 -8Z",A_WHITE)+
      aL("M-12 -27 Q0 -40 14 -27",c,6)+aR(-24,-11,50,6,3,A_GREY)+steam(16,-36);
    if(/掃除機/.test(t)) return aE(-12,-14,16,12,c)+aC(-16,-8,7,A_GREY)+aC(-16,-8,3,A_WHITE)+
      aL("M0 -22 L24 -48",A_GREY,4.6)+aR(14,-54,17,9,4,A_GREY)+aL("M-24 -24 Q-30 -38 -18 -42",A_GREY,3.4);
    if(/ほうき/.test(t)) return aL("M8 -56 L-4 -24",A_WOOD2,4.6)+aP("-16,-24 8,-24 14,0 -22,0","#e8d9a8")+
      aL("M-12 -22 L-16 -2 M-4 -22 L-5 -2 M4 -22 L6 -2",A_WOOD2,2.6)+aL("M-15 -18 L9 -18",A_RED,3.6);
    if(/ちりとり/.test(t)) return aP("-24,-6 24,-6 14,-26 -14,-26",A_TEAL)+aL("M0 -26 L0 -44",A_GREY,4.6)+
      aR(-9,-52,18,10,5,A_TEAL)+aC(-8,-14,3,A_SAND)+aC(6,-16,2.6,A_SAND);
    if(/モップ|フロアワイパー|雑巾掛け/.test(t)){
      if(/雑巾/.test(t)) return aL("M-22 0 L-22 -48 M22 0 L22 -48 M-24 -48 L24 -48",A_WOOD2,4.4)+
        aR(-18,-48,15,26,4,A_WHITE)+aR(3,-48,15,26,4,A_SKY)+aL("M-18 -36 L-3 -36 M3 -36 L18 -36",A_GREY,2.6);
      return aL("M10 -56 L-4 -22",A_GREY,4.6)+
        (/ワイパー/.test(t)? aR(-24,-22,42,11,5,A_WHITE)+aL("M-20 -16 L14 -16",A_SKY,3)
                          : aL("M-4 -22 L-18 -2 M-4 -22 L-8 0 M-4 -22 L2 0 M-4 -22 L12 -4",A_SKY,5.4));
    }
    if(/空気清浄機|除湿機/.test(t)) return aR(-17,-52,34,50,9,A_WHITE)+
      aL("M-11 -42 L11 -42 M-11 -34 L11 -34 M-11 -26 L11 -26",A_GREY,3)+aC(0,-14,5,A_TEAL)+
      (/除湿/.test(t)? aD("M0 -54 Q7 -44 0 -40 Q-7 -44 0 -54Z",A_SKY):leafAt(0,-56,9,4.6,-20,A_LEAF));
    if(/加湿器/.test(t)) return aR(-16,-38,32,36,9,A_WHITE)+aE(0,-38,10,4.4,A_SKY)+aC(-7,-50,5,"#dcefe8")+aC(6,-56,6,"#e6f3f7")+aC(0,-20,5,A_TEAL);
    if(/扇風機/.test(t)) return aC(0,-38,20,"#dcefe8")+'<circle cx="0" cy="-38" r="20" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+
      aE(-8,-44,9,5.4,A_SKY,-34)+aE(9,-43,9,5.4,A_SKY,30)+aE(0,-29,9,5.4,A_BLUE,90)+aC(0,-38,4.4,A_WHITE)+
      aL("M0 -18 L0 -6",A_GREY,5)+aE(0,-4,15,4.6,A_GREY);
    if(/壁掛けエアコン/.test(t)) return aR(-27,-48,54,20,8,A_WHITE)+aL("M-20 -34 L20 -34",A_GREY,3.4)+
      aL("M-16 -24 q-3 8 1 14 M0 -24 q-3 8 1 14 M16 -24 q-3 8 1 14",A_SKY,3);
    if(/ヒーター|電気ストーブ/.test(t)) return stoveShape(t,c);
    if(/キッチンワゴン/.test(t)) return aR(-22,-44,44,8,4,A_WOOD)+aR(-22,-26,44,8,4,A_WOOD)+
      aL("M-19 -36 L-19 -4 M19 -36 L19 -4",A_GREY,4.4)+aC(-16,-2,4.6,A_GREY)+aC(16,-2,4.6,A_GREY)+
      aR(-15,-56,12,12,4,A_TEAL)+aC(9,-50,6,A_ROSE)+aR(-12,-38,15,11,3,A_WHITE);
    return null;
  }
  function bathroomTitle(t,c){
    if(/歯ブラシ立て/.test(t)) return aR(-14,-28,28,28,7,c)+
      aL("M-7 -28 L-13 -52 M6 -28 L12 -50",A_ROSE,4.4)+aR(-19,-58,11,9,3,A_WHITE)+aR(7,-56,11,9,3,A_SKY);
    if(/コップスタンド/.test(t)) return aL("M0 0 L0 -30 M-18 -30 L18 -30",A_GREY,4.4)+
      aD("M-20 -30 L-6 -30 L-8 -14 L-18 -14Z",A_SKY)+aD("M6 -30 L20 -30 L18 -14 L8 -14Z",A_ROSE);
    if(/タオル掛け/.test(t)) return aL("M-24 -48 L24 -48",A_GREY,4.6)+aR(-17,-48,15,34,5,A_SKY)+
      aR(3,-48,15,30,5,A_ROSE)+aL("M-17 -38 L-2 -38 M3 -38 L18 -38",A_WHITE,3.4);
    if(/石鹸置き/.test(t)) return aE(0,-8,22,7,A_SKY)+aR(-15,-22,30,14,7,A_ROSE)+aC(-6,-26,4.4,A_WHITE)+aC(7,-28,5.4,"#e6f3f7")+aC(14,-20,3.6,A_WHITE);
    if(/シャンプーボトル|リンスボトル|ボディソープポンプ/.test(t)){
      var col=/シャンプー/.test(t)?A_ROSE:/リンス/.test(t)?A_LILAC:A_TEAL;
      return aL("M0 -44 L0 -52 L13 -52",A_GREY,4.4)+aR(-7,-46,14,8,3.4,A_GREY)+
        aD("M-13 -38 L13 -38 L15 -4 Q15 0 10 0 L-10 0 Q-15 0 -15 -4Z",col)+
        aR(-10,-29,20,16,4,A_WHITE)+aC(0,-21,4.4,col);
    }
    if(/バスマット/.test(t)) return rugShape("ラグ",A_SKY)+aC(-10,-18,3.4,A_WHITE)+aC(10,-20,3,A_WHITE);
    if(/風呂椅子/.test(t)) return chairShape(c,"bath");
    if(/風呂桶/.test(t)) return aD("M-21 -30 L21 -30 L16 -3 L-16 -3Z",A_WOOD)+aE(0,-30,21,6,"#cfe8ef")+
      aL("M-19 -19 L19 -19",A_WOOD2,3.4)+aC(-7,-33,3.6,A_WHITE)+aC(8,-34,4.2,A_WHITE);
    if(/シャワーヘッド/.test(t)) return aL("M8 -52 Q22 -44 18 -28 Q15 -14 24 -4",A_GREY,4)+
      aD("M-16 -44 L10 -52 L14 -38 L-10 -30Z",A_GREY)+aL("M-12 -32 L-20 -16 M-4 -30 L-9 -13 M4 -31 L3 -14",A_SKY,3);
    if(/洗面台/.test(t)) return aR(-20,-30,40,28,6,A_WHITE)+aE(0,-31,19,6,"#dcefe8")+
      aL("M0 -36 L0 -46 L10 -46",A_GREY,4.4)+aL("M-20 -16 L20 -16",A_GREY,3)+aC(-10,-9,3,A_GREY)+aC(10,-9,3,A_GREY)+
      aR(-14,-56,28,14,6,"#dcefe8");
    if(/ドライヤー/.test(t)) return aD("M-24 -40 L8 -40 Q20 -38 20 -28 Q20 -18 8 -17 L-10 -17 L-14 -4 L-24 -4Z",c)+
      aC(-16,-28,7,A_WHITE)+aL("M8 -36 L24 -32 L24 -24 L10 -22",A_GREY,4)+
      aL("M28 -34 q8 4 12 0 M28 -26 q8 2 12 6",A_SKY,3);
    if(/ヘアブラシ|櫛/.test(t)){
      if(/櫛/.test(t)) return aR(-24,-38,48,10,5,c)+aL("M-19 -28 L-19 -10 M-11 -28 L-11 -10 M-3 -28 L-3 -10 M5 -28 L5 -10 M13 -28 L13 -10 M20 -28 L20 -12",c,4.4);
      return aE(0,-36,15,19,c)+aC(-6,-42,2.4,A_WHITE)+aC(5,-36,2.4,A_WHITE)+aC(-4,-29,2.4,A_WHITE)+
        aR(-5,-20,10,20,5,A_WOOD2);
    }
    if(/爪切りケース/.test(t)) return aR(-18,-30,36,26,9,c)+aL("M-18 -21 L18 -21",A_WHITE,3)+
      aL("M-8 -36 L8 -44 M-6 -31 L10 -36",A_GREY,4)+aC(12,-38,3.6,A_ROSE);
    if(/救急箱/.test(t)) return aL("M-10 -38 Q-10 -50 0 -50 Q10 -50 10 -38",A_GREY,4.4)+
      aR(-23,-38,46,34,7,A_WHITE)+aL("M0 -30 L0 -12 M-9 -21 L9 -21",A_RED,7);
    return null;
  }
  function clothingTitle(t,c){
    if(t==="Tシャツ") return garmentShape("tshirt",c);
    if(/ワンピース/.test(t)) return garmentShape("dress",c);
    if(/スカート/.test(t)) return garmentShape("skirt",c);
    if(/ズボン|ジーンズ/.test(t)) return garmentShape("pants",/ジーンズ/.test(t)?A_BLUE:c);
    if(/セーター|カーディガン/.test(t)) return garmentShape("sweater",c)+
      (/カーディガン/.test(t)? aL("M0 -44 L0 -8",A_WHITE,3.4)+aC(0,-36,2.4,A_GOLD)+aC(0,-27,2.4,A_GOLD)+aC(0,-18,2.4,A_GOLD):"");
    if(/ジャケット/.test(t)) return '<g transform="translate(0 8) scale(1 .82)">'+garmentShape("coat",A_TEAL)+'</g>';
    if(t==="コート") return garmentShape("coat",c);
    if(/パーカー/.test(t)) return garmentShape("hoodie",c);
    if(/帽子|キャップ|ニット帽/.test(t)) return hatShape(t,c);
    if(/マフラー/.test(t)) return aD("M-18 -48 Q0 -38 18 -48 L16 -34 Q0 -26 -16 -34Z",c)+
      aR(-16,-36,13,32,6,c)+aR(4,-34,13,26,6,A_WHITE)+aL("M-16 -24 L-3 -24 M4 -22 L17 -22",A_WHITE,3.4)+
      aL("M-14 -4 L-14 3 M-8 -4 L-8 3 M7 -8 L7 -1 M13 -8 L13 -1",c,3);
    if(/手袋/.test(t)&&!/園芸|作業/.test(t)) return mittenPair(A_ROSE);
    if(/靴下/.test(t)){
      function sock(x,col){ return '<g transform="translate('+x+' 0)">'+
        aD("M-8 -48 L8 -48 L8 -20 Q20 -16 19 -7 Q18 0 8 0 L-8 0Z",col)+aR(-8,-48,16,8,3.4,A_WHITE)+
        aL("M-8 -34 L8 -34",A_WHITE,3.4)+'</g>'; }
      return sock(-12,c)+sock(13,A_ROSE);
    }
    if(/スニーカー|ブーツ|サンダル|長靴/.test(t)){
      if(/サンダル/.test(t)) return natureTitle("ビーチサンダル",A_ROSE);
      if(/ブーツ|長靴/.test(t)){
        function boot(x,col){ return '<g transform="translate('+x+' 0)">'+
          aD("M-10 -48 L9 -48 L9 -16 Q22 -13 22 -5 L22 0 L-10 0Z",col)+aR(-11,-52,21,7,3.4,A_WHITE)+
          aR(-11,-5,34,5,2.5,A_GREY)+'</g>'; }
        return boot(-14,/長靴/.test(t)?A_YELLOW:c)+boot(15,/長靴/.test(t)?A_YELLOW:c);
      }
      return shoePair(c,A_WHITE);
    }
    if(/腕時計/.test(t)) return aR(-8,-56,16,18,6,c)+aR(-8,-20,16,18,6,c)+aC(0,-28,15,A_WHITE)+
      '<circle cx="0" cy="-28" r="15" fill="none" stroke="'+A_GOLD+'" stroke-width="4.6"/>'+
      aL("M0 -28 L0 -37 M0 -28 L7 -24",A_BROWN,3);
    if(/サングラス/.test(t)) return sunglassesShape(c);
    if(/財布型ポーチ|リュック型バッグ|ショルダーバッグ|エコバッグ/.test(t))
      return /リュック/.test(t)? backpackShape(A_TEAL,false) : bagShape(t,c);
    if(/日傘/.test(t)) return umbrellaShape(A_ROSE,false)+aL("M-28 -27 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0",A_WHITE,3.4);
    if(t==="傘") return umbrellaShape(c,false);
    if(t==="杖") return aL("M6 -50 L-8 2",A_WOOD2,5.4)+aL("M6 -50 Q16 -56 18 -46",A_WOOD2,5.4)+aC(-8,2,3.6,A_GREY);
    if(/レインコート/.test(t)) return garmentShape("coat",A_YELLOW);
    if(/扇子/.test(t)) return aP("0,0 -26,-34 -13,-48 0,-52 13,-48 26,-34",A_CREAM)+
      aL("M0 0 L-20 -38 M0 0 L-9 -48 M0 0 L0 -52 M0 0 L9 -48 M0 0 L20 -38",A_WOOD2,2.6)+petals(0,-34,7,A_PINK,A_YELLOW,5);
    if(/うちわ/.test(t)) return feelingsTitle(t,c);
    if(/ハンカチ/.test(t)) return aP("-20,-44 16,-50 22,-12 -14,-6",A_WHITE)+
      aP("-20,-44 -14,-6 4,-10",c)+aHeart(6,-30,1.1,A_ROSE)+aL("M-18 -38 L18 -44",A_GREY,2.4);
    if(/ティッシュケース|ポケットティッシュ/.test(t)){
      if(/ポケット/.test(t)) return aR(-20,-34,40,28,7,c)+aE(0,-24,12,5,A_WHITE)+
        aD("M-7 -25 Q-9 -40 0 -43 Q7 -36 5 -28 Q10 -36 14 -33 Q12 -26 7 -24Z",A_WHITE);
      return tissueShape(t,c);
    }
    if(/マスクケース/.test(t)) return aR(-23,-32,46,28,9,c)+aD("M-15 -24 Q0 -30 15 -24 L12 -12 Q0 -7 -12 -12Z",A_WHITE)+
      aL("M-15 -24 Q-22 -20 -18 -13 M15 -24 Q22 -20 18 -13",A_WHITE,2.8);
    if(/除菌シート/.test(t)) return aR(-20,-34,40,30,8,A_TEAL)+aE(0,-24,12,5,A_WHITE)+
      aD("M-8 -25 Q-10 -42 0 -45 Q7 -38 5 -29 Q11 -37 15 -34 Q13 -26 8 -24Z",A_WHITE)+aL("M0 -16 L0 -9 M-3.5 -12.5 L3.5 -12.5",A_WHITE,3.4);
    if(/ハンドクリーム|リップクリーム/.test(t)){
      if(/リップ/.test(t)) return aR(-8,-30,16,28,5,A_ROSE)+aR(-8,-42,16,13,5,A_WHITE)+aHeart(0,-16,1,A_WHITE);
      return aR(-7,-52,14,9,3.4,A_WHITE)+aD("M-13 -43 L13 -43 L10 -4 Q9 0 5 0 L-5 0 Q-9 0 -10 -4Z",c)+
        aHeart(0,-24,1.2,A_WHITE);
    }
    return null;
  }
  function gardenTitle(t,c){
    if(/植木鉢|プランター|苗ポット/.test(t)) return natureTitle(t,c);
    if(t==="花瓶") return aD("M-12 0 Q-16 -20 -6 -30 L6 -30 Q16 -20 12 0 Q0 3 -12 0Z",c)+aE(0,-30,7,3,"#cfe8ef")+aL("M-9 -16 Q0 -11 9 -16",A_WHITE,3);
    if(/水差し|ジョウロ|霧吹き/.test(t)){
      if(/霧吹き/.test(t)) return aL("M0 -42 L0 -52 L14 -52",A_GREY,4.4)+aR(-7,-46,14,9,3.4,A_TEAL)+
        aD("M-12 -37 L12 -37 L14 -4 Q14 0 9 0 L-9 0 Q-14 0 -14 -4Z",A_SKY)+
        aL("M18 -54 l7 -4 M19 -48 l8 0 M18 -42 l7 4",A_SKY,2.8);
      return natureTitle(t,c);
    }
    if(/園芸スコップ/.test(t)) return aL("M4 -40 L-4 -18",A_LEAF,5)+aR(-3,-47,13,9,4,A_LEAF)+aD("M-13 -20 L2 -25 L7 -7 Q-2 2 -9 -3Z",A_GREY);
    if(/園芸手袋/.test(t)) return mittenPair(A_LEAF);
    if(/肥料袋|種袋/.test(t)) return aD("M-17 -42 L17 -42 L20 -4 Q0 2 -20 -4Z",/肥料/.test(t)?A_TEAL:A_SAND)+
      aR(-17,-48,34,9,4,A_WHITE)+sprig(0,-28)+aC(0,-14,4.6,A_YELLOW);
    if(/支柱/.test(t)) return aL("M-16 0 L-10 -52 M16 0 L10 -52 M-13 -36 L13 -36 M-11 -20 L11 -20",A_DGREEN,4)+
      aL("M0 0 Q-8 -24 2 -40 Q8 -50 2 -56",A_LEAF,3.6)+leafAt(-8,-34,9,4.6,-32)+leafAt(10,-44,9,4.6,28,A_MINT)+
      aC(-4,-24,4,A_RED)+aC(8,-30,3.6,A_RED);
    if(/ネット棚/.test(t)) return shelfShape("ネット棚",c);
    if(/ミニ温室/.test(t)) return aD("M-24 -4 L-24 -30 A24 24 0 0 1 24 -30 L24 -4Z","#dcefe8")+
      aL("M0 -54 L0 -4 M-24 -30 L24 -30",A_WHITE,3.4)+aPot(24,13)+sprig(0,-14)+aR(-26,-6,52,6,3,A_WOOD);
    if(/鳥かご/.test(t)) return aL("M0 -58 L0 -50",A_GREY,3)+aD("M-20 -8 L-20 -34 A20 20 0 0 1 20 -34 L20 -8Z","#e6f3f7")+
      aL("M-12 -48 L-12 -8 M0 -54 L0 -8 M12 -48 L12 -8 M-20 -28 L20 -28",A_GREY,2.6)+
      bird({body:A_SKY,beak:"point",wing:A_BLUE,belly:A_WHITE,cheek:1})+aR(-22,-9,44,7,3.4,A_WOOD);
    if(/金魚鉢/.test(t)) return aC(0,-20,20,"#cfe8ef")+aE(0,-39,11,3.4,A_WHITE)+aL("M-10 -6 q-3 -12 1 -22 M10 -6 q3 -10 -1 -18",A_LEAF,4)+aE(0,-6,12,3.4,A_SAND);
    if(t==="水槽") return tank(fishShape(-5,-25,1,A_ORANGE,A_GOLD)+fishShape(11,-35,.6,A_SKY,A_BLUE)+
      aL("M-17 -5 q-3 -12 1 -22",A_LEAF,4)+aE(8,-7,10,3.6,A_SAND));
    if(/犬小屋/.test(t)) return aR(-20,-30,40,28,4,A_WOOD)+aP("-25,-30 25,-30 0,-50",A_POT)+
      aD("M-9 -3 L-9 -20 A9 9 0 0 1 9 -20 L9 -3Z",A_BROWN)+aC(0,-36,4.6,A_WHITE)+
      animalTitle("犬の置物",c).replace(/translate/g,"");
    if(/キャットタワー/.test(t)) return aR(-20,-8,40,8,4,A_SAND)+aL("M-8 -8 L-8 -34 M12 -8 L12 -24",A_WOOD2,7)+
      aE(-8,-38,16,6.4,A_ROSE)+aE(12,-28,13,5.6,A_SKY)+animalTitle("猫の置物",c).replace(/translate/g,"");
    if(/ペットベッド/.test(t)) return aE(0,-12,25,13,c)+aE(0,-16,18,9,A_WHITE)+
      animalTitle("猫の置物",A_PEACH).replace(/translate/g,"");
    return null;
  }
  function houseTitle(t,c){
    if(/ドア型の写真立て|窓枠型の写真立て/.test(t)) return photoFrameShape(t,c);
    if(/ドアノブ/.test(t)) return aR(-10,-50,20,48,8,A_WOOD)+aC(0,-28,8,A_GOLD)+aL("M0 -28 L17 -24",A_GOLD,6)+aC(18,-24,4.4,A_GOLD);
    if(/出窓型の棚/.test(t)) return shelfShape(t,c);
    if(/室内物干し|物干し竿|洗濯ばさみかご/.test(t)){
      if(/洗濯ばさみ/.test(t)) return aD("M-21 -28 L21 -28 L16 -3 L-16 -3Z",A_SKY)+
        aL("M-19 -18 L19 -18 M-9 -28 L-7 -3 M9 -28 L7 -3",A_WHITE,2.8)+
        aR(-16,-44,8,18,3.4,A_ROSE)+aR(-4,-47,8,20,3.4,A_YELLOW)+aR(8,-44,8,18,3.4,A_TEAL);
      return shelfShape(t,c);
    }
    if(/宅配ボックス/.test(t)) return aR(-21,-48,42,46,6,c)+aR(-15,-41,30,12,4,A_WHITE)+
      aL("M-10 -35 L10 -35",A_GREY,3)+aC(0,-18,6,A_GOLD)+aR(-12,-12,24,7,3,A_WHITE);
    if(/門柱灯|インターホン|玄関灯/.test(t)){
      if(/インターホン/.test(t)) return aR(-15,-50,30,46,7,A_WHITE)+aC(0,-39,7,"#cfe8ef")+
        aC(0,-24,5.4,A_TEAL)+aL("M-8 -14 L8 -14",A_GREY,3.4)+aL("M20 -42 q7 7 0 14",A_GOLD,3);
      return lampShape(t,c);
    }
    if(/門型の置物|フェンス型|塀型|生け垣型/.test(t)){
      if(/生け垣/.test(t)) return aC(-16,-18,13,A_DGREEN)+aC(0,-24,15,A_LEAF)+aC(16,-18,13,A_DGREEN)+
        aC(-8,-28,3.4,A_ROSE)+aC(9,-32,3.4,A_YELLOW)+aR(-24,-8,48,7,3,A_WOOD);
      if(/塀/.test(t)) return aR(-25,-38,50,34,4,A_SAND)+aL("M-25 -27 L25 -27 M-25 -16 L25 -16 M-12 -38 L-12 -27 M6 -38 L6 -27 M-4 -27 L-4 -16 M14 -27 L14 -16",A_WOOD2,2.6)+
        aR(-27,-44,54,8,4,A_GREY);
      if(/フェンス/.test(t)) return aL("M-22 -4 L-22 -40 M-8 -4 L-8 -44 M7 -4 L7 -44 M21 -4 L21 -40",A_WHITE,7)+
        aP("-26,-40 -22,-48 -18,-40 -12,-44 -8,-52 -4,-44 3,-44 7,-52 11,-44 17,-40 21,-48 25,-40 25,-34 -26,-34",A_WHITE)+
        aL("M-26 -26 L26 -26 M-26 -13 L26 -13",A_WHITE,5);
      return aL("M-18 0 L-18 -44 M18 0 L18 -44",A_WOOD2,7)+aP("-26,-44 26,-44 18,-56 -18,-56",A_POT)+
        aL("M-18 -30 L18 -30",A_WOOD,5)+aC(0,-50,4,A_GOLD);
    }
    if(/玄関ベンチ/.test(t)) return benchShape(c)+shoePair(A_SKY,A_WHITE).replace(/translate/g,"");
    if(/コートフック|鍵掛けボード/.test(t)) return aR(-24,-44,48,26,6,A_WOOD)+
      aL("M-15 -30 q0 8 7 6 M0 -30 q0 8 7 6 M15 -30 q0 8 7 6",A_GOLD,3.6)+
      (/鍵/.test(t)? keysShape(t) : hatShape("帽子",A_SAND));
    if(/予定表ボード|メモボード|ホワイトボード|コルクボード|マグネットボード|黒板/.test(t)){
      var bg=/黒板/.test(t)?A_DEEP:/コルク/.test(t)?A_SAND:A_WHITE;
      var s=aR(-25,-50,50,44,5,A_WOOD)+aR(-21,-46,42,36,4,bg);
      if(/予定表/.test(t)) s+=aL("M-21 -34 L21 -34 M-7 -46 L-7 -10 M7 -46 L7 -10 M-21 -22 L21 -22",A_GREY,2.4)+
        aC(-14,-40,3,A_ROSE)+aC(14,-28,3,A_SKY)+aStar(0,-16,4.6,A_YELLOW);
      else if(/コルク|マグネット/.test(t)) s+=aR(-16,-42,14,14,2,A_YELLOW)+aR(3,-40,14,14,2,A_PINK)+aR(-7,-24,14,14,2,A_MINT)+
        aC(-9,-42,2.8,A_RED)+aC(10,-40,2.8,A_BLUE);
      else if(/メモボード/.test(t)) s+=aR(-15,-42,14,14,2,A_YELLOW)+aR(3,-40,14,14,2,A_PINK)+aHeart(0,-16,1,A_ROSE);
      else s+=aL("M-14 -38 L12 -38 M-14 -29 L8 -29 M-14 -20 L13 -20",/黒板/.test(t)?A_WHITE:A_GREY,3)+
        aHeart(13,-14,.9,A_ROSE);
      return s+aL("M-14 -6 L-18 2 M14 -6 L18 2",A_WOOD2,4);
    }
    if(/壁掛けカレンダー|卓上カレンダー/.test(t)){
      var s2=aR(-19,-50,38,46,5,A_WHITE)+aR(-19,-50,38,12,5,A_ROSE)+
        aC(-11,-52,3.4,A_GREY)+aC(11,-52,3.4,A_GREY)+aC(0,-44,3.4,A_WHITE);
      var i; for(i=0;i<12;i++) s2+=aC(-12+(i%4)*8,-30+Math.floor(i/4)*9,2.6,i===5?A_RED:A_GREY);
      if(/卓上/.test(t)) s2+=aP("-19,-4 19,-4 25,2 -25,2",A_WOOD);
      return s2;
    }
    if(/キッチンタイマー/.test(t)) return aC(0,-24,20,c)+aC(0,-24,14.6,A_WHITE)+
      aL("M0 -24 L0 -35 M0 -24 L8 -19",A_RED,3.6)+aR(-7,-50,14,8,3.4,A_GREY);
    if(/温度湿度計|気圧計付き時計/.test(t)) return scienceTitle(t,c);
    if(/振り子時計/.test(t)) return aR(-17,-56,34,54,9,A_WOOD)+aC(0,-42,12,A_WHITE)+
      aL("M0 -42 L0 -50 M0 -42 L6 -38",A_BROWN,2.8)+aL("M0 -30 L7 -14",A_GOLD,3)+aC(8,-11,6,A_GOLD);
    if(/チョークケース/.test(t)) return aR(-20,-28,40,24,7,c)+aL("M-20 -20 L20 -20",A_WHITE,3)+
      aR(-14,-44,8,20,3.6,A_WHITE)+aR(-3,-47,8,23,3.6,A_ROSE)+aR(8,-44,8,20,3.6,A_SKY);
    if(/ペン立て/.test(t)) return aD("M-15 -30 L15 -30 L12 0 L-12 0Z",c)+
      aL("M-8 -30 L-15 -52 M1 -30 L1 -56 M9 -30 L16 -50",A_GREY,4)+
      aP("-19,-52 -11,-52 -15,-60",A_ROSE)+aP("-3,-56 5,-56 1,-64",A_BLUE)+aP("12,-50 20,-50 16,-58",A_YELLOW)+
      aHeart(0,-15,1,A_WHITE);
    if(/書類トレー|ファイルボックス/.test(t)) return shelfShape(t,c);
    return null;
  }
  function otherTitle(t,c){
    if(t==="バケツ") return aL("M-16 -36 Q0 -54 16 -36",A_GREY,3.6)+aD("M-18 -36 L18 -36 L14 -2 Q0 2 -14 -2Z",A_SKY)+aE(0,-36,18,4.6,"#cfe8ef");
    if(/タイヤ型の浮き輪/.test(t)) return aC(0,-22,21,A_GREY)+aC(0,-22,11,A_WHITE)+aL("M-15 -37 L-8 -30 M15 -37 L8 -30 M-15 -7 L-8 -14 M15 -7 L8 -14",A_WHITE,5);
    if(t==="ベッド") return aR(-27,-30,12,30,4,A_WOOD)+aR(-27,-18,54,13,5,A_WHITE)+
      aR(-23,-27,17,11,5,A_WHITE)+aD("M-4 -18 L27 -18 L27 -5 L-4 -5Z",A_MINT)+aL("M-22 -5 L-22 2 M22 -5 L22 2",A_WOOD2,4.6);
    if(t==="ソファ") return aR(-26,-24,52,20,9,c)+aR(-26,-44,52,24,10,c)+
      aR(-29,-36,11,28,6,c)+aR(18,-36,11,28,6,c)+aL("M0 -42 L0 -24 M-17 -24 L17 -24",A_WHITE,3.4)+
      aR(-13,-36,15,13,5,A_YELLOW)+aL("M-20 -4 L-20 2 M20 -4 L20 2",A_WOOD2,4.6);
    if(/風呂椅子/.test(t)) return chairShape(c,"bath");
    if(/椅子|座椅子|スツール|オットマン|リクライニングチェア/.test(t)){
      if(/オットマン/.test(t)) return aR(-22,-24,44,20,9,c)+aL("M-16 -4 L-16 2 M16 -4 L16 2",A_WOOD2,4.6)+aC(0,-14,4,A_WHITE);
      if(/リクライニング/.test(t)) return aD("M-24 -6 L-10 -44 Q2 -50 8 -40 L16 -18 L26 -14 L24 -4Z",c)+
        aR(-24,-14,34,11,5,A_WHITE)+aL("M-16 -4 L-18 2 M18 -4 L20 2",A_WOOD2,4.6);
      return chairShape(c,/座椅子/.test(t)?"floor":/スツール/.test(t)?"stool":"plain");
    }
    if(t==="机") return tableShape(c,"desk");
    var sh=shelfShape(t,c); if(sh) return sh;
    if(/腕時計/.test(t)) return clothingTitle(t,c);
    if(/振り子時計|気圧計付き時計/.test(t)) return houseTitle(t,c);
    if(/時計/.test(t)){
      if(/壁掛け/.test(t)) return aC(0,-30,21,A_WHITE)+'<circle cx="0" cy="-30" r="21" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -30 L0 -42 M0 -30 L9 -25",A_BROWN,3.4)+aC(0,-30,3,A_BROWN);
      if(/目覚まし/.test(t)) return aC(-14,-48,7,A_GOLD)+aC(14,-48,7,A_GOLD)+aL("M-11 -42 L-6 -36 M11 -42 L6 -36",A_GREY,3.4)+
        aC(0,-26,20,A_WHITE)+'<circle cx="0" cy="-26" r="20" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -26 L0 -37 M0 -26 L8 -21",A_BROWN,3.4)+aL("M-13 -10 L-17 0 M13 -10 L17 0",A_GREY,4);
      return aC(0,-28,20,A_WHITE)+'<circle cx="0" cy="-28" r="20" fill="none" stroke="'+c+'" stroke-width="5.4"/>'+
        aL("M0 -28 L0 -40 M0 -28 L9 -23",A_BROWN,3.4)+aL("M-12 -12 L-15 0 M12 -12 L15 0",A_GREY,4);
    }
    if(/ランプ|スタンドライト|ペンダントライト/.test(t)) return lampShape(t,c);
    if(/カーテン/.test(t)) return aL("M-27 -54 L27 -54",A_WOOD2,4.4)+aC(-28,-54,4,A_GOLD)+aC(28,-54,4,A_GOLD)+
      aD("M-24 -52 L-6 -52 L-10 -4 Q-18 1 -23 -4Z",c)+aD("M24 -52 L6 -52 L10 -4 Q18 1 23 -4Z",c)+
      aL("M-17 -50 L-16 -8 M17 -50 L16 -8",A_WHITE,3)+aL("M-10 -30 L-24 -26 M10 -30 L24 -26",A_ROSE,4);
    if(/ブラインド/.test(t)){ var s=aR(-24,-54,48,8,3.6,A_GREY),i;
      for(i=0;i<6;i++) s+=aR(-23,-44+i*7.4,46,5.4,2.6,i%2?A_WHITE:A_CREAM);
      return s+aL("M19 -46 L19 -2",A_GREY,2.4)+aC(19,-1,3,A_GREY); }
    if(/ラグ/.test(t)) return rugShape(t,c);
    if(/ローテーブル|サイドテーブル|ダイニングテーブル|座卓/.test(t)){
      if(/座卓/.test(t)) return aP("-28,-20 28,-20 21,-9 -21,-9",A_WOOD)+aL("M-16 -9 L-18 0 M16 -9 L18 0",A_WOOD2,6)+aE(0,-24,9,3.6,A_WHITE)+aC(0,-25,3,A_TEAL);
      return tableShape(c,/サイド/.test(t)?"side":/ダイニング/.test(t)?"dining":"low");
    }
    var ap=applianceShape(t,c); if(ap) return ap;
    var ba=bathroomTitle(t,c); if(ba) return ba;
    var cl=clothingTitle(t,c); if(cl) return cl;
    var ga=gardenTitle(t,c); if(ga) return ga;
    var ho=houseTitle(t,c); if(ho) return ho;
    return null;
  }
