import type { LangData } from "../types";

// Compact "word:freq" list -> Record. Frequencies are relative weights.
function parse(list: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const tok of list.trim().split(/\s+/)) {
    const i = tok.lastIndexOf(":");
    if (i < 0) continue;
    out[tok.slice(0, i)] = parseInt(tok.slice(i + 1), 10) || 1;
  }
  return out;
}

// High-frequency Turkish vocabulary incl. the spec's test words.
const WORDS = parse(`
bir:1000 ve:990 bu:980 için:970 çok:960 daha:950 ne:945 gibi:940 ama:935
ben:930 sen:925 o:920 biz:915 siz:910 onlar:905 var:900 yok:895 evet:890
hayır:885 merhaba:880 selam:875 nasılsın:870 nasıl:865 iyiyim:860 iyi:855
teşekkür:850 teşekkürler:845 sağol:840 rica:835 lütfen:830 tamam:825
görüşürüz:820 görüşmek:815 hoşça:810 kal:805 günaydın:800 akşam:795 gece:790
sabah:785 öğle:780 bugün:775 yarın:770 dün:765 şimdi:760 sonra:755 önce:750
çalışıyorum:745 çalışmak:740 çalışacağım:735 çalıştım:730 çalışkan:725
türkçe:720 türkiye:715 istanbul:710 ankara:705 izmir:700 dil:695 kelime:690
öğretmen:685 öğrenci:680 öğrenmek:675 okul:670 üniversite:665 ders:660
güzel:655 kötü:650 büyük:645 küçük:640 yeni:635 eski:630 kolay:625 zor:620
kardeşim:615 kardeş:610 arkadaşım:605 arkadaş:600 anne:595 baba:590 aile:585
sevgi:580 seviyorum:575 sevmek:570 aşk:565 kalp:560 canım:555 hayat:550
gelecek:545 geçmiş:540 zaman:535 saat:530 dakika:525 gün:520 hafta:515 ay:510
yıl:505 para:500 iş:495 ev:490 araba:485 yol:480 şehir:475 ülke:470 dünya:465
su:460 çay:455 kahve:450 yemek:445 ekmek:440 elma:435 kitap:430 kalem:425
telefon:420 bilgisayar:415 internet:410 mesaj:405 fotoğraf:400 müzik:395
film:390 oyun:385 spor:380 futbol:375 renk:370 kırmızı:365 mavi:360 yeşil:355
sarı:350 beyaz:345 siyah:340 gitmek:335 gelmek:330 yapmak:325 etmek:320
olmak:315 vermek:310 almak:305 görmek:300 bakmak:295 söylemek:290 demek:285
bilmek:280 istemek:275 anlamak:270 düşünmek:265 konuşmak:260 yazmak:255
okumak:250 dinlemek:245 beklemek:240 başlamak:235 bitmek:230 açmak:225
kapamak:220 evet:215 belki:210 mutlaka:205 kesinlikle:200 tabii:195
nerede:190 nereye:185 neden:180 niçin:175 kim:170 hangi:165 kaç:160 hep:155
hiç:150 bazen:145 her:140 herkes:135 hiçbir:130 mutlu:125 üzgün:120 kızgın:115
yorgun:110 aç:105 tok:100 hasta:95 sağlık:90 doktor:85 hastane:80 ilaç:75
teşekkürederim:120 nasilsin:60 gunaydin:55 gorusuruz:50 tesekkurler:70
`);

// Previous-word -> likely next words (next-word prediction context).
const BIGRAMS: Record<string, string[]> = {
  nasıl: ["nasılsın", "nasılsınız", "gidiyor"],
  çok: ["güzel", "iyi", "teşekkür", "seviyorum"],
  seni: ["seviyorum", "özledim"],
  seviyorum: ["canım", "seni"],
  günün: ["aydın"],
  iyi: ["günler", "akşamlar", "geceler", "misin"],
  teşekkür: ["ederim", "ederiz"],
  görüşmek: ["üzere"],
  hoşça: ["kal", "kalın"],
  bir: ["şey", "dakika", "de", "sürü"],
  ben: ["de", "seni", "iyiyim"],
  çok: ["teşekkür", "güzel", "iyi"],
  merhaba: ["nasılsın", "canım"],
  bugün: ["hava", "çok", "ne"],
  yarın: ["görüşürüz", "gel", "ne"],
};

// Common Turkish typing errors / ascii forms -> correct diacritic form.
const CORRECTIONS: Record<string, string> = {
  tesekkur: "teşekkür",
  tesekkurler: "teşekkürler",
  nasilsin: "nasılsın",
  gorusuruz: "görüşürüz",
  gunaydin: "günaydın",
  calisiyorum: "çalışıyorum",
  ogretmen: "öğretmen",
  ogrenci: "öğrenci",
  guzel: "güzel",
  kardesim: "kardeşim",
  arkadasim: "arkadaşım",
  turkce: "türkçe",
  simdi: "şimdi",
  merhba: "merhaba",
  nasilsn: "nasılsın",
  selm: "selam",
};

const data: LangData = { code: "tr", words: WORDS, bigrams: BIGRAMS, corrections: CORRECTIONS };
export default data;
