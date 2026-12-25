"use strict";
/* 名前つきの小物（動物・植物・食べもの・動き） */
  /* ---- animals ---- */
  function quad(o){
    /* o: body, belly, ear(pointy|round|long|floppy|horn|antler|none), tail(up|long|curl|fluffy|thin|none),
       pattern(stripes|spots|patches|wool|none), snout, mane, trunk, neck */
    var s="";
    if(o.tail==="long") s+=aL("M-16 -24 Q-30 -20 -27 -4",o.body,5);
    if(o.tail==="up") s+=aL("M-16 -26 Q-26 -38 -20 -46",o.body,5.4);
    if(o.tail==="curl") s+=aL("M-17 -26 q-8 -2 -6 -9 q2 -6 8 -4",o.body,3.4);
    if(o.tail==="fluffy") s+=aE(-22,-30,8,13,o.accent||o.body,24);
    if(o.tail==="thin") s+=aL("M-17 -24 Q-27 -14 -24 -2",o.body,3);
    s+=aR(-14,-11,6,11,3,o.body)+aR(-4,-11,6,11,3,o.body)+aR(7,-11,6,11,3,o.body)+aR(15,-11,6,11,3,o.body);
    s+=aE(0,-20,19,12,o.body);
    if(o.belly) s+=aE(2,-15,12,7,o.belly);
    if(o.pattern==="stripes") s+=aL("M-10 -30 L-8 -14 M-1 -32 L1 -13 M8 -31 L9 -15",o.accent,3.4);
    if(o.pattern==="spots") s+=aC(-9,-25,4,o.accent)+aC(3,-29,3.2,o.accent)+aC(9,-18,3.6,o.accent)+aC(-3,-16,2.8,o.accent);
    if(o.pattern==="wool"){ var i; for(i=0;i<7;i++) s+=aC(-15+i*5.4,-30+(i%2)*5,6.4,A_WHITE); }
    if(o.neck) s+=aD("M10 -26 L20 -50 L29 -46 L19 -20Z",o.body);
    var hx=o.neck?26:17, hy=o.neck?-50:-31;
    if(o.mane) s+=aC(hx-3,hy+2,14,o.mane);
    if(o.ear==="pointy") s+=aP((hx-8)+","+(hy-6)+" "+(hx-6)+","+(hy-17)+" "+(hx-1)+","+(hy-8),o.body)+
                             aP((hx+2)+","+(hy-8)+" "+(hx+7)+","+(hy-17)+" "+(hx+9)+","+(hy-6),o.body);
    if(o.ear==="round") s+=aC(hx-7,hy-7,5,o.body)+aC(hx+7,hy-7,5,o.body)+aC(hx-7,hy-7,2.4,o.accent||A_PEACH)+aC(hx+7,hy-7,2.4,o.accent||A_PEACH);
    if(o.ear==="long") s+=aE(hx-5,hy-16,4,12,o.body,-12)+aE(hx+5,hy-16,4,12,o.body,12)+aE(hx-5,hy-16,1.9,8,A_ROSE,-12)+aE(hx+5,hy-16,1.9,8,A_ROSE,12);
    if(o.ear==="floppy") s+=aE(hx-8,hy-2,4.6,9,o.accent||o.body,14)+aE(hx+8,hy-2,4.6,9,o.accent||o.body,-14);
    if(o.ear==="horn") s+=aL("M"+(hx-6)+" "+(hy-7)+" q-6 -8 -1 -13 M"+(hx+6)+" "+(hy-7)+" q6 -8 1 -13",A_SAND,3.6);
    if(o.ear==="antler") s+=aL("M"+(hx-5)+" "+(hy-8)+" L"+(hx-11)+" "+(hy-20)+" M"+(hx-8)+" "+(hy-14)+" L"+(hx-15)+" "+(hy-16)+
                                " M"+(hx+5)+" "+(hy-8)+" L"+(hx+11)+" "+(hy-20)+" M"+(hx+8)+" "+(hy-14)+" L"+(hx+15)+" "+(hy-16),A_WOOD2,3);
    if(o.ear==="big") s+=aC(hx-10,hy-4,7,o.body)+aC(hx+10,hy-4,7,o.body)+aC(hx-10,hy-4,3.6,A_GREY)+aC(hx+10,hy-4,3.6,A_GREY);
    s+=aC(hx,hy,9.6,o.face||o.body);
    if(o.pattern==="patches") s+=aE(hx-4,hy-2,3.4,4.6,A_GREY,20)+aE(hx+4,hy-2,3.4,4.6,A_GREY,-20);
    if(o.snout) s+=aE(hx+6,hy+3,6,4.4,o.snout)+aC(hx+10,hy+2,1.8,"#7d8f99");
    if(o.trunk) s+=aL("M"+(hx+8)+" "+(hy+2)+" Q"+(hx+16)+" "+(hy+10)+" "+(hx+12)+" "+(hy+20),o.body,6);
    s+=eye(hx+2,hy-2);
    if(o.cheek) s+=aC(hx-4,hy+4,3,A_ROSE);
    return s;
  }
  function bird(o){
    var s="";
    if(o.fan){ var i; for(i=0;i<7;i++){ var a=-Math.PI/2+(i-3)*.34;
      s+=aE(f1(Math.cos(a)*24),f1(-26+Math.sin(a)*24),6,11,i%2?A_TEAL:A_BLUE,Math.round(a*180/Math.PI)+90)+
         aC(f1(Math.cos(a)*30),f1(-26+Math.sin(a)*30),3.2,A_GOLD); } }
    if(o.tailFeathers) s+=aP("-12,-24 -30,-38 -24,-18 -32,-24 -20,-12",o.accent||o.body);
    s+=aL("M-4 -10 L-4 0 M5 -10 L5 0",A_ORANGE,2.8);
    s+=aE(0,-20,16,12,o.body,-14);
    if(o.belly) s+=aE(4,-16,9.6,8,o.belly,-14);
    s+=aE(-3,-22,10,6.4,o.wing||o.body,-24);
    if(o.neckCurve) s+=aL("M10 -26 Q22 -34 17 -46",o.body,7);
    var hx=o.neckCurve?17:13, hy=o.neckCurve?-47:-33;
    if(o.crest) s+=aC(hx-3,hy-9,3.6,o.crest)+aC(hx+1,hy-11,3.8,o.crest)+aC(hx+5,hy-9,3.4,o.crest);
    if(o.earTufts) s+=aP((hx-9)+","+(hy-4)+" "+(hx-7)+","+(hy-14)+" "+(hx-2)+","+(hy-7),o.body)+
                       aP((hx+9)+","+(hy-4)+" "+(hx+7)+","+(hy-14)+" "+(hx+2)+","+(hy-7),o.body);
    s+=aC(hx,hy,8.6,o.face||o.body);
    if(o.facePatch) s+=aE(hx,hy+1,6.4,6,A_WHITE);
    if(o.beak==="flat") s+=aE(hx+10,hy+2,6.4,3.2,A_ORANGE);
    else if(o.beak==="long") s+=aP((hx+6)+","+(hy-1)+" "+(hx+24)+","+(hy+5)+" "+(hx+6)+","+(hy+4),A_ORANGE);
    else if(o.beak==="hook") s+=aD("M"+(hx+6)+" "+(hy-3)+" Q"+(hx+15)+" "+(hy-1)+" "+(hx+11)+" "+(hy+6)+" Q"+(hx+7)+" "+(hy+3)+" "+(hx+6)+" "+(hy+2)+"Z",A_GOLD);
    else s+=aP((hx+7)+","+(hy-2)+" "+(hx+15)+","+(hy+1)+" "+(hx+7)+","+(hy+4),A_ORANGE);
    s+=eye(hx+2,hy-2);
    if(o.cheek) s+=aC(hx-3,hy+3,2.8,A_ROSE);
    return s;
  }
  function fishShape(x,y,sc,f,accent){
    return '<g transform="translate('+x+' '+y+') scale('+sc+')">'+
      aP("8,0 20,-8 20,8",accent||f)+aE(0,0,14,8,f)+aE(-2,-6,6,3.4,accent||f,-24)+eye(-8,-2)+'</g>';
  }
  function tank(inner){
    return aR(-24,-44,48,42,5,"#cfe8ef")+aR(-24,-44,48,10,5,"#e6f3f7")+inner+aR(-26,-3,52,4,2,A_WOOD);
  }
  function insect(t,f,accent){
    var s="";
    if(t==="butterfly") s=aE(-14,-34,13,9,f,-32)+aE(14,-34,13,9,f,32)+aE(-11,-16,10,7.4,accent,28)+aE(11,-16,10,7.4,accent,-28)+
      aE(0,-25,3.6,12,A_BROWN)+aC(0,-38,4.4,A_BROWN)+aL("M-2 -41 Q-8 -50 -13 -51 M2 -41 Q8 -50 13 -51",A_BROWN,2);
    else if(t==="ladybug") s=aL("M-14 -8 L-20 -2 M14 -8 L20 -2 M-15 -16 L-22 -14 M15 -16 L22 -14",A_GREY,2.6)+
      aD("M-18 -6 A18 17 0 0 1 18 -6Z",A_RED)+aL("M0 -23 L0 -6","#a97c7c",3)+
      aC(-8,-16,3.2,A_GREY)+aC(8,-16,3.2,A_GREY)+aC(-5,-9,2.6,A_GREY)+aC(6,-10,2.6,A_GREY)+aC(0,-24,5,A_GREY)+eye(-2,-25)+eye(2,-25);
    else if(t==="bee") s=aE(-9,-38,11,6,A_WHITE,-26)+aE(10,-39,10,5.6,A_WHITE,24)+aE(0,-19,17,13,A_GOLD)+
      aE(-4,-19,4.6,12,A_BROWN)+aE(5,-19,3.6,11,A_BROWN)+eye(12,-23)+aC(13,-16,2.8,A_ROSE);
    else if(t==="ant") s=aL("M-8 -10 L-14 0 M0 -10 L-2 0 M8 -10 L13 0",A_BROWN,2.6)+
      aE(-14,-16,9,7,f)+aC(0,-15,6.4,f)+aC(11,-19,6,f)+aL("M13 -24 Q17 -32 22 -33 M9 -24 Q8 -33 3 -36",A_BROWN,2)+eye(13,-20);
    else if(t==="spider") s=aL("M-10 -22 L-24 -32 M-12 -16 L-27 -18 M-11 -10 L-24 -4 M10 -22 L24 -32 M12 -16 L27 -18 M11 -10 L24 -4",A_GREY,3)+
      aE(0,-18,13,11,f)+aC(0,-30,7,f)+eye(-3,-31)+eye(3,-31)+smile(0,-27);
    else if(t==="cicada") s=aE(-13,-26,8,17,"#dcefe8",28)+aE(13,-26,8,17,"#dcefe8",-28)+aE(0,-20,9,16,f)+
      aC(0,-37,7,f)+eye(-4,-38)+eye(4,-38);
    else if(t==="dragonfly") s=aE(-17,-36,16,5,"#dcefe8",-18)+aE(17,-36,16,5,"#dcefe8",18)+
      aE(-15,-27,13,4.4,"#cfe8ef",16)+aE(15,-27,13,4.4,"#cfe8ef",-16)+
      aL("M0 -34 L0 -4",f,5.4)+aC(0,-38,5.4,f)+eye(-2,-39)+eye(2,-39);
    else if(t==="firefly") s=aC(0,-18,19,"#f6ecc0")+aE(-10,-34,9,5,A_WHITE,-26)+aE(10,-34,9,5,A_WHITE,24)+
      aE(0,-20,11,13,f)+aE(0,-12,7.6,7,A_YELLOW)+aC(0,-34,5.4,A_BROWN)+eye(-2,-35)+eye(2,-35);
    else if(t==="beetle"||t==="stag") s=aL("M-12 -8 L-19 -1 M12 -8 L19 -1 M-14 -18 L-22 -16 M14 -18 L22 -16",A_BROWN,2.8)+
      aE(0,-19,14,16,f)+aL("M0 -34 L0 -5",accent,3)+aC(0,-36,6.4,f)+
      (t==="beetle"? aL("M0 -41 Q1 -54 10 -56",A_BROWN,4.4)+aL("M7 -53 L13 -50",A_BROWN,3)
                   : aL("M-4 -40 Q-14 -50 -11 -58 M4 -40 Q14 -50 11 -58",A_BROWN,4)+aL("M-12 -52 L-18 -50 M12 -52 L18 -50",A_BROWN,3))+
      eye(-3,-37)+eye(3,-37);
    else if(t==="grasshopper") s=aL("M-6 -14 L-20 -30 L-16 -2 M4 -12 L2 0 M12 -12 L16 0",A_DGREEN,3.4)+
      aE(-2,-20,18,8,f,-10)+aE(-4,-25,13,5,accent,-16)+aC(16,-26,6.4,f)+
      aL("M18 -31 Q24 -42 29 -44",A_DGREEN,2)+eye(18,-27);
    else if(t==="mantis") s=aL("M-4 -16 L-16 0 M6 -16 L4 0 M12 -24 L24 -34 L19 -20 M10 -28 L22 -42 L26 -28",A_DGREEN,3.6)+
      aE(-6,-24,16,7,f,-24)+aP("8,-44 20,-44 14,-30",f)+eye(11,-39)+eye(17,-39);
    return s;
  }
  function animalTitle(t,c){
    var q={
      "猫":{body:A_PEACH,ear:"pointy",tail:"up",belly:A_WHITE,cheek:1},
      "犬":{body:A_SAND,ear:"floppy",tail:"up",accent:A_WOOD2,snout:A_WHITE},
      "うさぎ":{body:A_WHITE,ear:"long",tail:"none",belly:A_WHITE,cheek:1},
      "くま":{body:A_WOOD2,ear:"round",tail:"none",belly:A_SAND,snout:A_SAND,accent:A_SAND},
      "きつね":{body:A_ORANGE,ear:"pointy",tail:"fluffy",accent:A_WHITE,belly:A_WHITE},
      "たぬき":{body:A_GREY,ear:"round",tail:"fluffy",accent:A_BROWN,belly:A_CREAM,face:A_CREAM},
      "しか":{body:A_PEACH,ear:"antler",tail:"thin",belly:A_WHITE,pattern:"spots",accent:A_WHITE},
      "りす":{body:A_ORANGE,ear:"pointy",tail:"fluffy",accent:A_PEACH,belly:A_CREAM},
      "ハリネズミ":{body:A_BROWN,ear:"round",tail:"none",face:A_SAND,accent:A_SAND},
      "パンダ":{body:A_WHITE,ear:"round",tail:"none",accent:A_GREY,pattern:"patches"},
      "コアラ":{body:A_GREY,ear:"big",tail:"none",belly:A_WHITE,accent:A_WHITE},
      "ぞう":{body:A_BLUE,ear:"big",tail:"thin",trunk:1,accent:A_SKY},
      "きりん":{body:A_YELLOW,ear:"round",tail:"thin",neck:1,pattern:"spots",accent:A_ORANGE},
      "しまうま":{body:A_WHITE,ear:"pointy",tail:"thin",pattern:"stripes",accent:A_GREY},
      "ライオン":{body:A_PEACH,ear:"round",tail:"thin",mane:A_ORANGE},
      "トラ":{body:A_ORANGE,ear:"round",tail:"long",pattern:"stripes",accent:A_BROWN,belly:A_WHITE},
      "さる":{body:A_WOOD2,ear:"round",tail:"long",face:A_PEACH,belly:A_PEACH,accent:A_PEACH},
      "ひつじ":{body:A_WHITE,ear:"floppy",tail:"none",pattern:"wool",face:A_GREY,accent:A_GREY},
      "やぎ":{body:A_WHITE,ear:"horn",tail:"up",belly:A_CREAM},
      "うま":{body:A_WOOD2,ear:"pointy",tail:"fluffy",accent:A_BROWN,snout:A_PEACH},
      "うし":{body:A_WHITE,ear:"horn",tail:"thin",pattern:"spots",accent:A_GREY,snout:A_ROSE},
      "ぶた":{body:A_ROSE,ear:"pointy",tail:"curl",snout:A_PEACH,cheek:1},
      "モグラ":{body:A_GREY,ear:"none",tail:"thin",snout:A_ROSE,belly:A_CREAM},
      "ビーバー":{body:A_WOOD2,ear:"round",tail:"fluffy",accent:A_BROWN,snout:A_SAND},
      "そり犬":{body:A_GREY,ear:"pointy",tail:"fluffy",accent:A_WHITE,belly:A_WHITE},
      "アルマジロ":{body:A_PEACH,ear:"pointy",tail:"long",pattern:"stripes",accent:A_WOOD2}
    };
    var keys=Object.keys(q), i;
    for(i=0;i<keys.length;i++) if(t.indexOf(keys[i])!==-1){
      var s=quad(q[keys[i]]);
      if(keys[i]==="ハリネズミ") s=aD("M-22 -4 L-20 -16 L-13 -12 L-14 -24 L-6 -19 L-5 -30 L2 -22 L7 -32 L10 -21 L16 -25 L15 -13 L20 -14 L17 -4Z",A_BROWN)+
        aE(15,-11,8.6,7.4,A_SAND)+eye(18,-12)+aC(22,-8,2.2,"#7d8f99");
      if(keys[i]==="アルマジロ") s=aE(0,-16,20,15,A_PEACH)+aL("M-12 -28 Q-16 -16 -12 -5 M-2 -31 Q-5 -16 -2 -3 M8 -29 Q6 -16 8 -5",A_WOOD2,3.4)+
        aE(20,-12,7,6,A_SAND)+eye(22,-13)+aL("M-19 -12 Q-29 -8 -27 0",A_PEACH,4);
      return s;
    }
    if(t.indexOf("カンガルー")!==-1) return aL("M-12 -16 Q-28 -10 -26 0",A_PEACH,6)+
      aE(-18,-2,11,4.4,A_PEACH)+aE(8,-2,11,4.4,A_PEACH)+aE(-2,-22,14,17,A_PEACH,-10)+
      aE(3,-18,8,11,A_CREAM,-10)+aC(6,-24,6,A_CREAM)+aE(12,-44,4,11,A_PEACH,-14)+aE(20,-43,4,11,A_PEACH,16)+
      aC(15,-36,8.6,A_PEACH)+aE(22,-32,5.6,4,A_CREAM)+eye(17,-38);
    var b={
      "あひる":{body:A_YELLOW,beak:"flat",wing:A_GOLD,cheek:1},
      "にわとり":{body:A_WHITE,crest:A_RED,beak:"point",wing:A_SAND,tailFeathers:1,accent:A_TEAL},
      "ひよこ":{body:A_YELLOW,beak:"point",wing:A_GOLD,cheek:1},
      "ふくろう":{body:A_WOOD2,earTufts:1,facePatch:1,belly:A_SAND,wing:A_BROWN},
      "すずめ":{body:A_PEACH,beak:"point",wing:A_WOOD2,belly:A_WHITE,cheek:1},
      "つばめ":{body:A_NAVY,beak:"point",wing:A_BLUE,belly:A_WHITE,tailFeathers:1,accent:A_NAVY},
      "かもめ":{body:A_WHITE,beak:"point",wing:A_GREY,belly:A_WHITE},
      "白鳥":{body:A_WHITE,beak:"point",wing:A_CREAM,neckCurve:1},
      "フラミンゴ":{body:A_ROSE,beak:"hook",wing:A_PINK,neckCurve:1},
      "くじゃく":{body:A_TEAL,beak:"point",wing:A_BLUE,fan:1,crest:A_TEAL},
      "オウム":{body:A_RED,beak:"hook",wing:A_TEAL,tailFeathers:1,accent:A_BLUE,cheek:1},
      "インコ":{body:A_MINT,beak:"hook",wing:A_TEAL,cheek:1},
      "カラス":{body:A_GREY,beak:"point",wing:A_BLUE,tailFeathers:1,accent:A_GREY},
      "はと":{body:A_GREY,beak:"point",wing:A_BLUE,belly:A_WHITE},
      "わし":{body:A_BROWN,beak:"hook",wing:A_WOOD2,face:A_WHITE,tailFeathers:1,accent:A_WHITE},
      "ペリカン":{body:A_WHITE,beak:"long",wing:A_GREY}
    };
    keys=Object.keys(b);
    for(i=0;i<keys.length;i++) if(t.indexOf(keys[i])!==-1) return bird(b[keys[i]]);
    if(t.indexOf("ペンギン")!==-1) return aE(-8,-2,7,3.6,A_ORANGE)+aE(8,-2,7,3.6,A_ORANGE)+
      aE(0,-24,15,23,A_NAVY)+aE(0,-19,10,16,A_WHITE)+aE(-15,-26,5,12,A_NAVY,18)+aE(15,-26,5,12,A_NAVY,-18)+
      eye(-4,-38)+eye(4,-38)+aP("-3,-34 3,-34 0,-30",A_ORANGE)+aC(-8,-33,2.8,A_ROSE)+aC(8,-33,2.8,A_ROSE);
    if(t.indexOf("かえる")!==-1||t.indexOf("カエル")!==-1) return aE(-16,-3,8.6,4.6,A_DGREEN)+aE(16,-3,8.6,4.6,A_DGREEN)+
      aE(0,-16,18,14.6,t.indexOf("カエル")!==-1?A_MINT:A_LEAF)+aE(0,-10,10.6,8,"#eef3df")+aC(-9,-30,6.4,A_LEAF)+aC(9,-30,6.4,A_LEAF)+
      aC(-9,-30,3,A_WHITE)+aC(9,-30,3,A_WHITE)+eye(-9,-30)+eye(9,-30)+smile(0,-18)+aC(-13,-19,3,A_ROSE)+aC(13,-19,3,A_ROSE);
    if(t.indexOf("亀")!==-1) return aE(-14,-3,7,4,A_GREEN)+aE(9,-3,7,4,A_GREEN)+
      aD("M-21 -4 A21 18 0 0 1 16 -4Z",A_DEEP)+aC(-3,-15,6.4,A_LEAF)+aC(8,-11,4.6,A_LEAF)+
      aC(21,-11,6.4,A_MINT)+eye(23,-12)+smile(22,-8);
    if(t.indexOf("わに")!==-1) return aE(-4,-11,22,9,A_LEAF)+aP("-24,-13 -36,-6 -24,-4",A_DGREEN)+
      aD("M14 -17 L34 -13 L34 -7 L14 -6Z",A_LEAF)+aP("20,-7 23,-7 21.5,-3 26,-7 29,-7 27.5,-3",A_WHITE)+
      aC(13,-19,4.6,A_LEAF)+eye(13,-19)+aL("M-14 -18 L-10 -12 M-4 -20 L0 -13 M6 -19 L9 -13",A_DGREEN,3)+
      aR(-14,-6,7,6,3,A_DGREEN)+aR(6,-6,7,6,3,A_DGREEN);
    if(t.indexOf("へび")!==-1) return aE(0,-7,20,8,A_LEAF)+aE(-4,-15,15,7.4,A_MINT)+aE(2,-22,10,6,A_LEAF)+
      aL("M8 -24 Q16 -34 22 -36",A_LEAF,7)+aC(23,-37,6.4,A_LEAF)+eye(25,-38)+aL("M29 -36 L36 -38 M36 -38 L34 -34",A_ROSE,2)+
      aC(-8,-16,3,A_YELLOW)+aC(4,-23,2.6,A_YELLOW);
    if(t.indexOf("とかげ")!==-1||t.indexOf("ヤモリ")!==-1||t.indexOf("カメレオン")!==-1){
      var col=t.indexOf("カメレオン")!==-1?A_TEAL:t.indexOf("ヤモリ")!==-1?"#d8c9b8":A_LEAF;
      return aL("M-16 -14 Q-30 -18 -28 -30 Q-27 -38 -20 -36",col,5)+
        aE(-2,-16,17,9,col,-8)+aC(15,-22,7.6,col)+aC(17,-24,3.4,A_WHITE)+eye(17,-24)+
        aL("M-10 -9 L-16 0 M8 -9 L12 0",col,4)+aC(-8,-20,3.4,A_YELLOW)+aC(2,-15,2.8,A_ROSE);
    }
    if(t.indexOf("かに")!==-1) return aL("M-14 -12 L-24 -4 M-15 -18 L-26 -16 M14 -12 L24 -4 M15 -18 L26 -16",A_RED,3.4)+
      aC(-20,-30,8,A_RED)+aC(20,-30,8,A_RED)+aP("-20,-36 -13,-42 -15,-31",A_PEACH)+aP("20,-36 13,-42 15,-31",A_PEACH)+
      aE(0,-17,16,11,A_RED)+aL("M-5 -26 L-5 -34 M5 -26 L5 -34",A_RED,3)+aC(-5,-36,3.6,A_WHITE)+aC(5,-36,3.6,A_WHITE)+eye(-5,-36)+eye(5,-36)+smile(0,-17);
    if(t.indexOf("えび")!==-1) return aD("M-18 -6 Q-24 -30 2 -40 Q24 -46 26 -30 Q27 -16 12 -12 Q24 -6 16 0 Q-4 4 -18 -6Z",A_PEACH)+
      aL("M-8 -34 Q-4 -22 -10 -12 M4 -38 Q8 -26 2 -15 M15 -36 Q18 -26 13 -17",A_RED,3)+
      aP("-18,-8 -30,-16 -28,-2",A_RED)+eye(20,-32)+aL("M22 -38 Q30 -48 36 -49 M18 -40 Q22 -52 28 -55",A_RED,2.2);
    if(t.indexOf("たこ")!==-1) return aL("M-16 -14 Q-20 -2 -13 0 M-6 -12 Q-8 0 -2 0 M5 -12 Q5 0 11 0 M15 -14 Q20 -3 14 0",A_ROSE,6)+
      aD("M-18 -12 A18 20 0 0 1 18 -12Z",A_ROSE)+eye(-6,-24)+eye(6,-24)+smile(0,-19)+aC(-12,-19,3.2,A_PINK)+aC(12,-19,3.2,A_PINK);
    if(t.indexOf("いか")!==-1) return aL("M-10 -16 Q-13 -2 -7 0 M0 -15 L0 0 M10 -16 Q13 -2 7 0",A_PEACH,5)+
      aP("-8,-18 8,-18 15,-44 0,-52 -15,-44",A_PEACH)+aE(-13,-38,7,10,A_ROSE,-30)+aE(13,-38,7,10,A_ROSE,30)+eye(-5,-24)+eye(5,-24);
    if(t.indexOf("くらげ")!==-1) return aL("M-13 -22 q-4 10 1 20 M-4 -24 q-3 12 1 24 M5 -24 q3 12 -1 24 M13 -22 q4 10 -1 20",A_LILAC,4)+
      aD("M-18 -22 A18 17 0 0 1 18 -22Z",A_LILAC)+aC(-7,-31,3.4,A_WHITE)+eye(-5,-27)+eye(5,-27)+smile(0,-23);
    if(t.indexOf("ひとで")!==-1) return aStar(0,-20,21,A_ORANGE)+aC(0,-20,4,A_PEACH)+
      aC(-9,-27,2,A_PEACH)+aC(9,-27,2,A_PEACH)+aC(-11,-13,2,A_PEACH)+aC(11,-13,2,A_PEACH)+eye(-3,-21)+eye(3,-21);
    if(t.indexOf("貝殻")!==-1) return aD("M0 0 L-22 -26 A24 24 0 0 1 22 -26Z",A_PEACH)+
      aL("M0 -2 L-16 -28 M0 -2 L-7 -34 M0 -2 L0 -36 M0 -2 L7 -34 M0 -2 L16 -28",A_ROSE,2.6)+aC(0,-3,4,A_ROSE);
    if(t.indexOf("サンゴ")!==-1) return aL("M0 0 L0 -30 M0 -18 L-14 -32 M0 -24 L13 -38 M-14 -32 L-20 -44 M-14 -32 L-8 -46 M13 -38 L10 -50 M13 -38 L21 -47",A_ROSE,6.4)+
      aC(-20,-45,4,A_PINK)+aC(10,-51,4,A_PINK)+aC(21,-48,4,A_PINK);
    if(t.indexOf("クジラ")!==-1) return aP("-18,-22 -32,-34 -28,-16 -34,-12 -19,-12",A_BLUE)+
      aE(0,-19,22,13,A_BLUE)+aE(3,-12,16,7,A_WHITE)+eye(14,-21)+smile(17,-16)+
      aL("M6 -33 q-2 -8 -8 -10 M8 -33 q1 -9 7 -11",A_SKY,3);
    if(t.indexOf("イルカ")!==-1) return aP("-16,-18 -30,-28 -27,-12 -33,-8 -17,-9",A_SKY)+
      aD("M-18 -14 Q-6 -34 14 -30 Q30 -26 32 -18 Q24 -12 8 -12 Q-10 -12 -18 -14Z",A_SKY)+
      aP("-2,-29 4,-40 9,-28",A_BLUE)+aE(2,-17,7,4,A_BLUE,30)+eye(20,-21);
    if(t.indexOf("ちょうちょ")!==-1||t.indexOf("蝶")!==-1) return insect("butterfly",c,A_PINK);
    if(t.indexOf("てんとう虫")!==-1) return insect("ladybug",c,A_GREY);
    if(t.indexOf("かたつむり")!==-1||t.indexOf("カタツムリ")!==-1) return aE(2,-5,21,6,A_SAND)+
      aC(-8,-20,14,c)+aC(-8,-20,8,A_WHITE)+aC(-8,-20,3.6,c)+aC(17,-12,6,A_SAND)+
      aL("M15 -17 L11 -28 M20 -17 L23 -28",A_WOOD2,2.6)+aC(11,-29,2.8,c)+aC(23,-29,2.8,c)+eye(19,-13);
    if(t.indexOf("みつばち")!==-1) return insect("bee",c,A_BROWN);
    if(t.indexOf("あり")!==-1||t.indexOf("アリ")!==-1) return (t.indexOf("アリ型")!==-1?basePlinth(A_WOOD):"")+insect("ant",A_BROWN,c);
    if(t.indexOf("クモ")!==-1) return insect("spider",A_GREY,c);
    if(t.indexOf("せみ")!==-1) return insect("cicada",A_DEEP,c);
    if(t.indexOf("とんぼ")!==-1) return insect("dragonfly",A_TEAL,c);
    if(t.indexOf("ほたる")!==-1) return insect("firefly",A_BROWN,c);
    if(t.indexOf("かぶと虫")!==-1) return insect("beetle",A_WOOD2,c);
    if(t.indexOf("くわがた")!==-1) return insect("stag",A_BROWN,c);
    if(t.indexOf("バッタ")!==-1) return insect("grasshopper",A_LEAF,A_MINT);
    if(t.indexOf("かまきり")!==-1) return insect("mantis",A_LEAF,c);
    return null;
  }
  /* ---- plants & nature decor ---- */
  function treeCanopy(t){
    if(/桜/.test(t)) return aC(-13,-42,12,A_ROSE)+aC(12,-46,13,A_PINK)+aC(0,-56,13,"#f2c4ce")+aC(-4,-38,4,A_WHITE)+aC(9,-52,3.4,A_WHITE);
    if(/もみじ/.test(t)) return aC(-13,-42,11,A_ORANGE)+aC(12,-46,12,A_RED)+aC(0,-55,12,A_PEACH);
    if(/いちょう/.test(t)) return aC(-13,-42,11,A_YELLOW)+aC(12,-46,12,A_GOLD)+aC(0,-55,12,"#f6e3a1");
    if(/柳/.test(t)) return aL("M-16 -52 Q-20 -30 -16 -16 M-6 -57 Q-8 -32 -5 -14 M5 -57 Q7 -32 5 -14 M15 -52 Q19 -30 15 -16",A_LEAF,5)+aE(0,-54,17,9,A_MINT);
    if(/椰子/.test(t)) return aL("M0 -46 Q-20 -58 -30 -48 M0 -46 Q-12 -64 -24 -62 M0 -46 Q0 -66 8 -64 M0 -46 Q16 -62 27 -56 M0 -46 Q24 -52 30 -40",A_DGREEN,5)+aC(-4,-44,4.4,A_BROWN)+aC(5,-43,4.4,A_BROWN);
    if(/杉/.test(t)) return aP("-13,-30 13,-30 0,-52",A_DEEP)+aP("-9,-44 9,-44 0,-66",A_DGREEN);
    if(/松/.test(t)) return aE(-14,-40,13,7,A_DGREEN,-16)+aE(13,-46,14,7.6,A_LEAF,14)+aE(0,-56,13,7,A_DGREEN);
    if(/オリーブ/.test(t)) return aC(-12,-43,11,"#b5c99b")+aC(11,-47,12,A_MINT)+aC(0,-56,11,"#c9d8b4")+aC(-8,-40,2.8,A_DEEP)+aC(7,-50,2.8,A_DEEP)+aC(13,-40,2.6,A_DEEP);
    var fruit=/りんご/.test(t)?A_RED:/みかん/.test(t)?A_ORANGE:/柿/.test(t)?"#e09a5f":/梅/.test(t)?A_ROSE:/桃/.test(t)?A_PEACH:/梨/.test(t)?"#e8e0a8":null;
    if(fruit) return aC(-12,-43,12,A_LEAF)+aC(11,-47,12.6,A_MINT)+aC(0,-56,12,A_LEAF)+
      aC(-13,-40,3.6,fruit)+aC(2,-52,3.6,fruit)+aC(13,-42,3.6,fruit)+aC(-3,-44,3.2,fruit);
    return aC(-12,-43,12,A_LEAF)+aC(11,-47,12.6,A_MINT)+aC(0,-56,12,A_DEEP);
  }
  function flowerHead(t,x,y){
    if(/ひまわり/.test(t)) return petals(x,y,13,A_YELLOW,A_BROWN,9);
    if(/朝顔/.test(t)) return aD("M"+(x-10)+" "+(y-8)+" Q"+x+" "+(y+4)+" "+(x+10)+" "+(y-8)+" Q"+x+" "+(y-16)+" "+(x-10)+" "+(y-8)+"Z",A_BLUE)+aC(x,y-6,3.4,A_WHITE);
    if(/コスモス/.test(t)) return petals(x,y,10,A_PINK,A_YELLOW,8);
    if(/チューリップ/.test(t)) return aD("M"+(x-8)+" "+(y-11)+" L"+x+" "+(y-3)+" L"+(x+8)+" "+(y-11)+" L"+(x+8)+" "+(y+5)+" Q"+x+" "+(y+10)+" "+(x-8)+" "+(y+5)+"Z",A_ROSE);
    if(/バラ/.test(t)) return aC(x,y,9,A_RED)+aC(x,y,5.6,A_ROSE)+aC(x,y,2.6,A_RED)+leafAt(x-11,y+6,7,3.4,-30)+leafAt(x+11,y+6,7,3.4,30);
    if(/菊/.test(t)) return petals(x,y,10,A_WHITE,A_YELLOW,10);
    if(/百合/.test(t)) return aE(x-8,y-4,5,11,A_WHITE,-36)+aE(x+8,y-4,5,11,A_WHITE,36)+aE(x,y-7,5.4,12,"#f6e8ee")+aC(x,y,2.8,A_GOLD);
    if(/紫陽花/.test(t)){ var s="",i; for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aC(f1(x+Math.cos(a)*7),f1(y+Math.sin(a)*7),5.4,i%2?A_LILAC:A_BLUE); } return s+aC(x,y,5,A_LILAC); }
    if(/ラベンダー/.test(t)) return aL("M"+x+" "+(y+12)+" L"+x+" "+(y-4),A_DGREEN,2.6)+
      aE(x,y-9,4.6,10,A_PURPLE)+aC(x-4,y-6,2.6,A_LILAC)+aC(x+4,y-12,2.6,A_LILAC);
    if(/菜の花/.test(t)) return petals(x,y,8,A_YELLOW,"#e8c96b",5);
    if(/すずらん/.test(t)) return aL("M"+x+" "+(y+12)+" Q"+(x+8)+" "+(y-6)+" "+(x+13)+" "+(y-8),A_DGREEN,2.6)+
      aD("M"+(x+6)+" "+(y-4)+" a5 6 0 0 1 10 0 l-1.6 4 h-6.8Z",A_WHITE)+
      aD("M"+(x-9)+" "+(y+2)+" a5 6 0 0 1 10 0 l-1.6 4 h-6.8Z",A_WHITE)+leafAt(x-8,y+10,8,3.6,-40);
    if(/たんぽぽ/.test(t)) return petals(x,y,10,A_YELLOW,"#e8c96b",10);
    if(/クローバー/.test(t)) return aC(x-6,y-5,6,A_LEAF)+aC(x+6,y-5,6,A_LEAF)+aC(x,y+3,6,A_DGREEN)+aL("M"+x+" "+(y+6)+" L"+x+" "+(y+14),A_DGREEN,2.6);
    return petals(x,y,10,A_PINK,A_YELLOW,6);
  }
  function vaseFlowers(t,c){
    var s=aL("M0 -18 L-13 -36 M0 -18 L0 -40 M0 -18 L13 -36",A_DGREEN,3);
    if(/ラベンダー/.test(t)) s+=flowerHead(t,-13,-42)+flowerHead(t,0,-47)+flowerHead(t,13,-42);
    else if(/ひまわり|紫陽花/.test(t)) s+=leafAt(-14,-30,9,4,-36)+leafAt(14,-30,9,4,36)+flowerHead(t,0,-44);
    else s+=flowerHead(t,-13,-42)+flowerHead(t,0,-48)+flowerHead(t,13,-42);
    return s+aD("M-11 0 Q-14 -13 -6 -20 L6 -20 Q14 -13 11 0 Q0 3 -11 0Z",c);
  }
  function natureTitle(t,c){
    if(/の置物|のぬいぐるみ|型の置物/.test(t)||t==="貝殻"){ var a=animalTitle(t,c); if(a) return a; }
    if(/盆栽の|鉢植えの竹/.test(t)){
      if(/竹/.test(t)) return aPot(30,16)+aR(-13,-58,5,44,2.4,A_LEAF)+aR(-2,-66,5,52,2.4,A_DGREEN)+aR(9,-54,5,40,2.4,A_LEAF)+
        aL("M-13 -44 L-8 -44 M-2 -52 L3 -52 M9 -40 L14 -40",A_MINT,2.4)+
        leafAt(-18,-58,10,4,-34)+leafAt(18,-62,10,4,30)+leafAt(2,-70,10,4,-8);
      return aPot(36,14,A_BLUE)+aL("M0 -14 Q-4 -28 3 -38",A_BROWN,5.6)+treeCanopy(t);
    }
    if(/ぶどう棚|藤棚/.test(t)){
      var col=/藤/.test(t)?A_LILAC:A_PURPLE, s=aL("M-22 0 L-22 -44 M22 0 L22 -44 M-26 -44 L26 -44",A_WOOD2,4.4)+
        aE(-14,-47,13,7,A_LEAF)+aE(8,-49,15,7.6,A_MINT)+aE(20,-45,10,6,A_LEAF);
      [-16,0,16].forEach(function(x){ s+=aC(x,-36,4,col)+aC(x-4,-30,3.6,col)+aC(x+4,-30,3.6,col)+aC(x,-24,3.4,col); });
      return s;
    }
    if(/の花瓶$/.test(t)) return vaseFlowers(t,A_TEAL)+aC(0,-10,3.4,A_WHITE);
    if(/花瓶の/.test(t)) return vaseFlowers(t,c);
    if(/サボテン/.test(t)) return aPot(26,17)+aL("M-6 -34 Q-17 -34 -16 -45 M6 -27 Q16 -27 15 -38",A_DGREEN,7.6)+
      aR(-7,-50,14,34,7,A_LEAF)+petals(0,-53,6,A_ROSE,A_YELLOW,5);
    if(/多肉植物/.test(t)){ var s2=aPot(30,15),i; for(i=0;i<7;i++){ var an=-Math.PI/2+(i-3)*.5;
      s2+=aE(f1(Math.cos(an)*13),f1(-24+Math.sin(an)*9),6.4,9.6,i%2?A_TEAL:A_MINT,Math.round(an*180/Math.PI)+90); }
      return s2+aC(0,-26,6,A_TEAL); }
    if(/観葉植物/.test(t)) return aPot(28,19)+aL("M0 -19 L0 -40",A_DGREEN,4)+
      leafAt(-15,-42,14,6.4,-40)+leafAt(15,-42,14,6.4,40)+leafAt(-10,-56,13,6,-58,A_MINT)+
      leafAt(10,-56,13,6,58)+leafAt(0,-64,7,15,0,A_DEEP)+leafAt(-17,-28,11,5,-18,A_MINT)+leafAt(17,-28,11,5,18);
    if(t==="盆栽") return aPot(36,14,A_TEAL)+aL("M-2 -14 Q-8 -26 2 -34 Q10 -40 8 -46",A_BROWN,5.6)+
      aE(-13,-38,13,7.6,A_LEAF)+aE(11,-50,14,8,A_MINT)+aE(0,-30,11,6.4,A_DGREEN);
    if(/苔玉/.test(t)) return aR(-17,-4,34,4.6,2.3,A_WOOD)+aC(0,-19,16,A_LEAF)+aC(-7,-26,4,A_MINT)+aC(8,-15,3.6,A_DGREEN)+
      sprig(-4,-32,A_MINT)+sprig(7,-30);
    if(/きのこ/.test(t)) return aR(-6,-19,12,19,4.6,A_CREAM)+aD("M-20 -16 Q0 -42 20 -16 Q0 -9 -20 -16Z",A_RED)+
      aC(-8,-24,3.4,A_WHITE)+aC(6,-28,2.8,A_WHITE)+aC(11,-19,2.2,A_WHITE);
    if(/どんぐり/.test(t)) return leafAt(13,-38,10,4.6,-28)+aD("M-13 -22 Q-13 -2 0 2 Q13 -2 13 -22Z","#e0b184")+
      aD("M-15 -22 Q0 -35 15 -22 Q0 -16 -15 -22Z",A_BROWN)+aL("M0 -29 Q2 -36 7 -38",A_BROWN,3.4);
    if(/松ぼっくり/.test(t)) return aE(0,-42,9,6.4,"#c49a6b")+aE(0,-31,13,7.6,A_BROWN)+aE(0,-19,15,8.4,"#c49a6b")+
      aE(0,-7,11.6,6.6,A_BROWN)+leafAt(17,-3,9,4,-24);
    if(/木の実/.test(t)) return aL("M0 -44 Q-2 -28 0 -14 M0 -34 Q-12 -30 -15 -22 M0 -34 Q12 -30 15 -22",A_BROWN,3)+
      aC(-15,-18,7,A_RED)+aC(15,-18,7,A_ORANGE)+aC(0,-10,7.6,A_ROSE)+leafAt(-8,-44,10,4.4,-30)+leafAt(9,-46,10,4.4,26,A_MINT);
    if(/葉っぱの冠|花かんむり/.test(t)){ var s3="",j; for(j=0;j<9;j++){ var aa=Math.PI*(.08+j*.105);
      s3+=leafAt(f1(Math.cos(aa)*20),f1(-14-Math.sin(aa)*17),8,3.8,Math.round(-aa*180/Math.PI)+90,j%2?A_MINT:A_LEAF); }
      if(/花/.test(t)) s3+=petals(-16,-26,7,A_PINK,A_YELLOW,5)+petals(0,-33,7.6,A_WHITE,A_YELLOW,5)+petals(16,-26,7,A_ROSE,A_YELLOW,5);
      return s3; }
    if(/さかなの置物/.test(t)) return basePlinth(A_WOOD)+fishShape(0,-26,1.5,A_SKY,A_BLUE)+aL("M0 -16 L0 -6",A_WOOD2,4);
    if(/水槽の小魚/.test(t)) return tank(fishShape(-4,-24,1,A_ORANGE,A_GOLD)+fishShape(10,-34,.62,A_SKY,A_BLUE)+
      aC(-14,-36,2.4,A_WHITE)+aC(-10,-41,1.8,A_WHITE)+aE(14,-8,8,3.4,A_SAND));
    if(/水槽の海藻/.test(t)) return tank(aL("M-14 -4 q-5 -14 0 -26 q5 -10 0 -16 M0 -4 q5 -16 0 -30 q-4 -10 1 -16 M14 -4 q-5 -12 0 -24",A_DGREEN,5.4)+
      fishShape(6,-30,.55,A_GOLD,A_ORANGE)+aE(0,-6,17,3.6,A_SAND));
    if(/金魚/.test(t)) return aC(0,-20,20,"#cfe8ef")+aE(0,-39,11,3.4,A_WHITE)+
      fishShape(-2,-20,1,A_RED,A_ORANGE)+aE(-16,-8,6,3,A_LEAF,-30)+aC(10,-31,2.2,A_WHITE);
    if(/水槽のこい/.test(t)) return tank(fishShape(-2,-23,1.15,A_WHITE,A_RED)+aC(-8,-26,4,A_RED)+
      aC(12,-36,2.2,A_WHITE)+aE(13,-8,8,3.4,A_GREY));
    if(/めだか/.test(t)) return tank(fishShape(-10,-26,.6,A_GREY,A_SKY)+fishShape(4,-33,.6,A_SAND,A_GOLD)+
      fishShape(12,-20,.55,A_GREY,A_SKY)+aL("M-18 -4 q-3 -12 1 -22 M18 -4 q3 -12 -1 -20",A_LEAF,4));
    if(/スコップ/.test(t)) return aL("M6 -52 L-6 -20",A_WOOD2,5)+aR(2,-58,13,9,4,A_RED)+
      aD("M-14 -22 L2 -28 L8 -8 Q-2 2 -10 -4Z",A_GREY)+aE(12,-4,11,4.6,A_BROWN);
    if(/水差し|ジョウロ/.test(t)){
      var snail=/カタツムリ/.test(t);
      if(/ジョウロ/.test(t)) return aL("M-11 -10 L-27 -24",A_TEAL,6)+aE(-29,-26,7,5,A_TEAL,-32)+aL("M12 -23 Q25 -18 20 -5",A_TEAL,4.6)+aD("M-14 -27 L14 -27 L12 0 Q0 4 -12 0Z",A_TEAL)+aL("M-30 -18 l-4 7 M-25 -15 l-2 8",A_SKY,2.6);
      return aL("M-11 -10 L-26 -23",c,5.6)+aC(-28,-25,5.4,c)+aL("M12 -23 Q25 -18 20 -5",c,4.6)+
        aD("M-14 -27 L14 -27 L12 0 Q0 4 -12 0Z",c)+
        (snail? aC(0,-15,8,A_WHITE)+aC(0,-15,3.8,c)+eye(-20,-24) : aC(0,-15,4,A_WHITE));
    }
    if(/登山用リュック|バックパック|リュック/.test(t)) return backpackShape(/バックパック/.test(t)?A_ORANGE:c,/登山/.test(t));
    if(/レジャーシート/.test(t)) return aP("-26,-6 0,-16 26,-6 0,4",A_ROSE)+aP("-26,-6 -13,-11 13,1 0,6",A_WHITE)+
      aP("-13,-11 0,-16 26,-6 13,-1",A_WHITE)+aE(-8,-10,6,3.4,A_SAND)+aC(9,-9,3.6,A_RED)+(/ピクニック/.test(t)?aR(-4,-14,12,7,3,A_WOOD):aC(-16,-7,3,A_YELLOW));
    if(/ランタン/.test(t)) return lanternShape(c);
    if(/焚き火台/.test(t)) return aL("M-14 -8 L-18 0 M14 -8 L18 0 M0 -8 L0 0",A_GREY,3.6)+
      aD("M-20 -16 L20 -16 L13 -7 L-13 -7Z",A_GREY)+aL("M-12 -17 L10 -21 M12 -17 L-9 -22",A_BROWN,4.6)+
      aD("M0 -42 Q11 -28 6 -19 Q3 -14 0 -17 Q-4 -14 -7 -20 Q-11 -30 0 -42Z",A_ORANGE)+
      aD("M0 -33 Q6 -26 3 -20 Q0 -17 -3 -21 Q-5 -27 0 -33Z",A_YELLOW);
    if(/携帯用シャワー/.test(t)) return aL("M8 -50 Q20 -44 16 -30",A_GREY,4)+aD("M4 -56 L18 -50 L14 -42 L2 -47Z",A_SKY)+
      aL("M2 -44 L-3 -26 M8 -43 L6 -25 M13 -42 L14 -25",A_SKY,2.6)+aR(-13,-24,22,24,6,c)+aR(-9,-18,14,5,2.5,A_WHITE);
    if(/折りたたみバケツ|バケツ/.test(t)) return aL("M-16 -34 Q0 -52 16 -34",A_GREY,3.4)+
      aD("M-18 -34 L18 -34 L14 -2 Q0 2 -14 -2Z",c)+aL("M-17 -24 L17 -24 M-15 -13 L15 -13",A_WHITE,3.4);
    if(/クーラーボックス/.test(t)) return aR(-24,-30,48,30,6,A_WHITE)+aR(-24,-38,48,11,5,c)+
      aL("M-12 -38 Q0 -50 12 -38",A_GREY,4)+aR(-6,-22,12,7,3,A_GREY);
    if(/虫取りかご/.test(t)) return aR(-17,-38,34,38,5,"#e6f3f7")+aR(-19,-44,38,8,4,A_LEAF)+
      aL("M-17 -25 L17 -25 M-6 -38 L-6 0 M6 -38 L6 0",A_MINT,2.6)+insect("butterfly",A_PINK,A_LILAC).replace(/-3[0-9]/g,"-20");
    if(/日傘/.test(t)) return umbrellaShape(A_ROSE,false)+aL("M-28 -27 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0",A_WHITE,3.4);
    if(/ビーチパラソル|パラソル/.test(t)) return aL("M0 -34 L6 0",A_WOOD2,4)+
      aD("M-30 -30 A31 24 0 0 1 30 -30 Q20 -36 10 -30 Q0 -36 -10 -30 Q-20 -36 -30 -30Z",A_ROSE)+
      aD("M-10 -30 Q-6 -52 0 -54 Q6 -52 10 -30 Q0 -36 -10 -30Z",A_WHITE)+aC(0,-56,3.4,A_GOLD);
    if(/浮き輪/.test(t)) return '<circle cx="0" cy="-20" r="19" fill="none" stroke="'+A_ROSE+'" stroke-width="11"/>'+
      aL("M-14 -34 L-8 -27 M14 -34 L8 -27 M-14 -6 L-8 -13 M14 -6 L8 -13",A_WHITE,7);
    if(/ヘッドライト/.test(t)) return aD("M-20 -26 A21 19 0 0 1 20 -26 L20 -18 A21 19 0 0 0 -20 -18Z",c)+
      aR(-10,-32,20,17,6,A_GREY)+aC(0,-23,6,A_YELLOW)+aC(0,-23,2.8,A_WHITE);
    if(/クライミングシューズ|登山靴|トレッキングシューズ/.test(t)) return shoePair(/トレッキング/.test(t)?A_TEAL:c,/クライミング/.test(t)?A_ROSE:A_WOOD2);
    if(/ロープ/.test(t)) return '<circle cx="0" cy="-20" r="18" fill="none" stroke="'+A_ORANGE+'" stroke-width="6"/>'+
      '<circle cx="0" cy="-20" r="10" fill="none" stroke="'+A_PEACH+'" stroke-width="5.4"/>'+
      aL("M14 -8 Q24 -4 22 2",A_ORANGE,5)+aC(22,2,3.4,A_GREY);
    if(/サングラス/.test(t)) return sunglassesShape(c)+(/アウトドア/.test(t)?aL("M-24 -30 Q-28 -12 -14 -8 M24 -30 Q28 -12 14 -8",A_ROSE,2.8):"");
    if(/スノーシュー/.test(t)) return aE(-11,-6,11,17,A_SKY)+aE(12,-6,11,17,A_BLUE)+
      aL("M-19 -14 L-3 -14 M-20 -4 L-2 -4 M4 -14 L20 -14 M3 -4 L21 -4",A_WHITE,3)+
      aR(-16,-12,10,9,3,A_GREY)+aR(7,-12,10,9,3,A_GREY);
    if(/クーラーバッグ/.test(t)) return aL("M-13 -34 Q0 -48 13 -34",A_GREY,4)+aR(-22,-35,44,35,8,c)+
      aR(-22,-35,44,9,4,A_WHITE)+aR(-8,-20,16,10,4,A_WHITE)+aC(0,-15,3,A_SKY);
    if(/キャンプ用ストーブ/.test(t)) return aL("M-13 -6 L-17 0 M13 -6 L17 0",A_GREY,3.6)+aR(-16,-22,32,17,5,A_GREY)+
      aC(0,-14,6,A_BLUE)+aR(-12,-34,24,12,5,A_RED)+aL("M12 -29 Q20 -27 18 -21",A_GREY,3.4);
    if(/タオルセット/.test(t)) return aR(-20,-14,40,14,6,A_WHITE)+aR(-17,-27,34,14,6,A_SKY)+aR(-14,-39,28,13,6,A_ROSE)+
      aL("M-14 -33 L14 -33 M-17 -20 L17 -20",A_WHITE,3);
    if(/浄水ボトル|水筒/.test(t)) return bottleShape(c,"drop");
    if(/ウォーターシューズ|ビーチサンダル/.test(t)) return aE(-11,-5,9,15,c,10)+aE(12,-5,9,15,c,-10)+
      aL("M-15 -12 L-8 -20 L-3 -12 M8 -12 L13 -20 L18 -12",A_WHITE,3.4)+(/ウォーター/.test(t)?aL("M-18 -8 L-4 -8 M5 -8 L19 -8",A_WHITE,3):aC(-11,-16,3,A_YELLOW)+aC(12,-16,3,A_YELLOW));
    if(/虹色の傘|傘/.test(t)) return umbrellaShape(c,/虹/.test(t));
    if(/雲型クッション|クッション/.test(t)) return cushionShape(/雲/.test(t)?A_WHITE:c,/雲/.test(t)?"cloud":/花柄/.test(t)?"flower":/ハート/.test(t)?"heart":"plain");
    if(/雨粒型のモビール|モビール/.test(t)) return mobileShape(t,c);
    if(/雪の結晶/.test(t)) return snowflakeShape(A_SKY);
    if(/つらら/.test(t)) return aL("M-20 -52 L20 -52",A_WOOD2,3.4)+
      aP("-18,-52 -10,-52 -14,-18",A_SKY)+aP("-6,-52 3,-52 -1,-8","#cfe8ef")+aP("7,-52 16,-52 12,-24",A_SKY)+
      aL("M-14 -52 L-14 -58 M12 -52 L12 -58",A_GREY,2.4);
    if(/太陽型の壁掛け時計|朝日型の目覚まし|目覚まし時計/.test(t)) return sunClockShape(t);
    if(/三日月型ランプ|月/.test(t)&&/ランプ|枕/.test(t)) return aD("M14 -52 A24 24 0 1 0 14 -4 A19 19 0 1 1 14 -52Z",A_YELLOW)+
      aStar(15,-42,7,A_GOLD)+aR(-8,-4,26,4.6,2.3,A_WOOD);
    if(/星型の置物|願い事の星型飾り/.test(t)) return aStar(0,-26,24,A_YELLOW)+eye(-4,-27)+eye(4,-27)+smile(0,-22)+aC(-9,-22,3,A_ROSE)+aC(9,-22,3,A_ROSE);
    if(/流れ星/.test(t)) return aP("-4,-34 26,-48 10,-26",A_SKY)+aP("-2,-22 24,-28 8,-14",A_PINK)+aStar(-12,-26,15,A_YELLOW)+eye(-14,-27)+smile(-11,-23);
    if(/写真立て|写真額|似顔絵額|押し花額|賞状額/.test(t)) return photoFrameShape(t,c);
    if(/雷型のネオン/.test(t)) return aP("4,-56 -14,-24 -2,-24 -8,0 16,-32 3,-32 12,-56",A_YELLOW)+aC(0,-28,27,"#f6ecc0").replace('fill="#f6ecc0"','fill="#f6ecc0" opacity=".45"');
    if(/ミストランプ|加湿器/.test(t)) return aD("M-15 0 Q-17 -26 -7 -36 L7 -36 Q17 -26 15 0Z",A_WHITE)+
      aE(0,-40,8,4,A_SKY)+aC(-5,-50,4.6,"#dcefe8")+aC(4,-56,5.6,"#e6f3f7")+aC(0,-15,5,A_YELLOW);
    if(/シャボン玉/.test(t)) return aC(-13,-42,11,"#dcefe8")+aC(8,-50,8,"#e6f3f7")+aC(16,-34,6,"#f6e8ee")+
      aC(-16,-46,3,A_WHITE)+aR(-7,-24,14,24,5,c)+aL("M7 -20 L18 -34",A_WOOD2,3.4)+
      '<circle cx="21" cy="-38" r="6" fill="none" stroke="'+A_GREY+'" stroke-width="2.8"/>';
    if(/風車/.test(t)) return pinwheelShape(c);
    if(/リース/.test(t)) return wreathShape(t,c);
    if(/ラベンダーのドライフラワー/.test(t)) return aP("-6,-20 6,-20 10,0 -10,0",A_SAND)+aL("M0 -20 L-12 -38 M0 -20 L0 -42 M0 -20 L12 -38",A_DGREEN,2.6)+flowerHead("ラベンダー",-13,-44)+flowerHead("ラベンダー",0,-49)+flowerHead("ラベンダー",13,-44);
    if(/ドライフラワー/.test(t)) return bouquetShape(t,c,true);
    if(/切り株型スツール|切り株/.test(t)) return aD("M-20 -30 L20 -30 L18 0 L-18 0Z",A_BROWN)+aE(0,-30,20,7,A_SAND)+
      aE(0,-30,12,4.2,A_WOOD)+aE(0,-30,5,2,A_SAND)+aL("M-18 -16 L18 -16",A_WOOD2,3);
    if(/落ち葉のしおり|押し花しおり|しおり/.test(t)) return aR(-9,-52,18,52,4,A_CREAM)+
      leafAt(0,-36,9,13,24,/落ち葉/.test(t)?A_ORANGE:A_ROSE)+aL("M0 -52 Q2 -60 8 -61",A_RED,2.6)+aC(0,-47,2.6,A_GOLD);
    if(t==="新芽") return aPot(26,16)+aL("M0 -16 L0 -38",A_DGREEN,4)+leafAt(-10,-42,11,5.6,-36,A_MINT)+leafAt(10,-46,11,5.6,32);
    if(t==="つぼみ") return aPot(24,15)+aL("M0 -15 L0 -34",A_DGREEN,3.6)+leafAt(-9,-26,9,4.6,-34)+
      aD("M0 -56 Q11 -42 7 -32 Q3 -27 0 -30 Q-3 -27 -7 -32 Q-11 -42 0 -56Z",A_ROSE);
    if(t==="花びら") return aE(-8,-14,13,7,A_ROSE,-28)+aE(10,-20,13,7,A_PINK,24)+aE(0,-30,12,6.6,"#f2c4ce",-6)+aC(0,-8,3,A_YELLOW);
    if(/種まきの鉢|苗ポット|植木鉢|プランター/.test(t)) return aPot(/プランター/.test(t)?42:30,19)+
      aE(0,-19,/プランター/.test(t)?20:14,4.4,A_BROWN)+(/苗/.test(t)?sprig(0,-20):/種まき/.test(t)?aC(-7,-21,2.6,A_SAND)+aC(0,-22,2.6,A_SAND)+aC(7,-21,2.6,A_SAND):sprig(-8,-20)+sprig(7,-20,A_MINT));
    if(/巣箱/.test(t)) return aL("M0 -56 L0 -48",A_BROWN,3)+aP("-21,-34 0,-50 21,-34",A_POT)+aR(-15,-34,30,34,3,c)+
      aC(0,-22,6.4,"#8a6f4d")+aL("M-8 -10 L8 -10",A_WOOD2,3.6);
    if(/鳥の巣型のかご/.test(t)) return aD("M-22 -16 Q0 4 22 -16 L17 -24 Q0 -14 -17 -24Z",A_WOOD2)+
      aL("M-18 -18 Q0 -8 18 -18 M-14 -11 Q0 -3 14 -11",A_BROWN,2.6)+aE(-7,-24,6,7.6,A_SKY)+aE(6,-25,6,7.6,A_WHITE)+aE(0,-28,5.4,7,A_PEACH);
    if(/蜘蛛の巣/.test(t)) return '<circle cx="0" cy="-28" r="23" fill="none" stroke="'+A_GREY+'" stroke-width="2.4"/>'+
      '<circle cx="0" cy="-28" r="14" fill="none" stroke="'+A_GREY+'" stroke-width="2.2"/>'+
      aL("M0 -51 L0 -5 M-23 -28 L23 -28 M-16 -44 L16 -12 M16 -44 L-16 -12",A_GREY,2.2)+insect("spider",A_GREY,c).replace(/translate/g,"");
    if(/はちみつポット|はちみつ瓶/.test(t)) return honeyJarShape()+(/ポット/.test(t)?aL("M10 -40 L22 -56",A_WOOD2,4)+aE(24,-58,6,8,A_GOLD,32):"");
    if(/雪だるま/.test(t)) return snowmanShape();
    if(/かまくら/.test(t)) return aD("M-26 0 A26 26 0 0 1 26 0Z",A_WHITE)+aD("M-9 0 A9 13 0 0 1 9 0Z",A_SKY)+
      aC(-16,-24,3,"#dcefe8")+aC(15,-30,2.6,"#dcefe8");
    return null;
  }
  function backpackShape(c,hiking){
    return aL("M-13 -38 Q-22 -24 -18 -6 M13 -38 Q22 -24 18 -6",c,5)+
      aD("M-17 0 L-17 -34 Q-17 -50 0 -50 Q17 -50 17 -34 L17 0Z",c)+
      aR(-17,-50,34,13,6,A_WHITE)+aR(-10,-26,20,18,6,A_WHITE)+aR(-4,-31,8,7,3,A_GOLD)+
      (hiking? aL("M-17 -40 L17 -40",A_ORANGE,4)+aC(0,-17,4,A_TEAL) : aHeart(0,-17,1,A_ROSE));
  }
  function lanternShape(c){
    return aL("M-8 -48 Q0 -58 8 -48",A_GREY,3.4)+aR(-11,-50,22,7,3.4,A_GREY)+
      aD("M-13 -43 L13 -43 L16 -12 L-16 -12Z","#fdf3d8")+aC(0,-28,8,A_YELLOW)+
      aL("M-13 -43 L-16 -12 M13 -43 L16 -12 M0 -43 L0 -12",A_GREY,2.6)+aR(-16,-12,32,8,3.6,A_GREY)+aC(0,-28,3.4,A_WHITE);
  }
  function shoePair(c,accent){
    function shoe(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-8 -30 L5 -30 L6 -14 Q18 -12 19 -5 L19 0 L-8 0Z",c)+aR(-9,-34,15,7,3.4,A_WHITE)+
      aL("M-2 -24 L6 -20 M-2 -18 L7 -14",accent,2.8)+aR(-9,-4,29,4.6,2.3,A_WHITE)+'</g>'; }
    return shoe(-13,1)+shoe(15,-1);
  }
  function sunglassesShape(c){
    return aL("M-24 -34 L-14 -28 M24 -34 L14 -28",c,4)+aR(-25,-32,21,17,7,c)+aR(4,-32,21,17,7,c)+
      aL("M-4 -27 Q0 -31 4 -27",c,4)+aL("M-20 -28 L-11 -19 M9 -28 L18 -19",A_WHITE,3.4);
  }
  function umbrellaShape(c,rainbow){
    var s=aL("M0 -36 L0 -8 Q0 2 9 0",A_WOOD2,4);
    if(rainbow) s+=aD("M-30 -28 A31 26 0 0 1 30 -28 Q20 -34 10 -28 Q0 -34 -10 -28 Q-20 -34 -30 -28Z",A_RED)+
      aD("M-20 -30 A21 20 0 0 1 20 -30 Q10 -35 0 -30 Q-10 -35 -20 -30Z",A_YELLOW)+
      aD("M-10 -31 A11 12 0 0 1 10 -31 Q0 -35 -10 -31Z",A_SKY);
    else s+=aD("M-30 -28 A31 26 0 0 1 30 -28 Q20 -34 10 -28 Q0 -34 -10 -28 Q-20 -34 -30 -28Z",c)+
      aD("M-10 -30 Q-6 -52 0 -54 Q6 -52 10 -30 Q0 -35 -10 -30Z",A_WHITE);
    return s+aC(0,-56,3.4,A_GOLD);
  }
  function cushionShape(c,kind){
    if(kind==="cloud") return aC(-15,-16,12,A_WHITE)+aC(0,-23,15,A_WHITE)+aC(15,-16,12,A_WHITE)+aR(-24,-20,48,20,9,A_WHITE)+
      eye(-6,-18)+eye(6,-18)+smile(0,-13)+aC(-12,-13,3,A_ROSE)+aC(12,-13,3,A_ROSE);
    if(kind==="heart") return aHeart(0,-22,2.1,c)+aC(-8,-30,4,A_WHITE);
    var s=aR(-22,-38,44,38,13,c)+aR(-16,-32,32,26,9,A_WHITE);
    if(kind==="flower") s+=petals(0,-19,10,A_PINK,A_YELLOW,6);
    else s+=aC(0,-19,4,A_WHITE);
    return s;
  }
  function mobileShape(t,c){
    var s=aL("M-22 -54 L22 -54",A_WOOD2,3.6)+aL("M0 -54 L0 -62",A_GREY,2.6);
    if(/つらら/.test(t)){ [-16,0,16].forEach(function(x,i){ s+=aL("M"+x+" -54 L"+x+" -46",A_GREY,2)+aP((x-6)+",-46 "+(x+6)+",-46 "+x+","+(-18-i*6),i%2?A_SKY:"#cfe8ef"); }); return s; }
    if(/流れ星/.test(t)){ [-14,8].forEach(function(x,i){ s+=aL("M"+x+" -54 L"+x+" -42",A_GREY,2)+aStar(x,-32,10,A_YELLOW)+aP((x+6)+",-36 "+(x+20)+",-42 "+(x+8)+",-27",A_SKY); }); return s; }
    if(/雨粒/.test(t)) [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-40+i*5),A_GREY,2)+
        aD("M"+x+" "+(-40+i*5)+" Q"+(x+8)+" "+(-26+i*5)+" "+x+" "+(-20+i*5)+" Q"+(x-8)+" "+(-26+i*5)+" "+x+" "+(-40+i*5)+"Z",A_SKY); });
    else if(/蝶/.test(t)) [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-42+i*4),A_GREY,2)+
        '<g transform="translate('+x+' '+(-30+i*4)+') scale(.62)">'+insect("butterfly",i%2?A_LILAC:A_PINK,A_SKY)+'</g>'; });
    else [-16,0,16].forEach(function(x,i){
      s+=aL("M"+x+" -54 L"+x+" "+(-42+i*4),A_GREY,2)+aStar(x,-30+i*4,10,i%2?A_PINK:A_YELLOW); });
    return s;
  }
  function snowflakeShape(c){
    var s="",i; for(i=0;i<6;i++){ var a=i*Math.PI/3, x=f1(Math.cos(a)*21), y=f1(-28+Math.sin(a)*21);
      s+=aL("M0 -28 L"+x+" "+y,c,3.6);
      var bx=Math.cos(a)*13, by=-28+Math.sin(a)*13;
      s+=aL("M"+f1(bx)+" "+f1(by)+" L"+f1(bx+Math.cos(a-.7)*8)+" "+f1(by+Math.sin(a-.7)*8)+
            " M"+f1(bx)+" "+f1(by)+" L"+f1(bx+Math.cos(a+.7)*8)+" "+f1(by+Math.sin(a+.7)*8),c,2.8); }
    return s+aC(0,-28,4,A_WHITE);
  }
  function sunClockShape(t){
    t=t||"";
    var s="",i; for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aL("M"+f1(Math.cos(a)*17)+" "+f1(-28+Math.sin(a)*17)+" L"+f1(Math.cos(a)*25)+" "+f1(-28+Math.sin(a)*25),A_GOLD,4.6); }
    s+=aC(0,-28,17,A_YELLOW)+aC(0,-28,12.6,A_CREAM)+aL("M0 -28 L0 -37 M0 -28 L7 -24",A_BROWN,3)+aC(0,-28,2.4,A_BROWN);
    if(/目覚まし/.test(t)) s+=aL("M-13 -13 L-17 -3 M13 -13 L17 -3",A_GREY,4)+aC(-16,-46,5.4,A_GOLD)+aC(16,-46,5.4,A_GOLD);
    if(/ランプ/.test(t)) s+=aR(-13,-6,26,5,2.5,A_WOOD);
    return s;
  }
  function photoFrameShape(t,c){
    var inner;
    if(/夕焼け/.test(t)) inner=aR(-15,-46,30,34,3,"#f2c4a7")+aC(0,-28,8,A_ORANGE)+aP("-15,-12 -4,-24 5,-12",A_PURPLE)+aP("0,-12 10,-21 15,-12",A_NAVY);
    else if(/虹/.test(t)) inner=aR(-15,-46,30,34,3,"#dcefe8")+aL("M-11 -16 A11 11 0 0 1 11 -16",A_RED,4)+aL("M-6 -16 A6 6 0 0 1 6 -16",A_YELLOW,4)+aC(-11,-15,4.6,A_WHITE)+aC(11,-15,4.6,A_WHITE);
    else if(/魚/.test(t)) inner=aR(-15,-46,30,34,3,"#cfe8ef")+fishShape(-2,-29,.85,A_ORANGE,A_GOLD);
    else if(/蝶/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+'<g transform="translate(0 8) scale(.8)">'+insect("butterfly",A_PINK,A_LILAC)+'</g>';
    else if(/押し花/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+petals(0,-32,9,A_ROSE,A_YELLOW,6)+aL("M0 -24 L0 -14",A_DGREEN,2.6)+leafAt(-6,-18,7,3.4,-30);
    else if(/似顔絵/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+aC(0,-33,9,A_PEACH)+
      aD("M-9 -38 Q0 -48 9 -38 Q4 -42 0 -40 Q-4 -42 -9 -38Z",A_BROWN)+eye(-3.4,-34)+eye(3.4,-34)+smile(0,-29)+
      aD("M-11 -12 Q0 -22 11 -12Z",A_TEAL);
    else if(/家族|集合/.test(t)) inner=aR(-15,-46,30,34,3,"#fdf3d8")+
      aC(-8,-34,5.6,A_PEACH)+aC(7,-35,6.2,A_PEACH)+aC(0,-27,4.6,A_PEACH)+
      aD("M-14 -12 Q-8 -25 -2 -12Z",A_BLUE)+aD("M1 -12 Q7 -26 14 -12Z",A_ROSE)+aD("M-5 -12 Q0 -20 5 -12Z",A_YELLOW)+
      eye(-10,-35)+eye(-6,-35)+eye(5,-36)+eye(9,-36)+
      (/集合/.test(t)?aC(-12,-24,3.8,A_PEACH)+aC(12,-24,3.8,A_PEACH):"");
    else if(/賞状/.test(t)) inner=aR(-15,-46,30,34,3,A_WHITE)+aL("M-9 -38 L9 -38 M-9 -31 L9 -31 M-9 -24 L3 -24",A_GREY,2.6)+aC(8,-17,4.6,A_RED);
    else if(/門型/.test(t)) inner=aR(-15,-46,30,34,3,"#dcefe8")+aP("-13,-38 0,-46 13,-38 13,-34 -13,-34",A_POT)+aR(-4,-28,8,16,3,A_BROWN)+aC(-10,-18,4,A_LEAF)+aC(10,-18,4,A_LEAF);
    else if(/ドア型/.test(t)) inner=aR(-15,-46,30,34,3,A_CREAM)+aR(-8,-44,16,32,7,c)+aC(4,-28,2.4,A_GOLD);
    else if(/窓枠型/.test(t)) inner=aR(-15,-46,30,34,3,"#cfe8ef")+aL("M0 -46 L0 -12 M-15 -29 L15 -29",A_WHITE,3.4)+aC(-7,-38,4,A_YELLOW)+aC(7,-20,4.6,A_WHITE);
    else inner=aR(-15,-46,30,34,3,"#dcefe8")+aC(7,-38,5,A_YELLOW)+aP("-15,-12 -5,-27 4,-12",A_LEAF)+aP("0,-12 9,-23 15,-12",A_DEEP)+petals(-8,-18,5.4,A_PINK,A_YELLOW,5);
    return aR(-19,-50,38,42,4,/写真額/.test(t)?A_GREY:A_WOOD)+inner+aP("-8,-8 8,-8 13,0 -13,0",A_WOOD2);
  }
  function pinwheelShape(c){
    var s=aL("M0 -30 L0 0",A_WOOD2,3.6),i,cols=[A_ROSE,A_YELLOW,A_SKY,A_MINT];
    for(i=0;i<4;i++){
      s+='<g transform="translate(0 -34) rotate('+(i*90)+')">'+aP("0,0 20,-6 14,10",cols[i])+'</g>'; }
    return s+aC(0,-34,4,A_WHITE);
  }
  function wreathShape(t,c){
    var cols=/クリスマス/.test(t)?[A_RED,A_GOLD,A_WHITE]:/ひまわり/.test(t)?[A_YELLOW,A_ORANGE,A_YELLOW]:
             /紅葉/.test(t)?[A_ORANGE,A_RED,A_YELLOW]:[A_PINK,A_WHITE,A_YELLOW];
    var s='<circle cx="0" cy="-28" r="19" fill="none" stroke="'+A_DGREEN+'" stroke-width="10"/>',i;
    for(i=0;i<8;i++){ var a=i*Math.PI/4;
      s+=aC(f1(Math.cos(a)*19),f1(-28+Math.sin(a)*19),4.4,cols[i%3]); }
    return s+aP("-2,-8 -12,4 0,0 12,4 2,-8",A_ROSE);
  }
  function bouquetShape(t,c,dried){
    var cols=/ありがとう/.test(t)?[A_YELLOW,A_ROSE,A_WHITE]:/お礼/.test(t)?[A_PINK,A_WHITE,A_ROSE]:/お祝い/.test(t)?[A_RED,A_YELLOW,A_PINK]:
             dried?[A_LILAC,A_PEACH,A_SAND]:[A_ROSE,A_YELLOW,A_PINK];
    return aP("-6,-22 6,-22 12,0 -12,0",A_CREAM)+aL("M-8 -12 L8 -12",A_ROSE,4)+
      aL("M0 -22 L-13 -36 M0 -22 L0 -40 M0 -22 L13 -36",A_DGREEN,2.8)+
      petals(-14,-40,9,cols[0],A_YELLOW,6)+petals(0,-46,10,cols[1],A_YELLOW,6)+petals(14,-40,9,cols[2],A_YELLOW,6)+
      leafAt(-18,-30,8,3.8,-36)+leafAt(18,-30,8,3.8,36);
  }
  function honeyJarShape(){
    return aR(-14,-34,28,34,8,A_GOLD)+aR(-15,-41,30,9,4,A_WOOD2)+
      aD("M-14 -30 Q-6 -22 0 -29 Q7 -36 14 -29 L14 -34 L-14 -34Z","#e8b96b")+
      insect("bee",A_GOLD,A_BROWN).replace(/-3[0-9]/g,"-18");
  }
  function snowmanShape(){
    return aC(0,-15,16,A_WHITE)+aC(0,-38,11.6,A_WHITE)+aL("M-13 -32 L-25 -42 M13 -32 L25 -40",A_BROWN,3.4)+
      aR(-11,-52,22,6,3,A_RED)+aR(-8,-62,16,11,3,A_RED)+eye(-4,-40)+eye(4,-40)+
      aP("0,-37 10,-35 0,-33",A_ORANGE)+aL("M-9 -28 Q0 -23 9 -28",A_TEAL,6)+aC(0,-17,2.4,A_GREY)+aC(0,-10,2.4,A_GREY);
  }
  function bottleShape(c,mark){
    var s=aR(-5,-52,10,9,3,A_GREY)+aD("M-5 -44 L5 -44 L11 -34 L11 -4 Q11 0 6 0 L-6 0 Q-11 0 -11 -4 L-11 -34Z",c)+
      aR(-11,-28,22,15,3,A_WHITE);
    if(mark==="drop") s+=aD("M0 -26 Q6 -18 0 -15 Q-6 -18 0 -26Z",A_SKY);
    else if(mark==="heart") s+=aHeart(0,-21,.8,A_ROSE);
    else if(mark==="leaf") s+=leafAt(0,-21,7,4,-30,A_LEAF);
    else s+=aC(0,-21,4.4,A_GOLD);
    return s;
  }
  /* ---- food ---- */
  function fruitTitle(t,c){
    var F={
      "りんご":[A_RED,"round","leaf"],"みかん":[A_ORANGE,"round","leaf"],"桃":[A_PEACH,"peach","leaf"],
      "梨":["#e8e0a8","pear","leaf"],"柿":["#e09a5f","round","cap"],"メロン":["#c9d8a8","melon","stem"],
      "マンゴー":["#f0b96b","oval","leaf"],"レモン":[A_YELLOW,"lemon","leaf"],
      "トマト":[A_RED,"round","star"],"玉ねぎ":["#e8c9a8","onion","sprout"],
      "じゃがいも":["#e0c49a","lumpy","dots"],"さつまいも":["#c98bb0","long","cut"],
      "かぼちゃ":[A_ORANGE,"pumpkin","stem"],"なす":[A_PURPLE,"eggplant","cap"],
      "ピーマン":[A_LEAF,"pepper","stem"],"きゅうり":[A_DGREEN,"cucumber",""],
      "にんじん":[A_ORANGE,"carrot","leaves"],"大根":[A_WHITE,"daikon","leaves"],
      "ごぼう":["#c9a877","burdock","leaves"],"れんこん":["#f0e0c0","lotus",""],
      "しいたけ":[A_BROWN,"shiitake",""],"アボカド":[A_DGREEN,"avocado",""],
      "キウイ":["#b5c99b","kiwi",""],"いちじく":[A_PURPLE,"fig","leaf"],
      "ざくろ":[A_RED,"pomegranate","crown"]
    };
    if(/バナナ/.test(t)) return aD("M-4 -52 Q-26 -34 -20 -8 Q-18 2 -8 0 Q-16 -24 2 -44Z",A_YELLOW)+
      aD("M4 -52 Q-12 -30 -4 -4 Q0 4 8 0 Q2 -26 12 -42Z","#f6e3a1")+aR(-5,-57,9,7,3,A_BROWN);
    if(/いちご/.test(t)) return aD("M0 2 Q-19 -12 -15 -30 Q-11 -42 0 -42 Q11 -42 15 -30 Q19 -12 0 2Z",A_RED)+
      aP("-13,-40 0,-48 13,-40 6,-36 0,-42 -6,-36",A_DGREEN)+aL("M0 -46 Q1 -53 6 -55",A_DGREEN,3)+
      aC(-7,-28,1.9,A_WHITE)+aC(6,-24,1.9,A_WHITE)+aC(-2,-16,1.9,A_WHITE)+aC(8,-33,1.7,A_WHITE);
    if(/ぶどう/.test(t)){ var s=aL("M0 -44 Q2 -52 8 -54",A_BROWN,3.4)+leafAt(-9,-48,10,4.6,-28),i;
      [[-11,-36],[0,-38],[11,-36],[-8,-26],[4,-27],[13,-25],[-3,-16],[8,-15],[2,-6]].forEach(function(p){
        s+=aC(p[0],p[1],7.4,A_PURPLE)+aC(p[0]-2,p[1]-2,2,A_LILAC); }); return s; }
    if(/すいか/.test(t)) return aE(0,-24,24,20,A_DGREEN)+aL("M-14 -40 Q-10 -24 -14 -8 M0 -44 L0 -4 M14 -40 Q10 -24 14 -8",A_LEAF,4.6)+
      aD("M14 -6 L30 -16 L30 -2Z",A_RED)+aC(22,-9,1.7,A_GREY)+aC(26,-6,1.5,A_GREY);
    if(/パイナップル/.test(t)) return aL("M0 -40 L-12 -58 M0 -40 L0 -62 M0 -40 L12 -58 M0 -40 L-19 -50 M0 -40 L19 -50",A_DGREEN,5.4)+
      aE(0,-20,16,21,A_YELLOW)+aL("M-14 -32 L14 -10 M14 -32 L-14 -10 M-16 -21 L16 -21",A_ORANGE,2.6);
    if(/さくらんぼ/.test(t)) return aL("M-11 -22 Q-8 -44 8 -52 M13 -26 Q14 -42 8 -52",A_DGREEN,2.8)+
      leafAt(14,-52,10,4.4,24)+aC(-12,-15,10,A_RED)+aC(13,-19,10.6,"#d97b8b")+aC(-15,-19,2.8,A_WHITE)+aC(9,-23,2.8,A_WHITE);
    if(/ブルーベリー|ラズベリー/.test(t)){ var col=/ブルー/.test(t)?A_NAVY:A_ROSE, s2=leafAt(0,-44,11,4.8,-14);
      [[-13,-14],[0,-10],[13,-14],[-8,-26],[7,-27],[0,-36]].forEach(function(p){
        s2+=aC(p[0],p[1],8.4,col)+aC(p[0]-2,p[1]-3,2.2,A_WHITE); }); return s2; }
    if(/とうもろこし/.test(t)) return aE(-13,-12,7,16,A_LEAF,-24)+aE(13,-12,7,16,A_MINT,24)+
      aR(-10,-52,20,46,9,A_YELLOW)+aL("M-5 -50 L-5 -8 M0 -52 L0 -6 M5 -50 L5 -8 M-10 -38 L10 -38 M-10 -26 L10 -26 M-10 -14 L10 -14","#e8c96b",2.4);
    if(/ブロッコリー|カリフラワー/.test(t)){ var col2=/ブロッコリー/.test(t)?A_DGREEN:A_CREAM;
      return aD("M-6 0 L-4 -18 L4 -18 L7 0Z",A_MINT)+aC(-13,-28,11,col2)+aC(12,-29,11,col2)+aC(0,-38,12.6,col2)+
        aC(-6,-33,3,A_WHITE)+aC(7,-36,2.6,A_WHITE); }
    if(/キャベツ|レタス/.test(t)){ var col3=/レタス/.test(t)?A_MINT:A_LEAF;
      return aC(0,-22,21,col3)+aD("M-21 -22 A21 21 0 0 1 0 -43 Q-8 -28 -4 -14 Q-14 -16 -21 -22Z",A_MINT)+
        aD("M21 -22 A21 21 0 0 0 0 -43 Q8 -28 4 -14 Q14 -16 21 -22Z",A_WHITE)+aC(0,-22,7,A_CREAM); }
    if(/ほうれん草/.test(t)) return aL("M0 -6 L-14 -34 M0 -6 L-5 -42 M0 -6 L5 -44 M0 -6 L14 -36",A_DGREEN,3.4)+
      leafAt(-16,-40,9,13,-24)+leafAt(-6,-48,9,14,-8,A_MINT)+leafAt(6,-50,9,14,8)+leafAt(16,-42,9,13,24,A_MINT)+
      aE(0,-4,8,5,A_ROSE);
    if(t==="ねぎ") return aL("M-8 0 L-14 -46 M0 0 L0 -52 M8 0 L14 -46",A_LEAF,6)+
      aL("M-9 -14 L-11 -30 M0 -16 L0 -34 M9 -14 L11 -30",A_WHITE,6.4);
    var keys=Object.keys(F),i;
    for(i=0;i<keys.length;i++) if(t===keys[i]){
      var f=F[keys[i]], col=f[0], shape=f[1], top=f[2], s3="";
      if(shape==="round") s3=aC(0,-20,19,col);
      else if(shape==="peach") s3=aC(-7,-20,14,col)+aC(7,-20,14,A_ROSE)+aL("M0 -36 Q-3 -20 0 -5",A_PEACH,3);
      else if(shape==="pear") s3=aD("M0 -44 Q8 -34 13 -24 Q20 -8 10 -2 Q0 2 -10 -2 Q-20 -8 -13 -24 Q-8 -34 0 -44Z",col);
      else if(shape==="melon") s3=aE(0,-21,21,19,col)+aL("M-12 -37 Q-16 -21 -12 -6 M12 -37 Q16 -21 12 -6 M0 -40 L0 -2","#a8c8ae",2.6);
      else if(shape==="oval") s3=aE(0,-21,16,20,col,18);
      else if(shape==="lemon") s3=aE(0,-20,21,14,col,-24)+aC(-19,-11,4.4,col)+aC(19,-29,4.4,col);
      else if(shape==="onion") s3=aD("M0 -42 Q17 -30 17 -17 Q17 -3 0 -2 Q-17 -3 -17 -17 Q-17 -30 0 -42Z",col)+
        aL("M-8 -34 Q-12 -18 -7 -5 M8 -34 Q12 -18 7 -5",A_PEACH,2.6);
      else if(shape==="lumpy") s3=aE(-6,-16,15,12,col,-14)+aE(10,-24,12,10,"#ecd3a8",18);
      else if(shape==="long") s3=aE(0,-18,22,11,col,-18)+aE(15,-10,8,8,"#f6e3a1",-18);
      else if(shape==="pumpkin") s3=aE(-11,-19,12,16,col)+aE(11,-19,12,16,col)+aE(0,-19,12,17,"#e89a5f");
      else if(shape==="eggplant") s3=aD("M6 -40 Q20 -28 14 -10 Q8 2 -6 0 Q-18 -3 -14 -18 Q-10 -32 6 -40Z",col);
      else if(shape==="pepper") s3=aD("M-15 -34 Q-19 -8 -8 -2 L8 -2 Q19 -8 15 -34 Q7 -40 0 -36 Q-7 -40 -15 -34Z",col)+
        aL("M-6 -36 Q-8 -18 -5 -5 M6 -36 Q8 -18 5 -5",A_DGREEN,3);
      else if(shape==="cucumber") s3=aR(-22,-26,44,15,7.5,col)+aL("M-18 -21 L18 -21 M-18 -16 L18 -16",A_LEAF,2.8)+
        aC(-12,-18,1.8,A_MINT)+aC(2,-19,1.8,A_MINT)+aC(13,-17,1.8,A_MINT);
      else if(shape==="carrot") s3=aP("-11,-34 11,-34 0,2",col)+aL("M-6 -24 L3 -24 M-4 -14 L4 -14","#d97b4f",2.8);
      else if(shape==="daikon") s3=aD("M-9 -36 L9 -36 L5 -6 Q2 3 0 2 Q-2 3 -5 -6Z",col)+aL("M-6 -26 L5 -26 M-5 -16 L4 -16",A_MINT,2.6);
      else if(shape==="burdock") s3=aL("M-8 -34 L-3 0 M5 -36 L9 -2",col,8)+aC(-6,-24,2,A_BROWN)+aC(7,-18,2,A_BROWN);
      else if(shape==="lotus") s3=aE(0,-20,19,15,col)+aC(-9,-24,3.6,A_WHITE)+aC(0,-28,3.6,A_WHITE)+aC(9,-24,3.6,A_WHITE)+
        aC(-6,-14,3.2,A_WHITE)+aC(6,-14,3.2,A_WHITE);
      else if(shape==="shiitake") s3=aR(-6,-16,12,16,4,A_CREAM)+aD("M-21 -14 Q0 -40 21 -14 Q0 -8 -21 -14Z",col)+
        aL("M-12 -22 Q0 -30 12 -22",A_PEACH,3);
      else if(shape==="avocado") s3=aD("M0 -44 Q15 -32 16 -18 Q17 -3 0 -2 Q-17 -3 -16 -18 Q-15 -32 0 -44Z",col)+
        aD("M0 -38 Q11 -28 11 -17 Q11 -6 0 -6 Q-11 -6 -11 -17 Q-11 -28 0 -38Z","#c9d8a8")+aC(0,-15,6,A_BROWN);
      else if(shape==="kiwi") s3=aE(0,-20,19,15,"#a8895f")+aE(4,-20,13,10.6,"#b5c99b")+aE(4,-20,5,4,A_CREAM)+
        aC(-2,-26,1.5,A_GREY)+aC(10,-25,1.5,A_GREY)+aC(-2,-14,1.5,A_GREY)+aC(10,-15,1.5,A_GREY);
      else if(shape==="fig") s3=aD("M0 -42 Q14 -30 14 -17 Q14 -3 0 -2 Q-14 -3 -14 -17 Q-14 -30 0 -42Z",col)+
        aD("M0 -34 Q9 -25 9 -16 Q9 -7 0 -7 Q-9 -7 -9 -16 Q-9 -25 0 -34Z",A_ROSE)+aC(0,-17,3,A_PEACH);
      else if(shape==="pomegranate") s3=aC(0,-19,18,col)+aP("-6,-36 -3,-46 0,-38 4,-46 7,-36",A_BROWN)+
        aD("M6 -30 Q18 -22 14 -8 Q8 -16 4 -18Z",A_ROSE)+aC(10,-18,2.4,A_RED)+aC(13,-13,2.2,A_RED);
      if(top==="leaf") s3+=aL("M0 -38 Q1 -46 6 -49",A_BROWN,3.2)+leafAt(11,-48,9,4.4,28);
      if(top==="cap") s3+=aP("-12,-36 0,-44 12,-36 6,-32 0,-37 -6,-32",A_DGREEN)+aL("M0 -42 Q1 -49 6 -51",A_BROWN,3.2);
      if(top==="star") s3+=aP("0,-46 3,-39 11,-40 5,-35 8,-28 0,-32 -8,-28 -5,-35 -11,-40 -3,-39",A_DGREEN);
      if(top==="stem") s3+=aL("M0 -38 Q2 -47 8 -50",A_DGREEN,4.4);
      if(top==="sprout") s3+=aL("M0 -42 Q-2 -50 -7 -53 M0 -42 Q3 -51 9 -53",A_LEAF,3.2);
      if(top==="leaves") s3+=leafAt(-9,-42,8,12,-26)+leafAt(0,-46,8,13,0,A_MINT)+leafAt(9,-42,8,12,26);
      if(top==="dots") s3+=aC(-10,-18,2,A_BROWN)+aC(8,-28,2,A_BROWN)+aC(13,-18,1.8,A_BROWN);
      if(top==="cut") s3+=aC(15,-10,4.6,"#f6e3a1");
      s3+=aC(-7,-28,3.4,A_WHITE);
      return s3;
    }
    return null;
  }
  function bowlFood(food,bits,bowlCol){
    var s=aE(0,-24,21,7,food)+bits+
      aD("M-23 -24 L23 -24 Q20 -4 0 -2 Q-20 -4 -23 -24Z",bowlCol||A_BLUE)+
      aL("M-20 -15 Q0 -10 20 -15",A_WHITE,3);
    return s;
  }
  function plateFood(food,bits){
    return aE(0,-6,26,8,A_WHITE)+aE(0,-7,20,6,"#e6f3f7")+aE(0,-13,17,8,food)+bits;
  }
  function noodleBowl(t){
    var soup=/うどん/.test(t)?"#f2e3c2":/そば/.test(t)?"#e8d9b8":/ラーメン/.test(t)?"#e8b96b":
             /そうめん/.test(t)?A_WHITE:/冷やし中華/.test(t)?"#f6e3a1":/フォー/.test(t)?"#f2ecd8":
             /トムヤム/.test(t)?"#e09a5f":"#f2e3c2";
    var s=bowlFood(soup,"",/ラーメン/.test(t)?A_RED:A_BLUE);
    s+=aL("M-14 -27 q5 -5 10 0 q5 5 10 0 q5 -5 10 0 M-12 -22 q5 -5 10 0 q5 5 10 0",
          /そば/.test(t)?"#c9b48a":A_CREAM,3.2);
    if(/ラーメン/.test(t)) s+=aE(10,-28,6,4.6,A_WHITE)+aC(10,-28,2.8,A_YELLOW)+aC(-11,-28,4.6,A_ROSE)+aL("M-4 -30 L-2 -38 M2 -30 L5 -38",A_LEAF,3);
    if(/冷やし中華/.test(t)) s+=aR(-13,-31,9,5,2,A_YELLOW)+aR(3,-32,9,5,2,A_ROSE)+aL("M-4 -33 L6 -28",A_DGREEN,3.4)+aC(12,-27,3.4,A_RED);
    if(/フォー/.test(t)) s+=aL("M-12 -30 Q-6 -38 0 -31 M6 -31 Q12 -38 15 -30",A_LEAF,3.4)+aC(10,-27,3.6,A_PEACH);
    if(/トムヤム/.test(t)) s+=aD("M6 -34 Q16 -32 15 -24 Q9 -27 6 -29Z",A_PEACH)+aC(-10,-28,3.4,A_RED)+leafAt(-3,-32,7,3.4,-24,A_DGREEN);
    s+=aL("M12 -30 L26 -48 M17 -28 L30 -44",A_WOOD2,3);
    return s;
  }
  function dishTitle(t,c){
    if(/味噌汁/.test(t)) return bowlFood("#e0b184",aR(-9,-29,8,6,2,A_WHITE)+aR(4,-27,7,5,2,A_WHITE)+
      aL("M-3 -31 q4 -4 8 0",A_DGREEN,3),A_POT)+steam(-6,-34)+steam(7,-34);
    if(/ごはん茶碗/.test(t)) return bowlFood(A_WHITE,aC(-7,-28,4,A_WHITE)+aC(5,-30,4.6,A_WHITE)+aC(0,-25,3,A_YELLOW),A_BLUE);
    if(/納豆/.test(t)) return bowlFood("#e8c9a8",aC(-8,-27,3.4,"#d9a86b")+aC(0,-29,3.6,"#d9a86b")+aC(8,-26,3.2,"#d9a86b")+
      aL("M-8 -30 Q0 -40 9 -31",A_CREAM,2.4),A_TEAL);
    if(/麻婆豆腐/.test(t)) return bowlFood(A_RED,aR(-11,-30,9,7,2,A_WHITE)+aR(2,-31,9,7,2,A_WHITE)+aC(-3,-26,2.4,A_DGREEN)+aC(10,-26,2.2,A_DGREEN),A_GREY);
    if(t==="豆腐") return aE(0,-5,24,7,A_WHITE)+aR(-16,-30,32,25,4,A_WHITE)+aR(-16,-30,32,8,4,"#f2f8f6")+
      aL("M-5 -30 L-5 -6 M6 -30 L6 -6","#dce8e2",2.6)+aC(0,-34,3,A_DGREEN);
    if(/卵焼き/.test(t)) return plateFood(A_YELLOW,aR(-17,-24,12,13,4,"#f0d98c")+aR(-4,-26,12,15,4,A_YELLOW)+aR(9,-24,12,13,4,"#f6e3a1")+
      aL("M-14 -18 Q-11 -21 -8 -18 M-1 -20 Q2 -23 5 -20 M12 -18 Q15 -21 18 -18","#e8b96b",2.4));
    if(/焼き魚/.test(t)) return aE(0,-6,27,8,A_WHITE)+fishShape(-2,-16,1.25,A_BLUE,A_GREY)+
      aL("M-12 -20 L-9 -13 M-3 -22 L0 -14 M6 -21 L9 -14",A_BROWN,2.6)+aC(18,-10,4.6,A_YELLOW);
    if(/刺身/.test(t)) return aE(0,-6,27,8,A_BLUE)+aD("M-20 -12 Q-10 -24 0 -13 Q-10 -7 -20 -12Z",A_ROSE)+
      aD("M-4 -13 Q7 -26 17 -14 Q6 -8 -4 -13Z",A_RED)+aD("M-12 -8 Q-1 -18 10 -9 Q0 -4 -12 -8Z",A_WHITE)+
      leafAt(17,-16,8,4,30,A_DGREEN)+aC(-18,-8,3.6,A_LEAF);
    if(/巻き寿司/.test(t)){ var s=aR(-24,-12,48,9,4,A_WOOD);
      [-16,0,16].forEach(function(x){ s+=aC(x,-20,9,A_GREY)+aC(x,-20,6.6,A_WHITE)+aC(x,-20,3,A_ROSE); }); return s; }
    if(/いなり寿司/.test(t)) return plateFood(A_PEACH,aD("M-19 -12 Q-19 -28 -9 -28 Q1 -28 1 -12Z","#e0b184")+
      aD("M3 -12 Q3 -30 13 -30 Q23 -30 23 -12Z","#e8c49a")+aC(-9,-29,3,A_WHITE)+aC(13,-31,3,A_WHITE));
    if(/ちらし寿司/.test(t)) return bowlFood(A_WHITE,aD("M-15 -28 Q-7 -36 1 -29 Q-7 -24 -15 -28Z",A_ROSE)+
      aD("M2 -29 Q10 -37 17 -30 Q9 -25 2 -29Z",A_RED)+aR(-4,-33,9,5,2,A_YELLOW)+aC(12,-26,2.6,A_DGREEN)+aC(-12,-25,2.6,A_ORANGE),A_POT);
    if(t==="寿司") return aR(-25,-11,50,8,4,A_WOOD)+
      aR(-20,-22,15,11,5,A_WHITE)+aD("M-21 -21 Q-12 -30 -4 -21 Q-12 -17 -21 -21Z",A_ROSE)+
      aR(-2,-22,15,11,5,A_WHITE)+aD("M-3 -21 Q5 -30 14 -21 Q5 -17 -3 -21Z",A_RED)+
      aR(15,-20,11,9,4,A_YELLOW)+aL("M15 -20 L26 -20",A_GREY,4);
    if(/うどん|ラーメン|そうめん|冷やし中華|フォー|トムヤムクン/.test(t)||t==="そば") return noodleBowl(t);
    if(/お好み焼き/.test(t)) return plateFood("#e8c49a",aE(0,-16,19,10,"#e0b184")+
      aL("M-15 -20 q7 -6 14 0 q7 6 14 0 M-13 -13 q7 -6 14 0 q7 6 13 0",A_CREAM,3)+aC(-8,-22,2.4,A_DGREEN)+aC(7,-17,2.4,A_DGREEN));
    if(/たこ焼き/.test(t)){ var s2=aR(-24,-13,48,10,5,A_WOOD);
      [[-16,-19],[0,-21],[16,-19],[-8,-13],[9,-13]].forEach(function(p){ s2+=aC(p[0],p[1],7.6,"#e0b184"); });
      return s2+aL("M-18 -24 q6 -5 12 0 q6 5 12 0 q6 -5 12 0",A_CREAM,2.8)+aC(-6,-20,2,A_DGREEN)+aC(10,-16,2,A_DGREEN); }
    if(/焼きそば|パスタ/.test(t)){
      var col=/パスタ/.test(t)?"#f0d98c":"#e8c49a";
      return plateFood(col,aL("M-16 -20 q6 -8 12 -2 q6 6 12 0 q5 -5 10 -1 M-14 -13 q6 -7 12 -1 q6 6 12 0",
        /パスタ/.test(t)?"#e8c96b":A_BROWN,3.6)+
        (/パスタ/.test(t)? aC(-9,-24,4.4,A_RED)+aC(8,-25,4.4,A_RED)+leafAt(0,-28,7,3.4,-20,A_DGREEN)
                        : aC(-10,-24,3.4,A_ROSE)+aL("M4 -27 L12 -21",A_DGREEN,3.4)+aC(13,-24,3,A_ORANGE)))+
        aL("M14 -22 L27 -40 M19 -20 L31 -36",A_WOOD2,2.8);
    }
    if(/カレーライス/.test(t)) return plateFood(A_WHITE,aD("M0 -24 A19 11 0 0 1 19 -13 L0 -13Z","#c98a5f")+
      aC(9,-19,3.4,A_ORANGE)+aC(14,-15,3,A_YELLOW)+aC(-10,-18,4.6,A_WHITE)+aC(-4,-22,4,A_WHITE));
    if(/オムライス/.test(t)) return plateFood(A_YELLOW,aE(0,-16,19,10,A_YELLOW)+
      aL("M-12 -20 Q0 -26 12 -20",A_RED,4.4)+aC(-6,-15,2.2,A_WHITE));
    if(/チャーハン/.test(t)) return bowlFood("#f0d9ae",aC(-9,-28,3,A_ORANGE)+aC(2,-30,3,A_DGREEN)+aC(11,-27,3,A_ROSE)+aC(-2,-25,2.6,A_YELLOW),A_TEAL);
    if(/餃子/.test(t)){ var s3=aE(0,-6,27,8,A_WHITE);
      [-15,0,15].forEach(function(x){ s3+=aD("M"+(x-10)+" -12 Q"+x+" -28 "+(x+10)+" -12 Q"+x+" -7 "+(x-10)+" -12Z","#f2e3c2")+
        aL("M"+(x-6)+" -18 q3 -4 6 0 q3 4 6 0","#e0b184",2.4); }); return s3; }
    if(/春巻き/.test(t)) return plateFood("#e8c49a",aR(-20,-24,30,11,5.5,"#e8c49a")+aR(-8,-33,30,11,5.5,"#f0d0a0")+
      aL("M-14 -24 L-12 -14 M2 -33 L4 -23","#d9a86b",2.6)+leafAt(17,-16,8,4,28,A_LEAF));
    if(/酢豚|回鍋肉|青椒肉絲|エビチリ/.test(t)){
      var main=/エビ/.test(t)?A_PEACH:/青椒/.test(t)?A_LEAF:/回鍋/.test(t)?A_MINT:A_RED;
      return plateFood(main,aC(-11,-20,6.6,main)+aC(2,-24,7,main)+aC(13,-18,6.2,main)+
        aL("M-14 -26 L-6 -20 M6 -29 L13 -23",A_DGREEN,3.6)+aC(-2,-17,3,A_ORANGE)+aC(9,-26,2.8,A_YELLOW));
    }
    if(/ハンバーグ|ステーキ|メンチカツ/.test(t)) return plateFood(A_BROWN,
      aE(0,-16,/ステーキ/.test(t)?20:16,/ステーキ/.test(t)?9:11,/メンチ/.test(t)?"#d9a86b":A_BROWN)+
      aL("M-11 -20 Q0 -25 11 -20",/ステーキ/.test(t)?"#a97c50":A_BROWN,4)+
      aC(13,-24,4.6,A_ORANGE)+leafAt(-15,-22,8,4,-28,A_LEAF)+
      (/ハンバーグ/.test(t)? aL("M-8 -25 q8 -5 16 0","#8a5a3a",4.6):""));
    if(/唐揚げ|とんかつ|コロッケ/.test(t)){
      if(/とんかつ/.test(t)) return plateFood("#e0b184",aE(0,-16,19,10,"#e0b184")+
        aL("M-9 -24 L-7 -10 M0 -26 L1 -9 M9 -24 L10 -11","#c98a5f",3)+aE(-16,-22,8,5,A_MINT,-20));
      var s4=aE(0,-6,26,8,A_WHITE);
      if(/コロッケ/.test(t)) return s4+aE(-9,-15,13,8,"#e8c49a",-12)+aE(11,-17,12,7.6,"#e0b184",14)+
        aL("M-16 -19 Q-9 -23 -2 -19 M4 -21 Q11 -25 18 -21","#c98a5f",3)+aE(-18,-22,8,4.6,A_MINT,-20);
      [[-13,-16],[2,-20],[14,-14],[-3,-11]].forEach(function(p){ s4+=aC(p[0],p[1],7.6,"#e0b184")+aC(p[0]-2,p[1]-3,2.4,"#f0d0a0"); });
      return s4+aC(19,-22,4.4,A_YELLOW)+leafAt(-19,-22,8,4,-28,A_LEAF);
    }
    if(/グラタン|ドリア|ラザニア/.test(t)) return aD("M-24 -22 L24 -22 L18 -4 L-18 -4Z",A_WHITE)+
      aE(0,-23,23,7,"#f0d98c")+aC(-9,-26,4.6,"#e8b96b")+aC(7,-27,5,"#e8b96b")+
      (/ラザニア/.test(t)? aL("M-16 -15 L16 -15 M-14 -9 L14 -9",A_RED,3):/ドリア/.test(t)? aL("M-15 -12 Q0 -8 15 -12",A_WHITE,4)+aC(-8,-23,2.6,A_DGREEN):aC(0,-23,2.6,A_DGREEN))+
      aL("M16 -26 L28 -40",A_GREY,3.4);
    if(/ピザ/.test(t)) return aC(0,-24,23,"#f0d0a0")+aC(0,-24,18.6,"#f6e3a1")+
      aC(-9,-32,4.6,A_RED)+aC(9,-33,4.6,A_RED)+aC(0,-18,4.6,A_RED)+aC(-13,-18,3.4,A_DGREEN)+aC(13,-19,3.4,A_DGREEN)+
      aL("M0 -47 L0 -24 M-20 -35 L20 -14 M20 -35 L-20 -14","#e0b184",2.4);
    if(/サンドイッチ/.test(t)) return plateFood(A_CREAM,aP("-20,-10 -20,-30 2,-10",A_CREAM)+aP("-20,-15 0,-15 -20,-30",A_MINT)+
      aP("4,-10 4,-30 24,-10",A_CREAM)+aP("4,-15 22,-15 4,-30",A_ROSE)+aL("M-20 -30 L2 -10 M4 -30 L24 -10","#e0b184",3));
    if(/ハンバーガー/.test(t)) return aD("M-19 -30 Q0 -52 19 -30Z","#f0d0a0")+aC(-8,-40,1.9,A_WHITE)+aC(5,-44,1.9,A_WHITE)+
      aD("M-21 -29 Q-14 -22 -7 -29 Q0 -22 7 -29 Q14 -22 21 -29 L21 -24 L-21 -24Z",A_LEAF)+
      aR(-19,-24,38,8,4,A_BROWN)+aP("-16,-17 16,-17 8,-10 -8,-10",A_YELLOW)+aD("M-19 -12 L19 -12 Q17 0 0 0 Q-17 0 -19 -12Z","#f0d0a0");
    if(/ホットドッグ/.test(t)) return aD("M-24 -24 Q-24 -36 -10 -35 L16 -33 Q27 -32 26 -22 Q25 -10 10 -11 L-12 -12 Q-24 -13 -24 -24Z","#f0d0a0")+
      aL("M-19 -27 Q0 -33 20 -26",A_RED,7)+aL("M-16 -29 q6 -5 12 0 q6 5 12 0 q5 -4 10 -1",A_YELLOW,2.8);
    if(/タコス/.test(t)) return aD("M-22 -8 A23 23 0 0 1 22 -8Z","#f0d98c")+
      aC(-13,-29,5.6,A_LEAF)+aC(0,-34,6,A_MINT)+aC(13,-29,5.6,A_LEAF)+aC(-6,-31,3.4,A_RED)+aC(7,-32,3.4,A_RED)+
      aL("M-22 -8 L22 -8","#e8b96b",3.4);
    if(/ケバブ/.test(t)) return aL("M-20 2 L18 -50",A_WOOD2,3.6)+aE(-8,-18,10,8,"#c98a5f",32)+aE(1,-30,10,8,"#b08256",32)+aE(10,-42,9,7.6,"#c98a5f",32)+aC(-14,-26,4.6,A_LEAF)+aC(6,-20,4.4,A_RED);
    if(/ブリトー/.test(t)) return aD("M-22 -14 Q-24 -30 -8 -34 L14 -36 Q26 -35 25 -24 Q24 -12 8 -11 L-10 -10 Q-20 -10 -22 -14Z",A_CREAM)+
      aL("M-14 -33 Q-8 -22 -13 -12 M4 -35 Q9 -24 4 -12","#e8d9b8",3)+aC(20,-28,4.6,A_LEAF)+aC(23,-20,3.6,A_RED);
    if(/サラダ/.test(t)) return bowlFood(A_MINT,leafAt(-11,-30,10,5.6,-30)+leafAt(9,-31,10,5.6,28,A_LEAF)+
      aC(-4,-28,4.6,A_RED)+aC(11,-26,4,A_YELLOW)+aE(0,-33,7,4.4,A_WHITE),A_TEAL);
    if(/スープ|シチュー|ポトフ|ミネストローネ|クラムチャウダー/.test(t)){
      var col2=/ミネストローネ/.test(t)?A_RED:/シチュー|クラム/.test(t)?A_CREAM:"#f0d9ae";
      return aL("M15 -24 Q27 -22 25 -13 Q23 -5 15 -6",c,4.6)+
        aD("M-17 -30 L17 -30 L14 -3 Q0 1 -14 -3Z",c)+aE(0,-30,17,5,col2)+
        aC(-7,-31,3.2,A_ORANGE)+aC(6,-32,3,A_DGREEN)+steam(-6,-38)+steam(6,-38)+
        (/ポトフ/.test(t)? aR(-12,-34,8,7,2.4,A_YELLOW)+aR(4,-35,8,7,2.4,A_MINT):/クラム/.test(t)? aD("M-13 -33 Q-7 -39 -2 -33 Q-7 -29 -13 -33Z",A_SAND)+aD("M4 -34 Q10 -40 15 -34 Q9 -30 4 -34Z",A_SAND):/マグ/.test(t)? aHeart(0,-17,1,A_WHITE):"");
    }
    if(/パエリア/.test(t)) return aE(0,-12,27,11,A_GREY)+aE(0,-14,24,9,"#f0d98c")+
      aD("M-14 -22 Q-5 -28 -2 -20 Q-8 -16 -14 -22Z",A_PEACH)+aD("M8 -24 Q17 -26 17 -18 Q11 -15 8 -24Z",A_PEACH)+
      aC(0,-16,4,A_RED)+aC(-16,-14,3.4,A_DGREEN)+aC(15,-12,3.4,A_YELLOW)+aL("M-27 -14 L-34 -18 M27 -14 L34 -18",A_GREY,3.6);
    if(/リゾット|ニョッキ/.test(t)) return plateFood(A_CREAM,
      /ニョッキ/.test(t)? aE(-11,-18,7,5,A_CREAM,-18)+aE(2,-22,7,5,"#f6ecd6",14)+aE(13,-16,7,5,A_CREAM,-10)+
        aC(-4,-26,3.4,A_RED)+leafAt(8,-27,7,3.4,24,A_DGREEN)
      : aC(-8,-20,4,A_WHITE)+aC(6,-23,4.4,A_WHITE)+aC(0,-15,3.4,"#f2e3c2")+aC(11,-17,3,A_DGREEN));
    if(/キッシュ|タルト/.test(t)) return aP("-22,-8 22,-8 8,-34 -14,-28","#f0d0a0")+
      aP("-14,-28 8,-34 20,-12 -18,-12","#f6e3a1")+
      (/タルト/.test(t)? aC(-6,-24,4.6,A_RED)+aC(6,-26,4.4,A_YELLOW)+aC(12,-18,4,A_PURPLE)
                       : aC(-6,-24,3.6,A_DGREEN)+aC(7,-25,3.4,A_ORANGE)+aC(2,-17,3,A_ROSE));
    if(/ビビンバ/.test(t)) return bowlFood(A_WHITE,aP("-19,-27 0,-33 0,-24 -16,-21",A_ORANGE)+
      aP("0,-33 18,-27 15,-21 0,-24",A_LEAF)+aP("-16,-21 15,-21 8,-16 -9,-16",A_BROWN)+
      aC(0,-27,5.6,A_WHITE)+aC(0,-27,2.8,A_YELLOW),A_GREY);
    return null;
  }
  function sweetTitle(t,c){
    if(/食パン/.test(t)) return aD("M-20 -4 L-20 -26 Q-20 -42 -6 -42 L6 -42 Q20 -42 20 -26 L20 -4Z","#f0d0a0")+
      aD("M-15 -8 L-15 -25 Q-15 -37 -5 -37 L5 -37 Q15 -37 15 -25 L15 -8Z",A_CREAM);
    if(/クロワッサン/.test(t)) return aD("M-26 -14 Q-28 -30 -12 -31 Q0 -38 12 -31 Q28 -30 26 -14 Q14 -20 6 -13 Q0 -8 -6 -13 Q-14 -20 -26 -14Z","#e8b96b")+
      aL("M-12 -30 Q-8 -20 -12 -14 M12 -30 Q8 -20 12 -14 M0 -34 L0 -13","#d9a86b",2.8);
    if(/バゲット/.test(t)) return '<g transform="rotate(-24)">'+aR(-30,-30,60,17,8.5,"#e8c49a")+
      aL("M-18 -28 L-12 -17 M-2 -28 L4 -17 M14 -28 L20 -17","#d9a86b",3.4)+'</g>';
    if(/メロンパン/.test(t)) return aD("M-21 -6 A21 19 0 0 1 21 -6Z","#f0d98c")+
      aL("M-14 -20 L14 -8 M14 -20 L-14 -8 M-7 -25 L7 -6 M7 -25 L-7 -6","#e0b96b",2.6);
    if(/あんぱん|カレーパン/.test(t)) return aE(0,-16,20,15,/カレー/.test(t)?"#e0b184":"#f0d0a0")+
      (/カレー/.test(t)? aC(-8,-22,2,A_WHITE)+aC(6,-26,2,A_WHITE)+aC(10,-15,2,A_WHITE)
                       : aC(0,-31,3.4,A_GREY)+aC(-9,-24,1.8,A_WHITE)+aC(8,-22,1.8,A_WHITE));
    if(/シナモンロール/.test(t)) return aC(0,-20,19,"#f0d0a0")+'<circle cx="0" cy="-20" r="12" fill="none" stroke="#b08256" stroke-width="4"/>'+
      '<circle cx="0" cy="-20" r="5" fill="none" stroke="#b08256" stroke-width="3.6"/>'+aC(-12,-32,3.4,A_WHITE)+aC(11,-30,3,A_WHITE);
    if(/ベーグル|ドーナツ/.test(t)){
      var icing=/ドーナツ/.test(t)?A_ROSE:"#f0d0a0";
      return aC(0,-20,20,icing)+aC(0,-20,8,A_CREAM)+
        (/ドーナツ/.test(t)? aL("M-14 -30 l5 3 M2 -36 l4 4 M13 -27 l-5 3 M-8 -12 l5 -3",A_WHITE,2.8)
                           : aC(-11,-31,1.9,A_BROWN)+aC(10,-30,1.9,A_BROWN)+aC(0,-37,1.9,A_BROWN));
    }
    if(/マフィン|カップケーキ/.test(t)) return aP("-15,-22 15,-22 11,0 -11,0",c)+
      aL("M-8 -21 L-6 -3 M0 -22 L0 -2 M8 -21 L6 -3",A_WHITE,2.8)+
      aC(-10,-27,8,"#f0d0a0")+aC(9,-28,8.6,"#f0d0a0")+aC(0,-34,9.6,"#e8c49a")+aC(0,-43,4.6,A_RED);
    if(/スコーン/.test(t)) return aD("M-19 -6 Q-21 -28 -6 -32 L10 -34 Q21 -30 19 -12 Q10 -4 -4 -5Z","#f0d0a0")+
      aL("M-16 -18 Q0 -24 17 -19","#d9a86b",3.4)+aC(2,-36,4.6,A_ROSE);
    if(/パンケーキ/.test(t)) return aE(0,-5,25,7,A_WHITE)+aE(0,-13,19,7,"#f0d0a0")+aE(0,-21,17,6.6,"#f6dcb4")+
      aE(0,-29,15,6,"#f0d0a0")+aR(-5,-39,11,8,2.4,A_YELLOW)+aL("M-10 -27 Q-6 -18 -9 -13 M9 -28 Q13 -20 10 -14","#d9a86b",3.4);
    if(/ワッフル/.test(t)) return aR(-20,-40,40,38,9,"#f0c98f")+
      aL("M-7 -40 L-7 -3 M7 -40 L7 -3 M-20 -27 L20 -27 M-20 -14 L20 -14","#d9a86b",3.4)+aR(-5,-47,11,8,2.4,A_YELLOW);
    if(/クレープ/.test(t)) return aP("-16,-38 16,-38 0,2","#f6dcb4")+aL("M-16 -38 Q0 -30 16 -38","#e8c49a",4)+
      aC(-8,-42,7,A_WHITE)+aC(7,-43,7.6,A_WHITE)+aC(0,-48,5,A_RED)+aC(-11,-40,3.4,A_ROSE);
    if(/ショートケーキ|チーズケーキ/.test(t)) return aE(0,-5,25,7,A_WHITE)+
      aP("-18,-8 16,-8 16,-28 -18,-18",/チーズ/.test(t)?"#f6e3a1":A_WHITE)+
      aP("-18,-18 16,-28 16,-33 -18,-23",/チーズ/.test(t)?"#e8c96b":A_ROSE)+
      aC(8,-37,5.4,A_RED)+leafAt(14,-40,6,3,30,A_DGREEN);
    if(/モンブラン/.test(t)) return aE(0,-5,24,7,A_WHITE)+aD("M-17 -8 Q-15 -34 0 -38 Q15 -34 17 -8Z","#e0b184")+
      aL("M-13 -14 Q0 -20 13 -14 M-11 -23 Q0 -29 11 -23 M-7 -31 Q0 -35 7 -31","#b08256",3)+aC(0,-41,5.4,A_BROWN);
    if(/プリン/.test(t)) return aE(0,-5,24,7,A_WHITE)+aD("M-15 -8 L-12 -30 Q0 -35 12 -30 L15 -8Z","#f6dcb4")+
      aE(0,-31,12,4.6,"#c98a5f")+aC(0,-38,4.6,A_RED);
    if(/ゼリー/.test(t)) return aE(0,-5,23,7,A_WHITE)+aD("M-16 -8 A16 18 0 0 1 16 -8Z",A_ROSE)+
      aC(-6,-22,3.4,A_WHITE)+aC(7,-16,2.8,A_WHITE)+aC(0,-32,4.4,A_RED)+leafAt(7,-34,6,3,28,A_DGREEN);
    if(/アイスクリーム/.test(t)) return aP("-13,-24 13,-24 0,2","#e0b184")+
      aL("M-9 -18 L7 -8 M9 -18 L-7 -8","#c98a5f",2.4)+aC(-9,-32,10,A_PINK)+aC(9,-33,10,A_MINT)+aC(0,-43,10.6,A_WHITE)+aC(0,-54,4,A_RED);
    if(/かき氷/.test(t)) return aD("M-19 -18 L19 -18 L13 0 L-13 0Z",A_SKY)+
      aD("M-18 -18 Q-14 -44 0 -46 Q14 -44 18 -18Z",A_WHITE)+aD("M-12 -34 Q0 -42 12 -34 Q8 -24 0 -27 Q-8 -24 -12 -34Z",A_ROSE)+
      aL("M10 -40 L20 -56",A_RED,4)+aC(0,-49,4,A_RED);
    if(/たい焼き/.test(t)) return aP("14,-24 28,-36 27,-12", "#e8b96b")+
      aE(-2,-24,19,13,"#f0c98f")+aL("M-12 -34 Q-4 -24 -12 -14 M0 -36 Q8 -24 0 -12","#d9a86b",2.8)+eye(-13,-27)+smile(-15,-21);
    if(/どら焼き/.test(t)) return aE(0,-10,20,9,"#e0b184")+aE(0,-19,20,9,"#f0c98f")+aE(0,-14.5,19,4.6,A_BROWN);
    if(/大福/.test(t)) return aE(0,-15,19,15,A_WHITE)+aC(0,-31,4.6,A_ROSE)+aC(-7,-22,3,"#f2e3ec")+aE(0,-4,22,5,A_MINT);
    if(/団子/.test(t)) return aL("M0 2 L0 -52",A_WOOD2,3.4)+aC(0,-14,10,A_MINT)+aC(0,-30,10,A_WHITE)+aC(0,-46,10,A_ROSE);
    if(/ようかん/.test(t)) return aE(0,-5,25,7,A_WHITE)+aR(-19,-26,24,20,4,"#a97c7c")+aR(3,-22,15,16,4,"#c98b8b")+
      aL("M-19 -20 L5 -20","#8a6a6a",3);
    if(/カステラ/.test(t)) return aR(-21,-30,42,26,5,"#f0c98f")+aR(-21,-30,42,8,4,"#d9a86b")+
      aL("M-7 -22 L-7 -5 M7 -22 L7 -5","#e8b96b",3);
    if(/クッキー/.test(t)) return aC(-9,-16,14,"#e8c49a")+aC(11,-24,13,"#f0d0a0")+
      aC(-13,-20,2.4,A_BROWN)+aC(-4,-12,2.2,A_BROWN)+aC(7,-28,2.4,A_BROWN)+aC(15,-19,2.2,A_BROWN);
    if(/マカロン/.test(t)) return aE(-10,-14,14,8,A_PINK)+aE(-10,-18,14,5,A_WHITE)+aE(-10,-23,14,8,A_ROSE)+
      aE(12,-26,13,7.6,A_MINT)+aE(12,-30,13,4.6,A_WHITE)+aE(12,-35,13,7.6,A_TEAL);
    if(/キャンディ/.test(t)) return aP("-12,-24 -27,-34 -25,-14",A_SKY)+aP("12,-24 27,-34 25,-14",A_SKY)+
      aC(0,-24,14,A_ROSE)+aL("M-9 -34 Q0 -24 -9 -14 M9 -34 Q0 -24 9 -14",A_WHITE,3.6);
    if(/チョコレート/.test(t)) return aR(-17,-42,34,42,5,"#a97c6b")+
      aL("M0 -42 L0 0 M-17 -28 L17 -28 M-17 -14 L17 -14","#8a5f4f",3.4)+aP("17,-14 30,-22 30,-2 17,0","#c98b8b");
    if(/ポップコーン/.test(t)) return aP("-16,-30 16,-30 12,0 -12,0",A_RED)+aL("M-6 -30 L-4 0 M6 -30 L4 0",A_WHITE,5)+
      aC(-13,-36,8,A_CREAM)+aC(0,-42,9,A_WHITE)+aC(13,-36,8,A_CREAM)+aC(-5,-33,6.4,"#f6e3a1")+aC(7,-33,6.4,"#f6e3a1");
    if(/ポテトチップス/.test(t)) return aR(-17,-44,34,44,7,A_YELLOW)+aR(-17,-44,34,9,4,A_ORANGE)+
      aC(0,-22,10,A_WHITE)+aE(0,-22,7,4.6,"#f0d98c",-18)+aL("M-11 -8 L11 -8",A_ORANGE,3.4);
    if(/せんべい/.test(t)) return aC(-8,-18,16,"#e8c49a")+aC(12,-28,13,"#f0d0a0")+
      aC(-13,-24,2,A_BROWN)+aC(-3,-13,2,A_BROWN)+aC(9,-32,1.9,A_BROWN)+aL("M-20 -30 Q-8 -36 4 -30","#d9a86b",2.6);
    if(/あられ/.test(t)) return bowlFood(A_WHITE,aC(-10,-28,5,A_ROSE)+aC(0,-31,5.4,A_YELLOW)+aC(10,-28,5,A_MINT)+
      aC(-5,-24,4.6,A_WHITE)+aC(6,-24,4.6,A_PEACH),A_TEAL);
    if(/プリッツェル/.test(t)) return '<path d="M0 -8 C-24 -8 -26 -34 -12 -38 C-2 -41 0 -30 0 -24 C0 -30 2 -41 12 -38 C26 -34 24 -8 0 -8Z" fill="none" stroke="#d9a86b" stroke-width="8"/>'+
      aC(-13,-30,2,A_WHITE)+aC(12,-31,2,A_WHITE)+aC(0,-13,2,A_WHITE);
    if(/チュロス/.test(t)) return aR(-16,-34,34,34,6,A_ROSE)+aL("M-13 -34 L-18 -56 M-3 -34 L-3 -60 M7 -34 L12 -57 M15 -34 L22 -52","#e8c49a",8)+
      aL("M-15 -48 l6 3 M-5 -52 l6 3 M9 -49 l6 3",A_WHITE,2.6);
    if(/エクレア/.test(t)) return aR(-24,-28,48,17,8.5,"#f0d0a0")+aD("M-24 -24 Q-24 -36 -10 -35 L14 -35 Q24 -34 24 -25 Q14 -20 6 -26 Q-2 -19 -10 -26 Q-18 -19 -24 -24Z","#a97c6b");
    if(/パフェ|ヨーグルトパフェ/.test(t)) return aP("-14,-38 14,-38 7,-10 -7,-10","#dcefe8")+
      aD("M-13 -36 L13 -36 L10 -24 L-10 -24Z",A_ROSE)+aD("M-10 -24 L10 -24 L8 -14 L-8 -14Z",A_WHITE)+
      aL("M0 -10 L0 -3 M-10 -2 L10 -2",A_GREY,3.4)+aC(-8,-43,8,A_WHITE)+aC(8,-44,8.4,A_PINK)+aC(0,-52,4.6,A_RED)+
      aL("M12 -40 L22 -56",A_SKY,4)+(/ヨーグルト/.test(t)?aC(-13,-30,4,A_RED)+aC(13,-28,4,A_BLUE):"");
    if(/誕生日ケーキ/.test(t)) return birthdayCakeShape(/ろうそく/.test(t));
    return null;
  }
  function birthdayCakeShape(candleOnly){
    var s=aE(0,-4,26,7,A_WHITE)+aR(-20,-26,40,22,5,A_WHITE)+aD("M-20 -26 Q-13 -18 -7 -25 Q0 -17 7 -25 Q13 -18 20 -26 L20 -31 L-20 -31Z",A_ROSE)+
      aC(-13,-35,4.6,A_RED)+aC(0,-37,5,A_RED)+aC(13,-35,4.6,A_RED);
    if(candleOnly) s+=aR(-2,-52,4.6,15,2.3,A_SKY)+aD("M0 -62 Q6 -54 0 -50 Q-6 -54 0 -62Z",A_YELLOW);
    return s;
  }
  function drinkTitle(t,c){
    if(t==="水筒") return aR(-6,-54,12,9,3.4,A_TEAL)+aL("M-11 -40 Q0 -58 11 -40",A_BROWN,3.4)+aD("M-12 -45 L12 -45 L13 -4 Q13 0 8 0 L-8 0 Q-13 0 -13 -4Z",c)+aR(-13,-30,26,14,4,A_WHITE)+aC(0,-23,4.4,A_SKY);
    if(/コーヒーカップ|笑顔マグカップ|マグカップ|スープマグ|ホットミルクマグ/.test(t))
      return aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",c,4.6)+aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",c)+
        aE(0,-30,14,4.2,/ミルク/.test(t)?A_WHITE:"#a97c6b")+steam(-5,-38)+steam(6,-38)+
        (/笑顔/.test(t)? eye(-5,-18)+eye(5,-18)+smile(0,-14) : aHeart(0,-17,.85,A_WHITE));
    if(/紅茶ポット|ティーポット|急須/.test(t)) return teapotShape(c);
    if(/抹茶茶碗/.test(t)) return bowlFood(A_LEAF,aL("M-11 -28 q6 -5 12 0 q6 5 11 0","#b5c99b",3.4),A_GREY)+steam(0,-36);
    if(/ほうじ茶/.test(t)) return aD("M-12 -30 L12 -30 L10 -3 Q0 1 -10 -3Z",A_TEAL)+aE(0,-30,12,4,"#c98a5f")+steam(-4,-38)+steam(6,-38);
    if(/グラス|ジュース|レモネード|スムージー|タピオカ|ソーダフロート/.test(t)){
      var col=/オレンジ/.test(t)?A_ORANGE:/レモネード/.test(t)?"#f6e3a1":/スムージー/.test(t)?A_ROSE:
              /タピオカ/.test(t)?"#e8c9a8":/ソーダ/.test(t)?A_SKY:/麦茶/.test(t)?"#e0b96b":A_SKY;
      var s=aP("-13,-42 13,-42 10,0 -10,0","#dcefe8")+aP("-12,-36 12,-36 10,-2 -10,-2",col)+
        aL("M6 -38 L15 -56",A_ROSE,4.4);
      if(/タピオカ/.test(t)) s+=aC(-6,-7,3.2,A_BROWN)+aC(2,-5,3.2,A_BROWN)+aC(7,-9,3,A_BROWN)+aL("M6 -38 L13 -58",A_TEAL,6);
      if(/ソーダフロート/.test(t)) s+=aC(0,-46,10,A_WHITE)+aC(0,-56,4,A_RED);
      if(/レモネード|オレンジ/.test(t)) s+=aC(11,-40,6.4,A_YELLOW)+aC(11,-40,3.4,A_CREAM);
      if(/スムージー/.test(t)) s+=aC(-8,-45,5,A_RED)+leafAt(6,-47,7,3.4,28,A_DGREEN);
      return s;
    }
    if(t==="ヨーグルト") return aP("-15,-36 15,-36 11,-2 -11,-2",A_WHITE)+aR(-16,-42,32,8,4,A_SKY)+aE(0,-36,15,4.4,A_CREAM)+aC(-6,-24,4.6,A_RED)+aC(7,-18,4,A_BLUE);
    if(/牛乳瓶/.test(t)) return aR(-7,-52,14,8,3,A_RED)+
      aD("M-7 -45 L7 -45 L12 -34 L12 -3 Q12 0 8 0 L-8 0 Q-12 0 -12 -3 L-12 -34Z",A_WHITE)+
      aR(-12,-28,24,14,3,A_SKY)+aC(0,-21,4.4,A_WHITE);
    if(/ホットチョコレート/.test(t)) return aL("M13 -24 Q26 -22 24 -13 Q22 -4 13 -6",A_ROSE,4.6)+
      aD("M-14 -30 L14 -30 L12 -3 Q0 1 -12 -3Z",A_ROSE)+aE(0,-31,13,4.6,A_WHITE)+aC(-6,-34,4.6,A_WHITE)+aC(6,-35,5,A_WHITE)+aC(0,-38,3.4,A_RED);
    if(/ワイングラス/.test(t)) return aD("M-14 -48 L14 -48 Q13 -26 0 -24 Q-13 -26 -14 -48Z","#dcefe8")+
      aD("M-12 -40 L12 -40 Q11 -28 0 -26 Q-11 -28 -12 -40Z","#c98b9b")+
      aL("M0 -24 L0 -4 M-11 -2 L11 -2",A_GREY,3.4);
    if(/ビールジョッキ/.test(t)) return aL("M14 -30 Q28 -28 26 -16 Q24 -5 14 -7",A_GREY,5)+
      aR(-15,-38,30,38,5,"#f0c96b")+aL("M-7 -34 L-7 -6 M2 -34 L2 -6",A_WHITE,3.4)+
      aC(-10,-42,7,A_WHITE)+aC(1,-46,8,A_WHITE)+aC(11,-42,7,A_WHITE);
    if(/徳利/.test(t)) return aD("M-5 -52 L5 -52 L7 -42 Q17 -34 16 -18 Q15 -2 0 -2 Q-15 -2 -16 -18 Q-17 -34 -7 -42Z",A_TEAL)+
      aL("M-14 -24 Q0 -18 14 -24",A_WHITE,3.4)+petals(0,-33,6,A_WHITE,A_YELLOW,5);
    if(/おちょこ/.test(t)) return aD("M-16 -26 L16 -26 L11 -6 Q0 -2 -11 -6Z",A_WHITE)+aE(0,-26,16,4.6,"#dcefe8")+
      aC(0,-16,4.4,A_BLUE)+aE(14,-8,10,6,A_TEAL)+aE(14,-10,6,3.6,A_WHITE);
    if(/やかん|電気ケトル/.test(t)) return aL("M-14 -20 L-27 -32",A_GREY,6)+aC(-28,-33,4.6,A_GREY)+
      aL("M-10 -38 Q0 -52 12 -40",A_GREY,4.4)+aD("M-17 -36 L17 -36 L20 -6 Q20 0 13 0 L-13 0 Q-20 0 -20 -6Z",c)+
      aC(0,-38,4,A_BROWN)+aC(10,-18,3.4,A_RED)+(/電気/.test(t)?aR(-19,-4,38,5,2.5,A_GREY)+aL("M17 -30 Q27 -24 20 -12",A_GREY,4):"");
    if(/チーズ$/.test(t)) return aP("-24,-6 20,-20 24,-4 -16,2",A_YELLOW)+aP("-24,-6 -16,2 -16,-12 -24,-18", "#f6e3a1")+
      aC(-6,-13,4,"#e8c96b")+aC(9,-12,3.2,"#e8c96b")+aC(15,-17,2.6,"#e8c96b");
    if(/ハム|ベーコン|ソーセージ/.test(t)){
      if(/ソーセージ/.test(t)) return plateFood(A_ROSE,aL("M-18 -18 Q0 -28 18 -17",A_ROSE,10)+
        aL("M-14 -22 L-11 -15 M0 -25 L2 -17 M13 -22 L15 -15",A_WHITE,2.6));
      if(/ベーコン/.test(t)) return plateFood(A_ROSE,aD("M-22 -14 Q-11 -22 0 -14 Q11 -6 22 -14 L22 -6 Q11 2 0 -6 Q-11 -14 -22 -6Z",A_ROSE)+
        aD("M-22 -24 Q-11 -32 0 -24 Q11 -16 22 -24 L22 -17 Q11 -9 0 -17 Q-11 -25 -22 -17Z","#e3a7b8")+
        aL("M-20 -19 Q0 -27 20 -19",A_WHITE,3));
      return aE(0,-18,19,15,A_ROSE)+aE(0,-18,13,10,"#eec0cc")+aC(-5,-21,3,A_WHITE)+aC(7,-15,2.6,A_WHITE);
    }
    if(/目玉焼き/.test(t)) return plateFood(A_WHITE,aE(-4,-16,16,9,A_WHITE)+aE(10,-13,11,7,A_WHITE)+aC(-2,-17,6.4,A_YELLOW)+aC(-4,-19,2.2,A_WHITE));
    if(/ゆで卵/.test(t)) return aE(-11,-16,11,14,A_WHITE)+aE(12,-14,11,13,A_WHITE)+
      aE(12,-14,7,8.6,A_CREAM)+aC(12,-14,4.4,A_YELLOW);
    if(/オムレツ/.test(t)) return plateFood(A_YELLOW,aE(0,-16,20,10,A_YELLOW)+aL("M-13 -20 Q0 -26 13 -20","#e8b96b",3.6)+aC(15,-24,3.6,A_RED));
    if(/バター/.test(t)) return aE(0,-5,24,7,A_WHITE)+aR(-17,-24,34,17,4,"#f6e3a1")+aP("-17,-24 17,-24 11,-31 -11,-31",A_YELLOW)+
      aR(-4,-38,12,8,2.4,A_YELLOW);
    if(/ジャム瓶|ピクルス瓶/.test(t)) return aR(-14,-36,28,36,7,/ピクルス/.test(t)?"#c9d8a8":A_ROSE)+
      aR(-15,-43,30,9,4,A_GOLD)+aR(-10,-27,20,15,4,A_WHITE)+
      (/ピクルス/.test(t)? aR(-7,-25,6,11,3,A_DGREEN)+aR(2,-25,6,11,3,A_LEAF)
                         : aC(0,-20,5,A_RED)+leafAt(6,-25,6,3,28,A_DGREEN));
    if(/オリーブオイル/.test(t)) return aR(-4,-54,8,9,3,A_GOLD)+aD("M-4 -46 L4 -46 L10 -36 L10 -3 Q10 0 6 0 L-6 0 Q-10 0 -10 -3 L-10 -36Z","#b5c99b")+
      aR(-10,-30,20,16,3,A_CREAM)+aC(-3,-22,3.6,A_DGREEN)+aC(4,-20,3.2,A_DEEP)+leafAt(0,-27,6,3,-24);
    if(/ナッツの器|ドライフルーツ|グラノーラ|シリアル/.test(t))
      return bowlFood("#e8c9a8",aE(-9,-28,6,4,"#d9a86b",-24)+aE(3,-31,6.4,4.4,"#c98a5f",18)+
        aC(12,-27,3.6,/ドライ/.test(t)?A_ROSE:A_BROWN)+aC(-2,-25,3.2,A_YELLOW)+(/シリアル/.test(t)?aC(-13,-31,3.4,"#f0d98c")+aC(5,-34,3.4,"#f0d98c"):/グラノーラ/.test(t)?aC(-13,-30,3.2,A_RED)+aC(13,-32,3,A_BLUE):aE(0,-33,6,3.6,"#d9a86b",-20)),c);
    if(/おにぎり/.test(t)&&!/弁当/.test(t)) return aP("0,-44 22,-6 -22,-6",A_WHITE)+
      aR(-9,-20,18,15,3,A_GREY)+aC(-8,-32,2.4,A_WHITE);
    return null;
  }
  function teapotShape(c){
    return aL("M15 -20 Q30 -20 28 -9 Q26 0 15 -3",c,5.4)+aP("-15,-18 -30,-29 -26,-11",c)+
      aE(0,-15,18,15,c)+aC(0,-32,4,A_BROWN)+aL("M-11 -24 Q0 -19 11 -24",A_WHITE,3)+steam(-24,-36);
  }
  function foodTitle(t,c){
    if(/ホットチョコレート/.test(t)) return drinkTitle(t,c);
    return fruitTitle(t,c)||dishTitle(t,c)||sweetTitle(t,c)||drinkTitle(t,c);
  }
  /* ---- movement ---- */
  function carShape(t,c){
    var body=c, s="";
    if(/バス/.test(t)&&!/バス停/.test(t)) s=aR(-27,-38,54,30,8,body)+aR(-22,-34,11,12,3,"#cfe8ef")+aR(-8,-34,11,12,3,"#cfe8ef")+
      aR(6,-34,11,12,3,"#cfe8ef")+aR(19,-34,7,12,3,"#cfe8ef")+aL("M-27 -16 L27 -16",A_WHITE,3.4);
    else if(/トラック|宅配/.test(t)) s=aR(-27,-40,34,32,4,A_WHITE)+aL("M-27 -30 L7 -30",c,4)+
      aD("M9 -28 L20 -28 Q27 -27 27 -18 L27 -8 L9 -8Z",body)+aR(13,-25,10,9,2.6,"#cfe8ef");
    else if(/クレーン車|ショベルカー|ブルドーザー|トラクター/.test(t)){
      if(/トラクター/.test(t)) s=aR(-24,-34,26,18,5,body)+aR(-18,-48,16,16,4,"#cfe8ef")+
        aD("M2 -20 L24 -16 L24 -8 L2 -8Z",body)+aC(-15,-9,11,A_GREY)+aC(-15,-9,5,A_WHITE)+aC(17,-7,7,A_GREY)+aC(17,-7,3.2,A_WHITE);
      else s=aR(-22,-20,40,13,6,A_GREY)+aC(-13,-13,4.6,A_WHITE)+aC(0,-13,4.6,A_WHITE)+aC(12,-13,4.6,A_WHITE)+
        aR(-16,-38,22,19,4,body)+aR(-12,-35,13,11,3,"#cfe8ef")+
        (/クレーン/.test(t)? aL("M2 -36 L26 -54",A_GOLD,5)+aL("M26 -54 L26 -38",A_GREY,2.6)+aR(21,-38,10,8,2,A_WOOD)
         :/ショベル/.test(t)? aL("M4 -34 L20 -46 L28 -34",A_GOLD,6)+aD("M22 -34 L34 -30 L29 -19 L21 -24Z",A_GREY)
         : aP("18,-26 30,-22 30,-4 18,-8",A_GOLD));
      return s;
    }
    else if(/キャンピングカー|キッチンカー|移動図書館|移動販売|キッチントレーラー/.test(t)){
      s=aR(-27,-40,42,32,7,A_WHITE)+aD("M15 -28 L23 -28 Q28 -27 28 -18 L28 -8 L15 -8Z",body)+
        aR(-22,-34,15,12,3,"#cfe8ef")+aR(-3,-34,12,24,3,c);
      if(/キッチン/.test(t)) s+=aP("-25,-40 8,-40 12,-32 -21,-32",A_ROSE)+aR(-20,-30,22,10,3,"#fdf3d8")+aC(-14,-25,3,A_ORANGE)+aC(-5,-25,3,A_LEAF);
      if(/図書館/.test(t)) s+=aR(-21,-30,6,16,2,A_RED)+aR(-14,-30,6,16,2,A_BLUE)+aR(-7,-30,6,16,2,A_YELLOW);
      if(/販売/.test(t)) s+=aP("-25,-40 8,-40 12,-32 -21,-32",A_TEAL)+aC(-15,-25,3.6,A_RED)+aC(-6,-25,3.6,A_YELLOW)+aC(2,-25,3.6,A_LEAF);
      if(/キャンピング/.test(t)) s+=aL("M-24 -44 L10 -44",A_GREY,3.4)+aC(-14,-25,3,A_GOLD);
      if(/トレーラー/.test(t)) s+=aL("M28 -14 L38 -8",A_GREY,3.6)+aC(-18,-4,4,A_GREY);
    }
    else {
      var col=/消防/.test(t)?A_RED:/救急|パトカー/.test(t)?A_WHITE:/タクシー/.test(t)?A_YELLOW:body;
      s=aD("M-27 -8 L-27 -18 Q-27 -24 -19 -25 L-12 -38 Q-10 -42 -4 -42 L12 -42 Q17 -42 20 -36 L25 -25 Q28 -23 28 -17 L28 -8Z",col)+
        aD("M-10 -37 L-4 -37 L-4 -26 L-15 -26Z","#cfe8ef")+aD("M0 -37 L11 -37 L16 -26 L0 -26Z","#cfe8ef");
      if(/オープンカー/.test(t)) s=aD("M-27 -8 L-27 -20 Q-20 -26 -8 -25 L16 -25 Q27 -24 28 -16 L28 -8Z",col)+
        aC(-8,-30,6,A_PEACH)+aD("M-14 -25 Q-8 -33 -2 -25Z",A_BLUE)+aP("14,-25 22,-36 25,-24","#cfe8ef");
      if(/タクシー/.test(t)) s+=aR(-6,-50,13,8,3,A_WHITE)+aC(0,-46,2.6,A_GOLD);
      if(/救急/.test(t)) s+=aL("M-2 -20 L-2 -11 M-6 -15.5 L3 -15.5",A_RED,4.4);
      if(/消防/.test(t)) s+=aL("M-20 -44 L18 -50 M-18 -39 L20 -45",A_GREY,3.4)+aL("M-12 -43 L-10 -38 M0 -45 L2 -40 M12 -46 L14 -41",A_GREY,2.6)+aC(20,-20,3.4,A_YELLOW);
      if(/パトカー/.test(t)) s+=aR(-9,-50,8,7,3,A_RED)+aR(0,-50,8,7,3,A_BLUE)+aL("M-27 -15 L28 -15",A_NAVY,5);
      if(/ごみ収集/.test(t)) s=aR(-27,-38,36,30,6,A_TEAL)+aD("M-27 -38 L-16 -38 L-20 -8 L-27 -8Z",A_DEEP)+
        aD("M11 -28 L21 -28 Q27 -27 27 -18 L27 -8 L11 -8Z",A_WHITE)+aR(15,-25,9,9,2.6,"#cfe8ef")+aC(-8,-24,5,A_WHITE);
      if(/電気自動車/.test(t)) s+=leafAt(2,-17,8,4.4,-24,A_LEAF)+aC(22,-20,3,A_YELLOW);
    }
    return s+wheels(-16,17,-7,7.4);
  }
  function trainShape(t,c){
    var s="";
    if(/新幹線/.test(t)) s=aD("M-28 -34 L12 -34 Q28 -32 30 -20 L30 -12 L-28 -12Z",A_WHITE)+
      aL("M-28 -22 L29 -20",A_BLUE,5)+aR(-22,-31,9,6,3,"#cfe8ef")+aR(-9,-31,9,6,3,"#cfe8ef")+aR(4,-31,9,6,3,"#cfe8ef");
    else if(/モノレール/.test(t)) s=aR(-27,-42,54,24,10,c)+aR(-21,-37,10,10,3,"#cfe8ef")+aR(-7,-37,10,10,3,"#cfe8ef")+
      aR(7,-37,10,10,3,"#cfe8ef")+aR(-5,-18,10,9,3,A_GREY)+aR(-30,-9,60,6,3,A_GREY)+aR(-3,-3,6,3,1.5,A_GREY);
    else if(/ケーブルカー|ロープウェイ|リフト/.test(t)){
      s=aL("M-30 -54 L30 -44",A_GREY,3);
      if(/リフト/.test(t)) s+=aL("M0 -49 L0 -34",A_GREY,3.4)+aR(-11,-34,22,6,3,c)+aR(-11,-46,5,13,2.4,c)+
        aC(-3,-40,5,A_PEACH)+aD("M-8 -34 Q-3 -42 3 -34Z",A_BLUE)+aL("M2 -34 L8 -24 L14 -24",A_GREY,3.4);
      else if(/ケーブルカー/.test(t)) s=aL("M-30 -6 L30 -34",A_GREY,3.4)+aL("M-30 -12 L30 -40",A_GREY,2.6)+
        aD("M-14 -18 L14 -30 L14 -8 L-14 2Z",c)+aR(-9,-24,9,10,3,"#cfe8ef")+aR(3,-27,8,10,3,"#cfe8ef");
      else s+=aL("M0 -49 L0 -40",A_GREY,3.6)+aR(-16,-40,32,30,7,c)+aR(-12,-36,24,14,4,"#cfe8ef")+
        aL("M0 -36 L0 -22",A_WHITE,3)+aC(-6,-29,3.4,A_PEACH)+aC(7,-29,3.4,A_PEACH);
      return s;
    }
    else s=aR(-28,-40,56,28,9,c)+aR(-22,-35,10,11,3,"#cfe8ef")+aR(-8,-35,10,11,3,"#cfe8ef")+
      aR(6,-35,10,11,3,"#cfe8ef")+aR(19,-35,7,11,3,"#cfe8ef")+aL("M-28 -18 L28 -18",A_WHITE,3.6)+
      (/路面電車/.test(t)? aL("M-6 -40 L4 -52 L14 -40 M-12 -52 L20 -52",A_GREY,2.8):"")+
      (/地下鉄/.test(t)? aC(0,-45,5,A_YELLOW)+aL("M-3 -45 L3 -45",A_WHITE,2.6):"");
    return s+wheels(-17,17,-8,6.4)+aL("M-30 -2 L30 -2",A_GREY,3)+
      aL("M-22 -5 L-22 1 M-8 -5 L-8 1 M7 -5 L7 1 M21 -5 L21 1",A_WOOD2,3);
  }
  function twoWheelShape(t,c){
    if(/一輪車/.test(t)) return ringWheels(0,99,-13,13)+aL("M0 -13 L-2 -36 M0 -13 L9 -30",c,4)+
      aR(-11,-41,19,6,3,A_BROWN)+aL("M9 -30 L15 -36",A_GREY,3.4);
    if(/三輪車/.test(t)) return ringWheels(-17,17,-10,10)+aC(17,-10,3,A_GREY)+
      aL("M-17 -10 L-2 -28 L17 -10 M-2 -28 L-4 -38 M17 -10 L13 -34",c,4)+
      aR(-13,-43,17,6,3,A_BROWN)+aL("M7 -38 L19 -38",A_GREY,3.6)+aR(8,-34,15,11,3,A_WOOD);
    if(/バイク|スクーター|宅配バイク/.test(t)){
      var s=ringWheels(-18,18,-10,10)+
        aD("M-20 -12 Q-22 -30 -8 -31 L4 -30 Q10 -22 6 -14 L-6 -12Z",c)+
        aR(-17,-36,20,7,3.4,A_BROWN)+aL("M12 -14 L18 -34",A_GREY,4.4)+aL("M12 -36 L22 -38",A_GREY,3.6)+aC(20,-31,3.6,A_YELLOW);
      if(/スクーター/.test(t)) s=ringWheels(-17,18,-9,9)+aD("M-19 -11 Q-21 -28 -9 -29 L-2 -28 L-2 -13Z",c)+
        aR(-16,-34,17,6,3,A_BROWN)+aD("M8 -12 L15 -36 Q21 -36 20 -27 L17 -12Z",c)+aC(19,-33,3.4,A_YELLOW);
      if(/宅配/.test(t)) s+=aR(-30,-46,19,17,4,A_WHITE)+aL("M-30 -38 L-11 -38",A_TEAL,3.4);
      return s;
    }
    if(/車椅子/.test(t)) return ringWheels(-8,99,-15,15)+aC(19,-6,6,A_GREY)+
      aL("M-8 -15 L4 -15 L10 -6 M4 -15 L2 -32",c,4)+aR(-12,-36,17,6,3,c)+aR(-15,-52,6,20,3,c)+aL("M-15 -52 L-22 -50",A_GREY,3.4);
    if(/ベビーカー/.test(t)) return ringWheels(-14,15,-8,8)+aL("M-14 -8 L-4 -24 M15 -8 L2 -24 M-4 -24 L-20 -40",A_GREY,3.6)+
      aD("M-18 -38 Q-18 -24 -2 -23 L14 -24 Q18 -34 8 -39 Q-6 -43 -18 -38Z",c)+aC(2,-36,5.4,A_PEACH)+aD("M-16 -39 A13 12 0 0 1 4 -44 L2 -36Z",A_WHITE);
    if(/台車|リヤカー|荷車/.test(t)){
      if(/一輪/.test(t)) return ringWheels(0,99,-10,10)+aD("M-24 -34 L24 -34 L14 -16 L-14 -16Z",A_WOOD)+aL("M14 -28 L30 -40 M-14 -28 L-28 -36",A_WOOD2,4)+aR(-12,-46,16,12,3,c);
      if(/リヤカー/.test(t)) return ringWheels(-15,15,-10,10)+aR(-25,-32,50,14,4,A_TEAL)+aL("M25 -26 L36 -34",A_GREY,4)+aR(-18,-44,15,12,3,A_SAND)+aR(0,-46,16,14,3,c);
      if(/荷車/.test(t)) return ringWheels(-16,16,-12,12)+aR(-25,-34,50,10,3,A_WOOD)+aL("M-25 -34 L-25 -46 M25 -34 L25 -46 M-25 -46 L25 -46",A_WOOD2,3.6)+aR(-14,-44,17,10,3,A_SAND);
      return ringWheels(-13,14,-9,9)+aR(-24,-26,48,8,3,A_WOOD)+aR(-20,-40,15,14,3,A_SAND)+aR(-3,-44,17,18,3,c)+aL("M24 -22 L32 -34",A_GREY,3.6);
    }
    if(/馬車|牛車|人力車/.test(t)){
      var s2=ringWheels(-16,16,-12,12);
      if(/人力車/.test(t)) s2+=aL("M-16 -12 L-6 -30 M16 -12 L6 -30 M6 -28 L28 -20",A_WOOD2,4)+
        aR(-15,-36,30,8,4,c)+aD("M-15 -36 A15 13 0 0 1 15 -36Z",A_WHITE)+aC(0,-38,5,A_PEACH);
      else s2+=aR(-19,-44,38,26,7,c)+aR(-13,-39,11,13,3,"#cfe8ef")+aR(3,-39,11,13,3,"#cfe8ef")+
        aP("-22,-44 22,-44 14,-52 -14,-52",A_BROWN)+aL("M19 -24 L32 -18",A_WOOD2,3.6)+
        (/馬車/.test(t)? aE(27,-30,7,5,A_WOOD2,30)+aP("24,-36 28,-44 31,-35",A_BROWN)
                      : aE(27,-28,7,5.4,A_WHITE,20)+aL("M23 -34 q-4 -6 1 -9 M31 -34 q4 -6 -1 -9",A_SAND,2.8));
      return s2;
    }
    /* bicycle */
    return ringWheels(-18,18,-11,11)+aL("M-18 -11 L-4 -29 L13 -29 L18 -11 M-4 -29 L2 -11 L-18 -11 M2 -11 L13 -29",c,3.8)+
      aR(-12,-35,15,5.4,2.7,A_BROWN)+aL("M13 -29 L11 -37 M6 -38 L17 -38",A_GREY,3.4)+aC(2,-11,4,A_GREY);
  }
  function boatShape(t,c){
    var s="";
    if(/潜水艦/.test(t)) return aE(0,-18,27,11,c)+aR(-8,-36,17,11,5,c)+aL("M2 -36 L2 -45 L10 -45",A_GREY,3.6)+
      aC(-14,-18,3.6,"#cfe8ef")+aC(-2,-18,3.6,"#cfe8ef")+aC(10,-18,3.6,"#cfe8ef")+aP("-26,-18 -34,-27 -34,-9",c)+
      aL("M-24 -4 q6 -5 12 0 q6 5 12 0 q6 -5 12 0 q6 5 12 0",A_SKY,3.4);
    if(/カヌー|カヤック/.test(t)) return aD("M-30 -16 Q0 -6 30 -16 Q22 -4 0 -3 Q-22 -4 -30 -16Z",c)+
      aE(0,-15,13,4.6,/カヤック/.test(t)?A_WHITE:A_BROWN)+aL("M-16 -30 L16 -12",A_WOOD2,3.6)+aE(-19,-32,7,4,A_YELLOW,-38)+aE(19,-10,7,4,A_YELLOW,-38)+
      aL("M-22 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3);
    if(/ヨット|帆船/.test(t)) s=aL("M0 -16 L0 -56",A_WOOD2,3.6)+
      aP("3,-54 3,-20 24,-20",A_WHITE)+aP("-3,-48 -3,-20 -19,-20",A_CREAM)+
      (/帆船/.test(t)? aP("-16,-44 16,-44 11,-34 -11,-34",A_SAND)+aL("M-16 -44 L16 -44",A_BROWN,3):aP("0,-56 12,-52 0,-48",A_ROSE));
    else s=aR(-13,-30,24,15,4,A_WHITE)+aR(-8,-27,8,8,2.6,"#cfe8ef")+aR(3,-27,7,8,2.6,"#cfe8ef")+
      aL("M16 -15 L16 -34",A_WOOD2,3.4)+aP("16,-34 27,-29 16,-25",A_ROSE);
    return s+aD("M-27 -16 L27 -16 L18 -3 L-18 -3Z",c)+aL("M-24 1 q6 -4 12 0 q6 4 12 0 q6 -4 12 0",A_SKY,3.2);
  }
  function airShape(t,c){
    if(/ヘリコプター/.test(t)) return aL("M-30 -52 L30 -52",A_GREY,4)+aL("M0 -52 L0 -42",A_GREY,4)+
      aE(-4,-28,19,14,c)+aD("M-14 -38 Q2 -42 8 -30 Q0 -22 -12 -25Z","#cfe8ef")+
      aL("M14 -30 L30 -36",c,6)+aL("M30 -44 L30 -28",A_GREY,3.6)+aL("M-14 -12 L14 -12 M-10 -15 L-10 -12 M10 -15 L10 -12",A_GREY,3.4);
    if(/気球/.test(t)) return aD("M0 -62 Q24 -58 22 -36 Q20 -20 8 -14 L-8 -14 Q-20 -20 -22 -36 Q-24 -58 0 -62Z",A_ROSE)+
      aD("M-8 -60 Q-14 -38 -8 -15 L8 -15 Q14 -38 8 -60 Q0 -63 -8 -60Z",A_YELLOW)+
      aL("M-7 -14 L-6 -6 M7 -14 L6 -6",A_BROWN,2.6)+aR(-8,-7,16,9,3,A_WOOD);
    if(/飛行船/.test(t)) return aE(0,-36,29,14,c)+aP("-24,-44 -34,-54 -32,-36 -34,-24 -24,-29",A_ROSE)+
      aR(-10,-24,20,9,4,A_WOOD)+aC(-14,-38,3.4,A_WHITE)+aC(0,-40,3.4,A_WHITE)+aC(14,-38,3.4,A_WHITE);
    if(/宇宙船/.test(t)) return aE(0,-30,26,11,c)+aD("M-13 -36 A13 12 0 0 1 13 -36Z","#cfe8ef")+aC(0,-42,4.4,A_PEACH)+aC(-16,-28,3.4,A_YELLOW)+aC(0,-25,3.4,A_ROSE)+aC(16,-28,3.4,A_YELLOW)+aStar(-24,-50,5,A_YELLOW)+aStar(24,-54,4.4,A_PINK);
    if(/ロケット/.test(t)) return aD("M0 -62 Q15 -44 13 -18 L-13 -18 Q-15 -44 0 -62Z",A_WHITE)+
      aC(0,-40,6.4,"#cfe8ef")+aP("-12,-24 -24,-4 -12,-8",A_RED)+aP("12,-24 24,-4 12,-8",A_RED)+
      aD("M-7 -16 Q0 -2 7 -16 Q4 -6 0 -4 Q-4 -6 -7 -16Z",A_ORANGE)+aStar(-20,-48,6,A_YELLOW)+aStar(21,-54,5,A_PINK);
    /* airplane */
    return aD("M-30 -22 Q-28 -34 -14 -35 L16 -34 Q30 -33 31 -26 Q30 -19 16 -18 L-16 -18 Q-29 -18 -30 -22Z",A_WHITE)+
      aP("-4,-20 8,-20 16,-2 4,-2",c)+aP("-26,-33 -34,-48 -22,-46 -16,-34",c)+
      aC(-12,-28,3,"#cfe8ef")+aC(-2,-28,3,"#cfe8ef")+aC(8,-28,3,"#cfe8ef")+aC(20,-27,3.4,"#cfe8ef")+
      aL("M-24 -12 q7 -4 14 0 M8 -10 q7 -4 14 0",A_SKY,3);
  }
  function infraShape(t,c){
    var s=basePlinth();
    if(/駅の模型|駅前/.test(t)) return s+aR(-22,-34,44,29,4,A_CREAM)+aP("-26,-34 26,-34 16,-46 -16,-46",A_POT)+
      aR(-6,-24,12,19,5,A_BROWN)+aR(-19,-29,9,10,2.6,"#cfe8ef")+aR(11,-29,9,10,2.6,"#cfe8ef")+
      aR(-10,-43,20,7,3,A_WHITE)+aC(0,-39.5,2.6,A_TEAL)+(/駅前/.test(t)?aC(-24,-16,7,A_LEAF)+aL("M-24 -10 L-24 -4",A_BROWN,3.4)+aC(24,-14,6,A_MINT):"");
    if(/改札/.test(t)) return s+aR(-22,-30,13,25,4,A_GREY)+aR(9,-30,13,25,4,A_GREY)+
      aP("-9,-24 2,-19 -9,-13",A_TEAL)+aP("9,-24 -2,-19 9,-13",A_TEAL)+aC(-15,-34,3.4,A_LEAF)+aC(15,-34,3.4,A_LEAF);
    if(/踏切/.test(t)) return s+aL("M0 -5 L0 -44",A_GREY,4.6)+aL("M-13 -52 L13 -38 M13 -52 L-13 -38",A_YELLOW,5)+
      aC(-8,-34,4.6,A_RED)+aC(8,-34,4.6,A_RED)+aL("M0 -26 L26 -18",A_WHITE,6)+aL("M6 -25 L11 -23 M15 -22 L20 -20",A_RED,6);
    if(/信号機/.test(t)) return s+aL("M-12 -5 L-12 -46 L8 -46",A_GREY,4.6)+aR(2,-56,15,32,6,A_GREY)+
      aC(9.5,-49,4.4,A_RED)+aC(9.5,-40,4.4,A_YELLOW)+aC(9.5,-31,4.4,A_LEAF);
    if(/横断歩道/.test(t)) return s+aP("-26,-5 26,-5 18,-24 -18,-24",A_GREY)+
      aP("-19,-8 -10,-8 -12,-21 -16,-21",A_WHITE)+aP("-5,-8 4,-8 3,-21 -3,-21",A_WHITE)+aP("9,-8 18,-8 15,-21 11,-21",A_WHITE);
    if(/桟橋/.test(t)) return aL("M-24 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0",A_SKY,3.4)+aL("M-18 -8 L-18 0 M0 -8 L0 0 M18 -8 L18 0",A_BROWN,4.6)+aR(-28,-14,56,7,3,A_WOOD)+aL("M-24 -14 L-24 -24 M24 -14 L24 -24 M-24 -24 L24 -24",A_WOOD2,3);
    if(/吊り橋|アーチ橋|橋の模型/.test(t)){
      if(/吊り橋/.test(t)) return s+aL("M-18 -5 L-18 -46 M18 -5 L18 -46",A_RED,5)+
        aL("M-28 -34 Q0 -14 28 -34",A_GREY,3)+aL("M-28 -14 L28 -14",A_WOOD,6)+
        aL("M-12 -24 L-12 -14 M0 -20 L0 -14 M12 -24 L12 -14",A_GREY,2.4);
      if(/アーチ/.test(t)) return s+aD("M-27 -8 Q0 -34 27 -8 L27 -4 L-27 -4Z",A_POT)+
        aD("M-13 -7 A13 12 0 0 1 13 -7Z","#dcefe8")+aL("M-24 -13 Q0 -32 24 -13",A_WHITE,3.4);
      return s+aL("M-28 -22 Q0 -36 28 -22",A_TEAL,7)+aL("M-20 -24 L-20 -5 M0 -29 L0 -5 M20 -24 L20 -5",A_GREY,4.4)+
        aL("M-28 -28 Q0 -42 28 -28",A_WOOD2,3.4);
    }
    if(/トンネル/.test(t)) return s+aD("M-27 -5 Q-24 -42 0 -44 Q24 -42 27 -5Z",A_LEAF)+
      aD("M-13 -5 L-13 -24 A13 13 0 0 1 13 -24 L13 -5Z",A_GREY)+aC(-17,-32,3.4,A_MINT)+aC(16,-35,3,A_MINT);
    if(/高速道路|立体交差/.test(t)) return s+aL("M-16 -5 L-16 -24 M16 -5 L16 -24",A_GREY,6)+
      aR(-29,-32,58,9,4,A_GREY)+aL("M-26 -27.5 L26 -27.5",A_WHITE,2.6)+
      '<g transform="translate(-8 18) scale(.62)">'+carShape("自動車",A_ROSE)+'</g>'+
      (/立体/.test(t)? aR(-29,-48,58,8,4,A_BLUE)+aL("M-24 -44 L24 -44",A_WHITE,2.4):"");
    if(/バス停/.test(t)) return s+aL("M-14 -5 L-14 -48",A_GREY,4)+aC(-14,-52,8,A_TEAL)+aR(-18,-55,8,6,2,A_WHITE)+
      aR(-4,-18,26,6,3,A_WOOD)+aL("M0 -12 L0 -5 M18 -12 L18 -5",A_WOOD2,3.6)+aR(-4,-30,26,5,2.5,A_WOOD);
    if(/桟橋/.test(t)) return aL("M-24 0 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0",A_SKY,3.4)+
      aL("M-18 -8 L-18 0 M0 -8 L0 0 M18 -8 L18 0",A_BROWN,4.6)+aR(-28,-14,56,7,3,A_WOOD)+
      aL("M-24 -14 L-24 -24 M24 -14 L24 -24 M-24 -24 L24 -24",A_WOOD2,3);
    if(/滑走路/.test(t)) return s+aP("-28,-5 28,-5 16,-26 -16,-26",A_GREY)+
      aL("M0 -8 L0 -12 M0 -16 L0 -20 M0 -23 L0 -25",A_WHITE,3.4)+
      '<g transform="translate(6 -8) scale(.55)">'+airShape("飛行機",A_BLUE)+'</g>';
    if(/灯台/.test(t)) return aP("-13,0 13,0 9,-44 -9,-44",A_WHITE)+aP("-11,-14 11,-14 10,-25 -10,-25",A_RED)+
      aP("-10,-33 10,-33 9,-44 -9,-44",A_RED)+aR(-9,-54,18,11,4,A_GREY)+aC(0,-48.5,4.4,A_YELLOW)+
      aP("-9,-54 9,-54 0,-62",A_GREY)+aL("M10 -50 L28 -58 M10 -46 L28 -40","#f6e3a1",4);
    if(/クレーンの模型/.test(t)) return s+aL("M-14 -5 L-14 -52 M-14 -52 L28 -52 M-14 -40 L10 -52",A_GOLD,5)+
      aL("M20 -52 L20 -34",A_GREY,2.6)+aR(13,-34,14,11,3,A_WOOD)+aR(-22,-16,16,11,3,A_GREY)+aC(-14,-8,4,A_GREY);
    if(/線路/.test(t)) return s+aL("M-24 -8 L24 -20 M-24 -18 L24 -30",A_GREY,3.6)+
      aL("M-18 -6 L-20 -20 M-6 -9 L-8 -23 M6 -12 L4 -26 M18 -15 L16 -29",A_WOOD2,4);
    if(/枕木/.test(t)) return aR(-24,-13,48,10,3,A_WOOD2)+aR(-21,-24,42,10,3,A_WOOD)+aR(-17,-35,34,10,3,A_WOOD2);
    if(/駅の時計/.test(t)) return s+aL("M0 -5 L0 -34",A_GREY,4.6)+aC(0,-44,14,A_WHITE)+
      '<circle cx="0" cy="-44" r="14" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>'+
      aL("M0 -44 L0 -53 M0 -44 L7 -40",A_BROWN,3);
    if(/案内標識|道路標識/.test(t)) return s+aL("M0 -5 L0 -38",A_GREY,4.4)+
      (/道路/.test(t)? aP("0,-60 17,-42 -17,-42",A_WHITE)+aP("0,-55 12,-44 -12,-44",A_RED)
                     : aR(-19,-56,38,17,5,A_TEAL)+aP("6,-52 15,-47.5 6,-43",A_WHITE)+aL("M-13 -47.5 L8 -47.5",A_WHITE,3.4));
    if(/屋台/.test(t)) return ringWheels(-14,15,-8,8)+aR(-24,-30,48,22,4,A_WOOD)+
      aP("-27,-30 27,-30 20,-42 -20,-42",A_RED)+aL("M-18 -30 L-18 -20 M-6 -30 L-6 -20 M6 -30 L6 -20 M18 -30 L18 -20",A_WHITE,5)+
      aC(-12,-16,3.6,A_ORANGE)+aC(0,-16,3.6,A_YELLOW)+aC(12,-16,3.6,A_ROSE);
    return null;
  }
  function gearTitle(t,c){
    if(/懐中電灯型ランタン/.test(t)) return lanternShape(c)+aL("M14 -30 L28 -36 M14 -22 L28 -20","#f6e3a1",3.6);
    if(t==="ランタン") return aL("M0 -58 L0 -48",A_GREY,2.6)+aE(0,-27,16,20,A_YELLOW)+aL("M-15 -36 Q0 -30 15 -36 M-16 -26 Q0 -20 16 -26 M-14 -16 Q0 -11 14 -16",A_ORANGE,2.6)+aR(-8,-50,16,6,3,A_BROWN)+aR(-8,-9,16,6,3,A_BROWN);
    if(/スーツケース|旅行かばん/.test(t)) return aL("M-9 -42 L-9 -52 L9 -52 L9 -42",A_GREY,4)+
      aR(-19,-42,38,40,8,c)+aL("M-7 -42 L-7 -3 M7 -42 L7 -3",A_WHITE,3.6)+aR(-6,-27,12,9,3,A_GOLD)+
      aC(-12,-1,3.4,A_GREY)+aC(12,-1,3.4,A_GREY)+(/旅行かばん/.test(t)?aL("M-19 -34 L19 -34 M-19 -10 L19 -10",A_BROWN,4)+aR(-15,-27,10,8,2,A_ROSE):aC(12,-34,3.4,A_YELLOW));
    if(/パスポート/.test(t)) return aR(-15,-46,30,46,5,A_NAVY)+aC(0,-32,8,A_GOLD)+
      aL("M-8 -32 L8 -32 M0 -40 L0 -24",A_WHITE,2.4)+aR(-9,-16,18,4,2,A_WHITE);
    if(t==="地図"||/世界地図|日本地図/.test(t)) return mapShape(t,c);
    if(/コンパス/.test(t)&&!/製図/.test(t)) return aC(0,-24,21,A_GOLD)+aC(0,-24,16.6,A_CREAM)+
      aP("0,-39 5,-24 0,-19 -5,-24",A_RED)+aP("0,-9 5,-24 0,-29 -5,-24",A_BLUE)+aC(0,-24,3,A_BROWN)+
      aL("M0 -45 L0 -52",A_GREY,3.4)+aC(0,-54,3.6,A_GREY);
    if(/双眼鏡/.test(t)) return aR(-20,-38,15,32,6,c)+aR(5,-38,15,32,6,c)+aR(-7,-32,14,9,4,A_GREY)+
      aC(-12.5,-13,5.6,"#cfe8ef")+aC(12.5,-13,5.6,"#cfe8ef")+aL("M-16 -38 Q0 -52 16 -38",A_BROWN,3);
    if(/カメラ/.test(t)) return cameraShape(t,c);
    if(/帽子型ヘルメット|ヘルメット/.test(t)) return aD("M-21 -16 A21 20 0 0 1 21 -16Z",c)+
      aR(-25,-19,50,8,4,c)+aL("M0 -36 L0 -19",A_WHITE,5)+aL("M-14 -12 Q0 -6 14 -12",A_GREY,3.4);
    if(/サングラスケース|眼鏡ケース/.test(t)) return aR(-24,-28,48,24,11,c)+aL("M-24 -18 L24 -18",A_WHITE,3)+
      (/眼鏡/.test(t)? aC(-10,-18,7,A_WHITE)+aC(10,-18,7,A_WHITE)+aL("M-3 -19 L3 -19",A_WHITE,2.6) : sunglassesShape(A_WHITE).replace(/-3[0-9]/g,"-20"));
    if(/水筒ホルダー/.test(t)) return bottleShape(c,"drop")+aL("M-11 -34 Q0 -58 11 -34",A_BROWN,3.6);
    if(/寝袋/.test(t)) return aR(-15,-50,30,50,14,c)+aR(-15,-50,30,14,7,A_WHITE)+
      aL("M-15 -28 L15 -28 M-15 -14 L15 -14",A_WHITE,3.4)+aC(0,-43,5.4,A_PEACH);
    if(/テント/.test(t)) return aP("-28,0 0,-46 28,0",c)+aP("-11,0 0,-30 11,0",A_BROWN)+
      aP("0,-46 11,0 28,0",A_WHITE)+aL("M0 -46 L0 -54",A_WOOD2,3)+aP("0,-54 13,-50 0,-46",A_ROSE);
    if(/ハンモック/.test(t)) return aL("M-28 -44 L-28 0 M28 -44 L28 0",A_WOOD2,5)+
      aD("M-28 -40 Q0 -12 28 -40 L24 -30 Q0 -8 -24 -30Z",c)+aL("M-18 -32 Q0 -18 18 -32",A_WHITE,3)+
      leafAt(-28,-48,10,5,-30)+leafAt(28,-48,10,5,30,A_MINT)+(/木陰/.test(t)?aC(-28,-52,11,A_LEAF)+aC(28,-52,11,A_MINT):"");
    if(/折りたたみ椅子/.test(t)) return aL("M-16 0 L10 -30 M16 0 L-10 -30",A_WOOD2,4.4)+aR(-18,-36,36,8,4,A_WOOD)+aR(-16,-52,32,8,4,A_WOOD);
    if(/キャンプチェア/.test(t)) return chairShape(c,"camp");
    if(/懐中電灯/.test(t)) return '<g transform="rotate(24)">'+aR(-8,-44,16,34,6,c)+
      aR(-11,-54,22,12,5,A_GREY)+aC(0,-48,5.4,A_YELLOW)+aL("M-6 -30 L6 -30",A_WHITE,3.4)+'</g>'+
      aP("14,-52 30,-58 28,-40", "#f6e3a1");
    if(/折りたたみ傘/.test(t)) return aL("M0 -8 Q0 2 9 0",A_WOOD2,4)+
      aD("M-9 -46 Q0 -54 9 -46 L5 -10 L-5 -10Z",c)+aL("M0 -50 L0 -12",A_WHITE,3)+aR(-7,-24,14,6,3,A_WHITE);
    if(/ストック|登山用ストック/.test(t)) return aL("M-10 0 L-4 -46 M12 0 L6 -46",A_GREY,4)+
      aR(-13,-54,15,9,4,A_BROWN)+aR(0,-54,15,9,4,A_BROWN)+aC(-10,-2,3.6,A_GREY)+aC(12,-2,3.6,A_GREY)+(/登山用/.test(t)?aE(-9,-10,7,3.4,A_ROSE)+aE(11,-10,7,3.4,A_ROSE):"");
    if(/スキー板/.test(t)) return aL("M-12 0 L-8 -52 M8 0 L12 -52",A_BLUE,7)+
      aD("M-16 -52 Q-12 -62 -6 -56 L-8 -48Z",A_BLUE)+aD("M4 -52 Q8 -62 14 -56 L12 -48Z",A_ROSE)+
      aR(-15,-30,13,9,3,A_GREY)+aR(5,-30,13,9,3,A_GREY)+aL("M-22 -6 L-18 -40 M24 -6 L20 -40",A_GREY,3);
    if(/スノーボード/.test(t)) return '<g transform="rotate(18)">'+aR(-11,-56,22,56,11,c)+
      aL("M-11 -40 Q0 -34 11 -40 M-11 -18 Q0 -12 11 -18",A_WHITE,4)+
      aR(-8,-34,16,8,3,A_GREY)+aR(-8,-14,16,8,3,A_GREY)+'</g>';
    if(/そり/.test(t)) return aL("M-26 -4 Q26 -4 30 -16",/そり滑り/.test(t)?A_BLUE:A_RED,5)+aL("M-22 -12 L22 -12 M-16 -20 L18 -20",A_WOOD,6)+
      aL("M-18 -20 L-18 -8 M14 -20 L14 -8",A_WOOD2,4)+aL("M24 -16 Q32 -24 30 -32",A_BROWN,3);
    if(/スケート靴|ローラースケート/.test(t)){
      var s=shoePair(c,A_WHITE);
      if(/ローラー/.test(t)) s+=aC(-20,2,3.6,A_GREY)+aC(-6,2,3.6,A_GREY)+aC(8,2,3.6,A_GREY)+aC(21,2,3.6,A_GREY);
      else s+=aL("M-24 3 L-2 3 M4 3 L26 3",A_GREY,3.4);
      return s;
    }
    if(/スケートボード|キックボード/.test(t)){
      if(/キック/.test(t)) return aR(-24,-8,42,6,3,c)+aC(-18,-1,5,A_GREY)+aC(18,-1,5,A_GREY)+
        aL("M16 -8 L22 -44 M13 -46 L29 -46",A_GREY,4.4);
      return aR(-27,-13,54,8,4,c)+aL("M-20 -9 L20 -9",A_WHITE,3)+aC(-16,-1,5,A_GREY)+aC(16,-1,5,A_GREY);
    }
    if(/ボディボード/.test(t)) return '<g transform="rotate(10)">'+aR(-16,-48,32,50,15,c)+aL("M-16 -34 Q0 -26 16 -34 M-16 -18 Q0 -10 16 -18",A_WHITE,4)+'</g>';
    if(/サーフボード/.test(t)) return '<g transform="rotate(14)">'+
      aD("M0 -60 Q15 -44 13 -8 Q12 2 0 2 Q-12 2 -13 -8 Q-15 -44 0 -60Z",c)+
      aL("M0 -56 L0 0",A_WHITE,4)+aD("M-13 -30 Q0 -22 13 -30 L13 -20 Q0 -12 -13 -20Z",A_YELLOW)+'</g>';
    if(t==="オール") return aL("M-14 2 L16 -46",A_WOOD2,4.6)+aE(20,-52,7,13,A_WOOD,32)+aC(-15,3,4,A_BROWN);
    if(/パドル/.test(t)) return aL("M-18 0 L14 -44",A_WOOD2,4.6)+
      aE(19,-50,8,13,c,38)+aE(-20,2,6,9,A_WOOD,38);
    if(/救命浮き輪|ライフジャケット/.test(t)){
      if(/ジャケット/.test(t)) return aD("M-17 -48 L-6 -52 L0 -42 L6 -52 L17 -48 L20 -6 L-20 -6Z",/カヌー/.test(t)?A_YELLOW:A_ORANGE)+
        aL("M0 -42 L0 -6 M-19 -28 L19 -28 M-20 -14 L20 -14",A_YELLOW,4)+aR(-5,-32,10,7,3,A_GREY);
      return '<circle cx="0" cy="-22" r="19" fill="none" stroke="'+A_WHITE+'" stroke-width="11"/>'+
        aL("M-14 -36 L-8 -29 M14 -36 L8 -29 M-14 -8 L-8 -15 M14 -8 L8 -15",A_RED,7.4);
    }
    if(/ヨガマット/.test(t)) return aR(-13,-52,26,52,12,c)+aE(0,-52,13,5,A_WHITE)+
      aL("M-13 -34 L13 -34 M-13 -18 L13 -18",A_WHITE,4)+aL("M13 -44 Q24 -36 20 -24",A_BROWN,3);
    if(/ダンベル/.test(t)) return aL("M-16 -24 L16 -24",A_GREY,7)+aR(-26,-38,11,28,5,c)+aR(15,-38,11,28,5,c)+
      aR(-31,-33,6,18,3,A_GREY)+aR(25,-33,6,18,3,A_GREY);
    if(/縄跳び/.test(t)) return aL("M-20 -44 Q0 -2 20 -44",A_ROSE,3.6)+
      aR(-26,-54,9,16,4,A_WOOD)+aR(17,-54,9,16,4,A_WOOD);
    if(/フラフープ/.test(t)) return '<circle cx="0" cy="-26" r="24" fill="none" stroke="'+c+'" stroke-width="6"/>'+
      aL("M-17 -43 L-12 -37 M17 -43 L12 -37 M-17 -9 L-12 -15 M17 -9 L12 -15",A_YELLOW,6);
    if(/サッカーボール|バスケットボール|バレーボール|ラグビーボール|サイン入りボール/.test(t)) return ballShape(t,c);
    if(/ラケット/.test(t)) return racketShape(t,c);
    if(/野球グローブ/.test(t)) return aD("M-16 -8 Q-22 -34 -10 -44 Q-4 -50 1 -42 Q6 -52 12 -43 Q20 -48 20 -34 Q20 -14 8 -6 Q-6 0 -16 -8Z",A_WOOD2)+
      aL("M-8 -40 Q-6 -24 -10 -12 M3 -42 Q4 -26 0 -12 M13 -40 Q13 -26 9 -13","#a97c50",2.8)+aC(14,-8,8,A_WHITE)+aL("M9 -13 Q14 -8 19 -13",A_RED,2.4);
    if(t==="バット") return '<g transform="rotate(28)">'+aR(-5,-58,10,44,5,A_WOOD)+aR(-3.4,-16,6.8,17,3.4,A_BROWN)+'</g>'+aC(-16,-10,9,A_WHITE)+aL("M-21 -16 Q-16 -10 -21 -4 M-11 -16 Q-16 -10 -11 -4",A_RED,2.4);
    if(/ゴルフクラブ/.test(t)) return aL("M10 -56 L-8 -10",A_GREY,4)+aR(4,-60,15,8,4,A_BROWN)+
      aD("M-16 -12 Q-4 -16 2 -8 Q-4 0 -14 -2Z",A_GREY)+aC(14,-6,6,A_WHITE)+aL("M14 -12 L14 -34",A_GREY,2.6)+aP("14,-34 27,-30 14,-26",A_RED);
    if(/ボウリングピン/.test(t)) return aD("M0 -54 Q9 -46 7 -34 Q16 -24 13 -10 Q10 0 0 0 Q-10 0 -13 -10 Q-16 -24 -7 -34 Q-9 -46 0 -54Z",A_WHITE)+
      aL("M-7 -38 Q0 -34 7 -38 M-8 -32 Q0 -28 8 -32",A_RED,3.6);
    if(/ダーツ/.test(t)) return aC(0,-32,22,A_CREAM)+aC(0,-32,15,A_RED)+aC(0,-32,8.6,A_CREAM)+aC(0,-32,3.6,A_RED)+
      aL("M14 -18 L26 -6",A_GREY,3.4)+aP("26,-6 32,-14 33,-3",A_BLUE)+aP("26,-6 18,-3 29,3",A_BLUE);
    if(/弓矢/.test(t)) return aL("M-14 -56 Q-30 -28 -14 0",A_BROWN,5)+aL("M-14 -56 L-14 0",A_GREY,2)+
      aL("M-14 -28 L24 -28",A_WOOD2,3.6)+aP("24,-28 14,-33 15,-23",A_GREY)+aP("-14,-28 -24,-35 -22,-21",A_ROSE);
    if(/釣り竿/.test(t)) return aL("M-22 0 L24 -56",A_TEAL,4)+aL("M24 -56 L24 -30",A_GREY,2)+
      aC(24,-26,4,A_RED)+aC(-12,-16,6,A_GREY)+aC(-12,-16,2.6,A_WHITE)+fishShape(16,-14,.55,A_SKY,A_BLUE);
    if(/釣り糸リール/.test(t)) return aC(0,-24,17,A_GREY)+aC(0,-24,11,A_SKY)+aC(0,-24,4,A_WHITE)+
      aL("M12 -34 Q24 -40 26 -30",A_GREY,3.6)+aC(26,-28,4.4,A_BROWN)+aR(-5,-8,10,8,3,A_GREY);
    if(/虫取り網|タモ網/.test(t)) return aL("M-8 0 L8 -34",A_WOOD2,4.4)+
      '<circle cx="13" cy="-44" r="15" fill="#e6f3f7" opacity=".75"/>'+
      '<circle cx="13" cy="-44" r="15" fill="none" stroke="'+A_GREY+'" stroke-width="3.4"/>'+
      aL("M0 -52 L26 -36 M26 -52 L0 -36",A_GREY,1.8)+(/タモ/.test(t)?fishShape(13,-44,.7,A_SKY,A_BLUE):insect("butterfly",A_PINK,A_LILAC).replace(/-3[0-9]/g,"-44"));
    if(/望遠鏡/.test(t)) return telescopeShape(c);
    if(/三脚/.test(t)) return aR(-11,-52,22,10,4,A_GREY)+aL("M0 -42 L-18 0 M0 -42 L0 0 M0 -42 L18 0",A_GREY,4.4)+
      aL("M-11 -22 L11 -22",A_GREY,3);
    if(/脚立|はしご/.test(t)) return aL("M-14 0 L-8 -52 M14 0 L8 -52",A_WOOD2,5)+
      aL("M-12.6 -13 L12.6 -13 M-11.4 -26 L11.4 -26 M-10.2 -39 L10.2 -39",A_WOOD,5.4)+
      (/脚立/.test(t)? aR(-13,-57,26,7,3.4,A_GREY):"");
    if(/タイヤ型/.test(t)) return aC(0,-22,21,A_GREY)+aC(0,-22,11,A_WHITE)+aL("M-15 -37 L-8 -30 M15 -37 L8 -30 M-15 -7 L-8 -14 M15 -7 L8 -14",A_WHITE,5);
    if(/車輪型/.test(t)) return aC(0,-24,22,A_GREY)+aC(0,-24,13,A_WHITE)+aC(0,-24,5,A_GREY)+
      aL("M0 -37 L0 -11 M-13 -24 L13 -24 M-9 -33 L9 -15 M9 -33 L-9 -15",A_GREY,3.4);
    if(/ハンドル型/.test(t)) return '<circle cx="0" cy="-26" r="21" fill="none" stroke="'+A_GREY+'" stroke-width="6"/>'+
      aL("M-19 -20 L19 -20 M0 -20 L0 -7",A_GREY,5.4)+aC(0,-22,6,c);
    if(/石畳柄のラグ|ラグ|畳型ラグ/.test(t)) return rugShape(t,c);
    if(/踏み台/.test(t)) return aR(-22,-16,44,8,3,A_WOOD)+aR(-16,-30,32,8,3,A_SAND)+
      aL("M-18 -8 L-18 0 M18 -8 L18 0 M-12 -22 L-12 -16 M12 -22 L12 -16",A_WOOD2,4.4);
    if(/登山用帽子|通学帽子|帽子/.test(t)) return hatShape(t,c);
    if(/レインウェア|レインコート/.test(t)) return garmentShape("coat",A_YELLOW)+aL("M-8 -34 L8 -34",A_WHITE,3.4);
    if(/釣り用ベスト/.test(t)) return aD("M-16 -50 L-5 -54 L0 -42 L5 -54 L16 -50 L19 -6 L-19 -6Z",A_TEAL)+
      aR(-15,-34,12,11,3,A_DEEP)+aR(3,-34,12,11,3,A_DEEP)+aR(-15,-19,12,10,3,A_DEEP)+aR(3,-19,12,10,3,A_DEEP);
    if(/買い物かご|市場用エコバッグ|エコバッグ|トートバッグ/.test(t)) return bagShape(t,c);
    if(/砂遊びセット/.test(t)) return aD("M-16 -26 L16 -26 L12 0 L-12 0Z",A_YELLOW)+aL("M-16 -26 Q0 -42 16 -26",A_GREY,3.4)+
      aL("M12 -24 L24 -40",A_WOOD2,4)+aD("M18 -48 L30 -42 L24 -32 L15 -38Z",A_ROSE)+aE(-8,-30,8,5,A_SAND);
    if(/雪遊び用手袋|手袋/.test(t)) return mittenPair(/雪遊び/.test(t)?A_SKY:c);
    if(/傘立て/.test(t)){
      if(!/長靴/.test(t)) return aD("M-14 -34 L14 -34 L12 -2 L-12 -2Z",c)+aE(0,-34,14,4.4,A_GREY)+umbrellaShape(A_SKY,false);
      return aD("M-11 -44 L9 -44 L9 -14 Q22 -12 22 -4 L22 0 L-11 0Z",c)+
      aR(-12,-48,22,7,3.4,A_WHITE)+umbrellaShape(A_ROSE,false);
    }
    if(/風見鶏/.test(t)) return aL("M0 0 L0 -34",A_GREY,4)+aL("M-24 -8 L24 -8",A_GREY,3.4)+
      aP("-24,-8 -18,-14 -12,-8 -18,-2",A_GOLD)+aP("24,-8 18,-14 12,-8 18,-2",A_GOLD)+
      bird({body:A_GOLD,beak:"point",crest:A_RED,tailFeathers:1,accent:A_ORANGE,wing:A_ORANGE});
    if(/凧/.test(t)) return aP("0,-58 20,-34 0,-10 -20,-34",c)+aL("M0 -58 L0 -10 M-20 -34 L20 -34",A_WHITE,2.8)+
      aL("M0 -10 Q-8 2 2 6",A_GREY,2.4)+aP("-6,-2 4,-4 -1,4",A_ROSE)+aP("-2,4 8,2 3,10",A_YELLOW);
    if(/紙飛行機/.test(t)) return aP("-28,-14 28,-40 6,-6",A_WHITE)+aP("-28,-14 6,-6 -6,2",A_SKY)+
      aL("M-28 -14 L28 -40",A_GREY,2.4)+aL("M-24 -4 q8 5 16 1",A_SKY,3);
    if(/風船/.test(t)) return balloonShape(c);
    if(/竹とんぼ/.test(t)) return aL("M0 -34 L0 0",A_WOOD2,4)+aE(-15,-40,16,5.4,A_ROSE,-14)+aE(15,-40,16,5.4,A_SKY,14)+aC(0,-40,4,A_GOLD);
    if(/ブーメラン/.test(t)) return aD("M-24 -14 Q-26 -38 -4 -44 Q8 -46 12 -36 Q2 -34 -4 -28 Q-12 -20 -8 -8 Q-18 -4 -24 -14Z",c)+
      aD("M24 -14 Q26 -38 4 -44 Q-8 -46 -12 -36 Q-2 -34 4 -28 Q12 -20 8 -8 Q18 -4 24 -14Z",A_YELLOW);
    if(/ヨーヨー/.test(t)) return aL("M0 -56 L0 -30",A_GREY,2.4)+aC(0,-18,15,c)+aC(0,-18,8,A_WHITE)+aStar(0,-18,6,A_YELLOW);
    if(t==="こま") return aD("M-20 -30 Q0 -38 20 -30 Q16 -12 0 -2 Q-16 -12 -20 -30Z",c)+
      aL("M-18 -24 Q0 -30 18 -24 M-13 -15 Q0 -20 13 -15",A_YELLOW,3.6)+aR(-3,-44,6,12,3,A_WOOD2);
    if(/羽子板/.test(t)) return aR(-11,-54,22,40,9,c)+aR(-4,-16,8,17,4,A_WOOD2)+
      petals(0,-36,10,A_PINK,A_YELLOW,5)+aC(17,-44,4.6,A_ROSE)+aP("17,-40 12,-30 17,-34 22,-30",A_WHITE);
    if(/けん玉/.test(t)) return aL("M0 -34 L0 0",A_WOOD,6)+aD("M-20 -38 Q0 -28 20 -38 L16 -28 Q0 -20 -16 -28Z",A_WOOD)+
      aC(14,-46,9,A_RED)+aL("M8 -40 Q2 -34 0 -30",A_GREY,2.2)+aC(-14,-42,3.4,A_WOOD2);
    if(/シャボン玉吹き具/.test(t)) return aL("M-6 0 L8 -34",A_ROSE,5)+
      '<circle cx="13" cy="-43" r="11" fill="#dcefe8" opacity=".8"/>'+
      '<circle cx="13" cy="-43" r="11" fill="none" stroke="'+A_GREY+'" stroke-width="3"/>'+
      aC(-14,-34,7,"#e6f3f7")+aC(-20,-48,5,"#f6e8ee");
    if(/水鉄砲/.test(t)) return aR(-22,-36,34,15,7,A_SKY)+aR(10,-33,16,8,4,A_BLUE)+
      aD("M-14 -22 L-4 -22 L-8 -4 L-18 -4Z",A_ROSE)+aR(-16,-44,18,9,4,A_YELLOW)+
      aL("M27 -29 q8 -3 12 2 M27 -24 q8 0 11 5",A_SKY,3);
    if(/雪玉作り器/.test(t)) return aL("M-20 -6 L-6 -30 M20 -6 L6 -30",A_RED,5)+aC(-6,-36,11,A_RED)+aC(7,-38,11,A_ROSE)+
      aC(0,-16,10,A_WHITE)+aC(-3,-19,2.6,"#dcefe8");
    if(/ゴーグル|安全ゴーグル/.test(t)) return aL("M-26 -36 L26 -36",/安全/.test(t)?A_YELLOW:A_GREY,6)+
      aR(-24,-44,48,22,10,c)+aR(-19,-40,38,14,7,"#cfe8ef")+aL("M-14 -38 L-4 -28 M4 -38 L14 -28",A_WHITE,3.4);
    if(/サーフィン用ワックス/.test(t)) return aC(0,-14,17,A_WHITE)+aC(0,-22,13,"#f2f8f6")+
      aL("M-12 -26 Q0 -32 12 -26",A_SKY,3.4)+aE(14,-6,9,5,A_YELLOW,-18);
    if(/自転車のベル/.test(t)) return aD("M-17 -12 A17 16 0 0 1 17 -12Z",A_GOLD)+aR(-19,-14,38,7,3.4,A_GREY)+
      aC(0,-30,4.4,A_GREY)+aL("M14 -26 L24 -34",A_GREY,3.4)+aC(25,-35,3.6,A_RED);
    if(/自転車の鍵|鍵束/.test(t)) return keysShape(t);
    return null;
  }
  function mapShape(t,c){
    var s=aP("-26,-46 -9,-52 8,-46 26,-52 26,-8 8,-2 -9,-8 -26,-2",A_CREAM)+
      aL("M-9 -52 L-9 -8 M8 -46 L8 -2",A_GREY,2.4);
    if(/日本/.test(t)) s+=aL("M-14 -12 Q-6 -22 -2 -30 Q3 -40 14 -44",A_LEAF,7)+aC(16,-45,4,A_LEAF);
    else if(/世界/.test(t)) s+=aE(-15,-32,9,7,A_LEAF,-18)+aE(13,-36,11,8,A_MINT,14)+aE(4,-16,8,6,A_LEAF,20);
    else s+=aL("M-20 -16 Q-8 -28 2 -24 Q12 -20 20 -32",A_ROSE,3.4)+aC(-18,-15,4,A_RED)+aStar(19,-34,6,A_GOLD)+
      aE(-14,-38,7,5,A_MINT,-20)+aE(12,-14,7,5,A_SKY,16);
    return s;
  }
  function cameraShape(t,c){
    var s=aR(-22,-36,44,32,7,c)+aR(-14,-43,16,8,3.6,c)+aC(0,-20,11,A_GREY)+aC(0,-20,7,"#cfe8ef")+
      aC(-2,-23,2.6,A_WHITE)+aC(16,-31,3.4,A_YELLOW)+aR(-19,-32,8,6,2.6,A_WHITE);
    if(/一眼/.test(t)) s+=aC(0,-20,13,A_GREY)+aC(0,-20,8.6,A_BLUE)+aP("-8,-43 8,-43 4,-50 -4,-50",c);
    if(/フィルム/.test(t)) s+=aL("M-22 -30 L22 -30",A_BROWN,4)+aC(-15,-20,5,A_SAND)+aC(15,-20,5,A_SAND);
    if(/ビデオ/.test(t)) s=aR(-24,-34,38,26,8,c)+aP("14,-30 30,-38 30,-14 14,-20",A_GREY)+
      aC(22,-26,5.4,"#cfe8ef")+aR(-18,-28,13,10,3,"#cfe8ef")+aC(-2,-31,3,A_RED)+aL("M-12 -8 L-18 0 M8 -8 L12 0",A_GREY,4);
    return s;
  }
  function chairShape(c,kind){
    if(kind==="camp") return aL("M-16 0 L-6 -28 M16 0 L6 -28 M-16 -28 L16 -28",A_GREY,4)+
      aD("M-18 -30 L18 -30 L14 -16 L-14 -16Z",c)+aD("M-18 -30 L-14 -50 L14 -50 L18 -30Z",c)+aL("M-15 -42 L15 -42",A_WHITE,3.4);
    if(kind==="rocking") return aL("M-24 -2 Q0 6 24 -2",A_WOOD2,4.6)+aL("M-14 -4 L-12 -24 M14 -4 L12 -24",A_WOOD2,4.4)+
      aR(-17,-30,34,8,4,c)+aR(-17,-54,8,26,4,c)+aL("M-13 -46 L-9 -46 M-13 -37 L-9 -37",A_WHITE,3);
    if(kind==="hammock") return aL("M-24 0 Q0 -8 24 0",A_WOOD2,4.6)+aL("M0 -6 L0 -18",A_GREY,4)+
      aD("M-20 -48 Q-22 -18 0 -16 Q22 -18 20 -48 Q10 -40 0 -42 Q-10 -40 -20 -48Z",c)+aC(0,-34,7,A_WHITE);
    if(kind==="beanbag") return aD("M-22 -4 Q-26 -30 -8 -38 Q4 -48 16 -36 Q27 -24 22 -4 Q0 3 -22 -4Z",c)+
      aE(0,-30,12,6,A_WHITE)+aC(-9,-18,3.4,A_WHITE);
    if(kind==="floor") return aR(-19,-14,38,13,6,c)+aD("M-19 -14 L-15 -44 Q0 -50 15 -44 L19 -14Z",c)+aR(-12,-38,24,18,7,A_WHITE);
    if(kind==="stool") return aE(0,-32,19,7,c)+aL("M-13 -28 L-16 0 M13 -28 L16 0 M0 -26 L0 0",A_WOOD2,4.6)+aL("M-14 -12 L14 -12",A_WOOD2,3.4);
    if(kind==="bath") return aR(-17,-28,34,8,4,c)+aL("M-13 -20 L-16 0 M13 -20 L16 0",c,5)+aL("M-14 -10 L14 -10",A_WHITE,3.4);
    /* plain wooden chair, front view */
    return aL("M-14 0 L-14 -24 M14 0 L14 -24",A_WOOD2,5)+aR(-18,-30,36,8,4,c)+
      aL("M-14 -30 L-14 -54 M14 -30 L14 -54",A_WOOD2,5)+aR(-17,-56,34,9,4,c)+aR(-14,-43,28,7,3.4,A_WOOD);
  }
  function ballShape(t,c){
    if(/ラグビー/.test(t)) return '<g transform="rotate(-28)">'+aE(0,-24,24,14,A_WOOD2)+
      aL("M-10 -34 Q-6 -24 -10 -14 M10 -34 Q6 -24 10 -14",A_WHITE,3.6)+aL("M-5 -24 L5 -24",A_WHITE,2.6)+'</g>';
    var col=/バスケット/.test(t)?A_ORANGE:/バレー/.test(t)?A_WHITE:A_WHITE;
    var s=aC(0,-24,22,col);
    if(/サッカー|サイン/.test(t)) s+=aP("0,-34 8,-28 5,-18 -5,-18 -8,-28",A_GREY)+
      aL("M0 -34 L0 -45 M8 -28 L19 -32 M5 -18 L12 -9 M-5 -18 L-12 -9 M-8 -28 L-19 -32",A_GREY,2.8)+
      (/サイン/.test(t)? aL("M-14 -14 q5 -6 9 -1 q4 4 9 -2",A_BLUE,2.6):"");
    else if(/バスケット/.test(t)) s+=aL("M-22 -24 L22 -24 M0 -46 L0 -2 M-16 -40 Q-6 -24 -16 -8 M16 -40 Q6 -24 16 -8",A_BROWN,2.8);
    else s+=aD("M-20 -36 Q-4 -28 -6 -8 Q-18 -14 -20 -36Z",A_SKY)+aD("M4 -45 Q18 -38 20 -22 Q8 -24 2 -34Z",A_YELLOW)+
      aD("M-4 -4 Q6 -14 18 -10 Q12 0 -4 -4Z",A_ROSE);
    return s;
  }
  function racketShape(t,c){
    var s='<g transform="rotate(24)">'+aE(0,-38,16,20,"#e6f3f7")+
      '<ellipse cx="0" cy="-38" rx="16" ry="20" fill="none" stroke="'+c+'" stroke-width="4.6"/>';
    if(/卓球/.test(t)) return aC(-4,-28,17,A_RED)+aL("M6 -16 L18 -2",A_WOOD,8)+aC(18,-42,6,A_WHITE);
    s+=aL("M-11 -50 L-11 -26 M0 -57 L0 -19 M11 -50 L11 -26 M-15 -44 L15 -44 M-15 -32 L15 -32",A_GREY,1.8)+
      aL("M0 -18 L0 2",A_BROWN,6)+'</g>';
    if(/テニス/.test(t)) s+=aC(-18,-8,7,"#c9d86b")+aL("M-24 -13 Q-18 -8 -24 -3",A_WHITE,2.4);
    if(/バドミントン/.test(t)) s+=aC(18,-10,5,A_WHITE)+aP("18,-14 10,-26 18,-21 26,-26",A_WHITE);
    return s;
  }
  function telescopeShape(c){
    return aL("M-6 -30 L-20 0 M2 -30 L2 0 M8 -30 L22 0",A_WOOD2,4.4)+
      '<g transform="rotate(-28)">'+aR(-26,-48,52,15,7.5,c)+aR(18,-50,12,19,6,A_GREY)+
      aC(28,-40.5,5,"#cfe8ef")+aR(-32,-45,8,9,4,A_BROWN)+'</g>'+aStar(-20,-52,6,A_YELLOW)+aStar(22,-56,5,A_PINK);
  }
  function rugShape(t,c){
    var s=aP("-28,-4 0,-16 28,-4 0,6",c)+aP("-20,-5 0,-13 20,-5 0,3",A_WHITE);
    if(/石畳/.test(t)) s+=aL("M-14 -8 L-7 -2 M0 -11 L0 1 M14 -8 L7 -2",A_GREY,2.6);
    else if(/畳/.test(t)) s+=aL("M-14 -9 L14 -9 M0 -14 L0 4",A_DGREEN,2.6);
    else s+=aC(0,-5,4,A_ROSE);
    return s;
  }
  function hatShape(t,c){
    if(/ニット帽/.test(t)) return aD("M-19 -14 A19 19 0 0 1 19 -14Z",c)+aR(-21,-18,42,10,5,A_WHITE)+
      aC(0,-36,7,A_WHITE)+aL("M-12 -28 L-12 -19 M0 -32 L0 -19 M12 -28 L12 -19",A_WHITE,3);
    if(/キャップ|通学帽子/.test(t)) return aD("M-19 -16 A19 17 0 0 1 19 -16Z",/通学/.test(t)?A_YELLOW:c)+(/通学/.test(t)?aC(-6,-26,3.4,A_WHITE):"")+
      aD("M8 -18 Q28 -20 30 -12 Q18 -8 8 -12Z",c)+aC(0,-33,3.6,A_WHITE);
    if(/登山用帽子/.test(t)) return aE(0,-16,27,7,c)+aD("M-16 -17 A16 15 0 0 1 16 -17Z",c)+aL("M-15 -22 Q0 -17 15 -22",A_BROWN,4.4);
    if(/パーティー帽子/.test(t)) return aP("-16,-8 16,-8 0,-54",c)+aC(0,-56,6,A_YELLOW)+
      aC(-7,-24,3.4,A_WHITE)+aC(6,-34,3.4,A_WHITE)+aC(0,-15,3,A_WHITE)+aL("M-16 -8 Q0 0 16 -8",A_ROSE,3.4);
    return aE(0,-14,27,7,A_SAND)+aD("M-16 -15 A16 15 0 0 1 16 -15Z",A_SAND)+aL("M-15 -20 Q0 -15 15 -20",A_ROSE,5);
  }
  function garmentShape(kind,c){
    if(kind==="tshirt") return aD("M-9 -50 L-24 -40 L-17 -28 L-12 -32 L-12 -6 L12 -6 L12 -32 L17 -28 L24 -40 L9 -50 Q0 -43 -9 -50Z",c)+aHeart(0,-26,1.1,A_WHITE);
    if(kind==="dress") return aD("M-8 -52 L8 -52 L11 -34 L21 -6 Q0 1 -21 -6 L-11 -34Z",c)+
      aL("M-11 -34 L11 -34",A_WHITE,4)+aC(-7,-18,3,A_WHITE)+aC(7,-14,3,A_WHITE);
    if(kind==="skirt") return aD("M-13 -44 L13 -44 L22 -8 Q0 -1 -22 -8Z",c)+aR(-14,-49,28,7,3.4,A_WHITE)+
      aL("M-7 -42 L-11 -10 M0 -42 L0 -7 M7 -42 L11 -10",A_WHITE,2.8);
    if(kind==="pants") return aD("M-14 -50 L14 -50 L17 -6 L6 -6 L0 -30 L-6 -6 L-17 -6Z",c)+
      aR(-14,-50,28,7,3,A_WHITE)+aL("M-10 -38 L-4 -38 M4 -38 L10 -38",A_WHITE,2.8);
    if(kind==="sweater") return aD("M-10 -50 L-23 -42 L-19 -12 L-12 -14 L-12 -6 L12 -6 L12 -14 L19 -12 L23 -42 L10 -50 Q0 -43 -10 -50Z",c)+
      aL("M-12 -22 L12 -22 M-12 -14 L12 -14",A_WHITE,3.6);
    if(kind==="coat") return aD("M-10 -52 L10 -52 L16 -40 L14 -4 L-14 -4 L-16 -40Z",c)+
      aL("M0 -48 L0 -5",A_WHITE,3)+aC(-5,-36,2.4,A_GOLD)+aC(-5,-26,2.4,A_GOLD)+aR(-14,-16,28,6,3,A_BROWN);
    if(kind==="hoodie") return aD("M-11 -46 Q0 -60 11 -46 L22 -38 L18 -12 L12 -14 L12 -6 L-12 -6 L-12 -14 L-18 -12 L-22 -38Z",c)+
      aD("M-8 -46 Q0 -54 8 -46 Q0 -40 -8 -46Z",A_WHITE)+aR(-9,-22,18,11,4,A_WHITE);
    if(kind==="apron") return aD("M-9 -52 L9 -52 L12 -36 L19 -6 L-19 -6 L-12 -36Z",c)+
      aL("M-9 -52 Q0 -60 9 -52",c,3.6)+aR(-8,-24,16,12,4,A_WHITE)+aHeart(0,-18,.8,A_ROSE);
    if(kind==="baby") return aD("M-9 -44 L-20 -36 L-14 -26 L-11 -29 L-11 -10 Q0 -4 11 -10 L11 -29 L14 -26 L20 -36 L9 -44 Q0 -38 -9 -44Z",c)+
      aC(0,-24,4.4,A_WHITE);
    return garmentShape("tshirt",c);
  }
  function bagShape(t,c){
    if(/買い物かご/.test(t)) return aL("M-14 -34 Q0 -52 14 -34",A_GREY,4)+
      aD("M-23 -34 L23 -34 L18 -4 L-18 -4Z",c)+aL("M-20 -24 L20 -24 M-18 -14 L18 -14 M-8 -34 L-6 -4 M8 -34 L6 -4",A_WHITE,2.8)+
      aC(-10,-38,6,A_RED)+aE(8,-39,8,5,A_LEAF,-18);
    if(/ハンドバッグ/.test(t)) return aL("M-11 -34 Q-11 -52 0 -52 Q11 -52 11 -34",A_BROWN,4.4)+
      aD("M-20 -34 L20 -34 L16 -4 L-16 -4Z",c)+aR(-7,-28,14,8,4,A_GOLD);
    if(/ショルダーバッグ/.test(t)) return aL("M-16 -30 Q-6 -58 16 -52",A_BROWN,4)+
      aR(-20,-32,40,28,8,c)+aD("M-20 -32 L20 -32 L16 -18 L-16 -18Z",A_WHITE)+aC(0,-24,3.6,A_GOLD);
    if(/ポーチ|財布型ポーチ/.test(t)) return aR(-21,-30,42,26,11,c)+aL("M-18 -24 L18 -24",A_WHITE,3.4)+aC(14,-24,3.4,A_GOLD)+(/財布型/.test(t)?aC(0,-14,4.6,A_GOLD):aHeart(0,-14,.9,A_WHITE));
    if(/ランドセル/.test(t)) return aR(-17,-46,34,44,9,c)+aD("M-17 -46 L17 -46 L17 -28 Q0 -20 -17 -28Z",A_WHITE)+
      aR(-6,-27,12,9,3,A_GOLD)+aL("M-17 -36 L-24 -20 M17 -36 L24 -20",c,5);
    if(/上履き袋|給食袋/.test(t)) return aD("M-15 -38 L15 -38 L18 -6 Q0 1 -18 -6Z",c)+
      aL("M-15 -38 Q0 -30 15 -38 M-8 -40 Q-14 -52 -20 -50 M8 -40 Q14 -52 20 -50",A_WHITE,3.4)+
      (/上履き/.test(t)? aE(0,-18,10,6,A_WHITE,-14) : aC(0,-18,6,A_YELLOW));
    /* eco / tote */
    return aL("M-11 -34 Q-11 -52 0 -52 Q11 -52 11 -34",c,4.4)+aD("M-19 -34 L19 -34 L16 -3 L-16 -3Z",A_CREAM)+
      (/市場/.test(t)? aC(-8,-38,6,A_RED)+leafAt(8,-40,9,5,24,A_LEAF)+aC(0,-18,4.6,A_ORANGE)
       :/トート/.test(t)? aHeart(0,-18,1.3,A_ROSE) : leafAt(0,-18,9,5.4,-28,A_LEAF));
  }
  function mittenPair(c){
    function mit(x,flip){ return '<g transform="translate('+x+' 0) scale('+flip+' 1)">'+
      aD("M-9 -6 L-9 -34 Q-9 -46 1 -46 Q11 -46 11 -34 L11 -22 Q19 -26 19 -17 Q19 -9 11 -10 L11 -6Z",c)+
      aR(-10,-11,22,8,3.6,A_WHITE)+aStar(1,-30,6,A_WHITE)+'</g>'; }
    return mit(-13,1)+mit(14,-1);
  }
  function keysShape(t){
    t=t||"";
    if(/自転車/.test(t)) return aD("M-14 -30 L14 -30 L14 -8 L-14 -8Z",A_TEAL)+aD("M-9 -30 L-9 -42 A9 9 0 0 1 9 -42 L9 -30", "none").replace('fill="none"','fill="none" stroke="'+A_GREY+'" stroke-width="5"')+aC(0,-19,4.6,A_WHITE)+aL("M16 -36 L28 -24 M23 -29 L29 -32",A_GOLD,4.4);
    if(/キーホルダー/.test(t)) return '<circle cx="0" cy="-44" r="9" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+aL("M0 -35 L0 -28",A_GREY,3)+aHeart(0,-16,1.7,A_ROSE);
    return '<circle cx="-8" cy="-40" r="10" fill="none" stroke="'+A_GREY+'" stroke-width="3.6"/>'+
      aL("M-3 -32 L12 -12 M7 -19 L14 -22 M11 -14 L18 -17",A_GOLD,5)+
      aL("M-14 -32 L-20 -12 M-20 -17 L-13 -15",A_GREY,4.6)+aHeart(12,-42,1,A_ROSE);
  }
  function balloonShape(c){
    return aE(0,-38,17,20,c)+aP("-4,-19 4,-19 0,-12",c)+aL("M0 -12 Q-6 -4 1 3",A_GREY,2.4)+
      aE(-6,-46,5,8,A_WHITE,-18);
  }
  function movementTitle(t,c){
    if(/紙飛行機|ライフジャケット/.test(t)) return gearTitle(t,c);
    if(/自転車$|三輪車|一輪車|バイク|スクーター|車椅子|ベビーカー|台車|リヤカー|馬車|牛車|人力車|荷車/.test(t)) return twoWheelShape(t,c);
    if(/電車|新幹線|地下鉄|路面電車|モノレール|ケーブルカー|ロープウェイ|リフト/.test(t)) return trainShape(t,c);
    if(/飛行機|ヘリコプター|気球|飛行船|ロケット|宇宙船/.test(t)) return airShape(t,c);
    if(/ヨット|ボート|カヌー|カヤック|帆船|潜水艦/.test(t)) return boatShape(t,c);
    if(/自動車|バス$|トラック|タクシー|救急車|消防車|パトカー|ごみ収集車|クレーン車|ショベルカー|ブルドーザー|トラクター|キャンピングカー|オープンカー|電気自動車|キッチンカー|移動図書館車|移動販売車|キッチントレーラー|宅配バイク/.test(t))
      return /宅配バイク/.test(t)? twoWheelShape(t,c) : carShape(t,c);
    if(/駅の模型|改札|踏切|信号機|横断歩道|橋|トンネル|高速道路|立体交差|バス停|桟橋|滑走路|灯台|クレーンの模型|線路|枕木|駅の時計|標識|屋台|駅前/.test(t)) return infraShape(t,c);
    if(/そり犬/.test(t)) return animalTitle(t,c)+aL("M-18 -12 L-30 -8",A_BROWN,3)+aR(-34,-14,16,6,3,A_WOOD);
    if(/犬ぞり/.test(t)) return aL("M-28 -3 Q10 -3 16 -14",A_RED,4.6)+aR(-24,-16,34,7,3.4,A_WOOD)+
      aL("M8 -14 L22 -22",A_BROWN,3)+animalTitle("犬の置物",c).replace(/translate/g,"");
    var g=gearTitle(t,c); if(g) return g;
    return null;
  }
