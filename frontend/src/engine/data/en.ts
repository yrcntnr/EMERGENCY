import type { LangData } from "../types";

function parse(list: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const tok of list.trim().split(/\s+/)) {
    const i = tok.lastIndexOf(":");
    if (i < 0) continue;
    out[tok.slice(0, i)] = parseInt(tok.slice(i + 1), 10) || 1;
  }
  return out;
}

const WORDS = parse(`
the:1000 be:995 to:990 of:985 and:980 a:975 in:970 that:965 have:960 it:955
for:950 not:945 on:940 with:935 he:930 as:925 you:920 do:915 at:910 this:905
but:900 his:895 by:890 from:885 they:880 we:875 say:870 her:865 she:860 or:855
an:850 will:845 my:840 one:835 all:830 would:825 there:820 their:815 what:810
so:805 up:800 out:795 if:790 about:785 who:780 get:775 which:770 go:765 me:760
when:755 make:750 can:745 like:740 time:735 no:730 just:725 him:720 know:715
take:710 people:705 into:700 year:695 your:690 good:685 some:680 could:675
them:670 see:665 other:660 than:655 then:650 now:645 look:640 only:635 come:630
its:625 over:620 think:615 also:610 back:605 after:600 use:595 two:590 how:585
our:580 work:575 first:570 well:565 way:560 even:555 new:550 want:545 because:540
any:535 these:530 give:525 day:520 most:515 hello:510 hi:505 hey:500 thanks:495
thank:490 please:485 sorry:480 yes:475 okay:470 great:465 love:460 nice:455
happy:450 friend:445 family:440 today:435 tomorrow:430 morning:425 night:420
message:415 phone:410 email:405 photo:400 music:395 movie:390 game:385 food:380
water:375 coffee:370 home:365 house:360 school:355 student:350 teacher:345
english:340 language:335 word:330 keyboard:325 type:320 typing:315 name:310
help:305 something:300 everything:295 nothing:290 someone:285 everyone:280
really:275 always:270 never:265 sometimes:260 maybe:255 sure:250 course:245
where:240 here:235 why:230 hard:225 easy:220 fast:215 slow:210 big:205 small:200
long:195 short:190 early:185 late:180 world:175 country:170 city:165 place:160
right:155 left:150 down:145 next:140 last:135 much:130 many:125 more:120 less:115
best:110 better:105 same:100 different:95 important:90 beautiful:85 amazing:80
awesome:75 perfect:70 wonderful:65 excited:60 meeting:220 project:200 team:180
`);

const BIGRAMS: Record<string, string[]> = {
  how: ["are", "do", "about", "much"],
  are: ["you", "we", "they"],
  thank: ["you"],
  i: ["am", "will", "have", "think", "love", "want"],
  good: ["morning", "night", "luck", "day"],
  see: ["you"],
  what: ["are", "is", "do", "about"],
  let: ["me", "us"],
  have: ["a", "you", "to"],
  nice: ["to", "day"],
  i: ["am", "love", "will", "think"],
  looking: ["forward"],
  thanks: ["for", "a", "so"],
};

const CORRECTIONS: Record<string, string> = {
  teh: "the",
  recieve: "receive",
  seperate: "separate",
  definately: "definitely",
  tomorow: "tomorrow",
  wich: "which",
  becuase: "because",
  freind: "friend",
  helo: "hello",
  thnx: "thanks",
  thier: "their",
  alot: "a lot",
  wnat: "want",
  jsut: "just",
  taht: "that",
};

const data: LangData = { code: "en", words: WORDS, bigrams: BIGRAMS, corrections: CORRECTIONS };
export default data;
