/*
 * Chinese Competition fan, numbered per WMO Mahjong Competition Rules,
 * §3.8.1 and Appendix 1, English edition in the 2021 Green Book.
 * https://mahjongclublausanne.ch/wp-content/uploads/2024/03/Greenbook2021_Chinese-EN.pdf
 *
 * Each illustration is an independently playable worked example. Its case
 * describes the win for the scorer. Melds are zero-based group indexes, with
 * ~index for a concealed kong. Other groups are held in hand until the win.
 * Internal abbreviations m = characters, s = bamboo, p = dots, B = white.
 */
(function () {
  'use strict';
  const catalog = [];
  const bands = [[7,88],[13,64],[15,48],[18,32],[27,24],[33,16],
                 [38,12],[48,8],[54,6],[58,4],[68,2],[81,1]];
  function decode(text) {
    const suit = 'msp'.indexOf(text.slice(-1));
    if (suit < 0) return [...text].map(c=>27+'ESWNRGB'.indexOf(c));
    return [...text.slice(0,-1)].map(n=>suit*9+Number(n)-1);
  }
  function add(id, category, name, description, hand, note='', context={}) {
    const example = hand.split(' ').map(decode);
    const tail = example[example.length-1];
    const sample = Object.assign({seat:1,round:0,winTile:tail[tail.length-1],self:false,
      flowers:[],melds:[],afterKong:false,last:false,rob:false,lastCopy:false},context);
    if (typeof sample.winTile === 'string') sample.winTile = decode(sample.winTile)[0];
    const fan = bands.find(b=>id<=b[0])[1];
    catalog.push({id,category,name,fan,description,example,note,case:sample});
  }
  const H='Honors', S='Suits', X='Special', K='Kongs', P='Pungs', C='Chows',
        F='Finishes', W='Waits';

  add(1,H,'Big Four Winds',
    'Make a pung or kong of East, South, West and North. Any pair finishes the hand.',
    'EEE SSS WWW NNN 55p','All four winds are sets here.',{melds:[0,1]});
  add(2,H,'Big Three Dragons',
    'Build a pung or kong in each dragon color. Add any set and pair.',
    'RRR GGG BBB 345m 77m','The blue frame is the white dragon.',{melds:[0,2]});
  add(3,S,'All Green',
    'Use only 2, 3, 4, 6 and 8 Bamboo and the green dragon. You can leave out any of these, even the dragon.',
    '234s 234s 666s 888s GG','The run 2–3–4 is the only possible green chow.');
  add(4,X,'Nine Gates',
    'Hold 1112345678999 in one suit without calls. Every rank in that suit can then win.',
    '111p 234p 678p 999p 55p','A 5 of Dots completes the pair here.',{winTile:'5p'});
  add(5,K,'Four Kongs',
    'Declare four kongs in any mix of open and concealed sets. Your four replacement draws let you finish with 18 physical tiles.',
    '2222m 4444s 6666p RRRR NN','All four kongs are exposed. Draw North for the pair.',{melds:[0,1,2,3],self:true});
  add(6,X,'Seven Shifted Pairs',
    'Keep seven pairs in one suit on consecutive ranks. The first pair can be 1, 2 or 3.',
    '22m 33m 44m 55m 66m 77m 88m','This progression starts at 2 and ends at 8.');
  add(7,X,'Thirteen Orphans',
    'Collect every 1 and 9, all four winds and all three dragons. Duplicate any one of these thirteen tiles.',
    '19m 19s 19p ESWN RB GG','The green dragon is the only duplicate here.');

  add(8,S,'All Terminals',
    'Every tile must be a 1 or 9. Use any suits, including for your pair.',
    '111s 999s 111p 999p 11m','The four sets can also be kongs.',{melds:[0,2]});
  add(9,H,'Little Four Winds',
    'Make three wind pungs or kongs and use the fourth wind as your pair. One more set completes the hand.',
    'EEE WWW NNN 234p SS','South is the missing wind and supplies the pair.',{melds:[2]});
  add(10,H,'Little Three Dragons',
    'Make pungs or kongs of two dragons and pair the remaining color.',
    'RRR BBB 345m 678p GG','Pairing green completes the pattern.',{melds:[0]});
  add(11,H,'All Honors',
    'Use only winds and dragons, including the pair. Seven pairs of honors can also qualify.',
    'EEE SSS RRR GGG BB','White dragons form the pair.',{melds:[1,3]});
  add(12,P,'Four Concealed Pungs',
    'Build four pungs yourself. Concealed kongs count. A discard may complete the pair if all four sets are already in your hand.',
    '222m 444p 777s NNN 55p','All four pungs are complete before claiming the second 5 of Dots.');
  add(13,C,'Pure Terminal Chows',
    'In a single suit, collect two 1–2–3 runs, two 7–8–9 runs and a pair of 5s.',
    '123m 123m 789m 789m 55m','All fourteen tiles are Characters.',{melds:[0]});

  add(14,C,'Quadruple Chow',
    'Repeat the same run in the same suit four times. You need all four copies of each rank in the run.',
    '345s 345s 345s 345s 88p','Every 3, 4 and 5 of Bamboo is used.',{melds:[0,1]});
  add(15,P,'Four Pure Shifted Pungs',
    'Build pungs or kongs on four consecutive ranks of one suit. The pair can come from elsewhere.',
    '333p 444p 555p 666p WW','The four ranks go from 3 to 6.',{melds:[0,2]});
  add(16,C,'Four Pure Shifted Chows',
    'Make four runs in one suit. Move the start up by one each time or by two each time. Keep that step constant.',
    '123s 345s 567s 789s 66m','The runs start on 1, 3, 5 and 7.',{melds:[0]});
  add(17,K,'Three Kongs',
    'Declare three kongs. Finish with one more set and a pair.',
    '3333m 5555p 8888s 678p GG','Three exposed kongs add three physical tiles.',{melds:[0,1,2]});
  add(18,S,'All Terminals and Honors',
    'Use a mix of 1s or 9s and honors. The pair must also be a terminal or honor.',
    '111s 999p EEE RRR 11m','The winds and dragons distinguish this from All Terminals.',{melds:[0,1]});

  add(19,X,'Seven Pairs',
    'Collect seven pairs without declaring sets. Four matching tiles kept in hand can count as two pairs.',
    '11s 33s 66m 99m 44p NN RR','One more red dragon finishes your seventh pair.');
  add(20,X,'Greater Honors and Knitted Tiles',
    'Keep all seven different honors. Assign 1–4–7, 2–5–8 and 3–6–9 to different suits and pick seven of those nine tiles. No duplicates.',
    'ESWN RGB 147s 258m 3p','All honors are present. The 6 and 9 of Dots are left out.');
  add(21,P,'All Even Pungs',
    'Every pung, kong and pair must use an even rank. Choose from 2, 4, 6 and 8 across the three suits.',
    '222m 444p 666s 888p 44s','Even the pair must use an even rank.',{melds:[1,2]});
  add(22,S,'Full Flush',
    'Build the entire hand in one numbered suit. Winds and dragons break the flush.',
    '123s 345s 666s 789s 22s','Every tile is Bamboo.');
  add(23,C,'Pure Triple Chow',
    'Make the very same run three times in a single suit. Add one other set and a pair.',
    '456p 456p 456p 123m 77s','The three 4–5–6 runs are all Dots.',{melds:[0,1]});
  add(24,P,'Pure Shifted Pungs',
    'Use three consecutive ranks of one suit for three pungs or kongs.',
    '444m 555m 666m 234s NN','The Characters advance one rank per pung.',{melds:[0,1]});
  add(25,S,'Upper Tiles',
    'Build every group, including your pair, entirely with 7s, 8s and 9s.',
    '789s 789p 777m 888m 99p','Each suit can contribute high tiles.');
  add(26,S,'Middle Tiles',
    'Restrict your whole hand to 4s, 5s and 6s.',
    '456p 456s 444m 666m 55s','Every rank lies in the central three.');
  add(27,S,'Lower Tiles',
    'Use only 1s, 2s and 3s for all sets and pairs.',
    '123m 123p 111s 222s 33p','The highest tile is a 3.');

  add(28,C,'Pure Straight',
    'Lay out 1–2–3, 4–5–6 and 7–8–9 in one suit. The remaining set and pair may use any tiles.',
    '123m 456m 789m GGG 33s','The Characters cover 1 through 9 in three runs.');
  add(29,C,'Three-Suited Terminal Chows',
    'Make 1–2–3 and 7–8–9 in each of two suits. Complete the hand with two 5s from the third suit.',
    '123p 789p 123s 789s 55m','Dots and Bamboo supply runs. Characters supply the pair.');
  add(30,C,'Pure Shifted Chows',
    'Start three runs in one suit at equal intervals of one or two ranks.',
    '234p 345p 456p 777s RR','The starting ranks are 2, 3 and 4.');
  add(31,S,'All Fives',
    'Every set must contain a 5 and your pair must be two 5s. Chows may start on 3, 4 or 5.',
    '345p 456m 567s 555s 55p','The Bamboo 5 appears once in a run and three times in a pung.');
  add(32,P,'Triple Pung',
    'Collect a pung or kong of one rank in each of the three suits.',
    '777m 777p 777s 123s BB','The rank 7 appears as a pung in every suit.',{melds:[0,1]});
  add(33,P,'Three Concealed Pungs',
    'Complete three pungs or concealed kongs without using a discard for any of the three.',
    '333m 888p 555s 678s WW','Only the Bamboo run is exposed.',{melds:[3]});
  add(34,X,'Lesser Honors and Knitted Tiles',
    'Use 14 different tiles. Combine five or six honors with eight or nine tiles from 1–4–7, 2–5–8 and 3–6–9, each line in a different suit.',
    'ESWN RG 147p 258s 36m','Six honors and eight numbered tiles. The white dragon and 9 of Characters are absent.');
  add(35,X,'Knitted Straight',
    'Take all of 1–4–7, 2–5–8 and 3–6–9 in three different suits. Keep these nine tiles in hand. Add a set and a pair, or five different honors.',
    '147m 258s 369p RRR NN','The spaced groups cannot be called as chows. The red dragon pung can be called.');
  add(36,S,'Upper Four',
    'Use only ranks 6 through 9. With no 6s you can score the higher Upper Tiles pattern.',
    '678m 789p 666s 999m 88s','A 6 brings the bottom of the range down one rank.');
  add(37,S,'Lower Four',
    'Use only ranks 1 through 4. With no 4s you can score the higher Lower Tiles pattern.',
    '123s 234m 111p 444s 33m','Both the run and pung use a 4.');
  add(38,H,'Big Three Winds',
    'Collect three different wind pungs or kongs. Pair the fourth wind to upgrade to Little Four Winds.',
    'EEE SSS NNN 456m 88s','West is absent from the hand.',{melds:[0,1]});

  add(39,C,'Mixed Straight',
    'Use a different suit for each part of the straight. Make 1–2–3 in one, 4–5–6 in another and 7–8–9 in the third.',
    '123s 456p 789m 333p GG','The run changes suit at 4 and 7.');
  add(40,S,'Reversible Tiles',
    'The traditional designs look the same upside down. Use Dots 1–5, 8 and 9, Bamboo 2, 4–6, 8 and 9, or white dragons.',
    '123p 345p 456s 888s BB','Ignore the small corner labels when checking the designs.');
  add(41,C,'Mixed Triple Chow',
    'Repeat a run of the same three numbers once in each numbered suit.',
    '345m 345p 345s 678m NN','All three suits have a 3–4–5.');
  add(42,P,'Mixed Shifted Pungs',
    'Make three pungs or kongs one rank apart, changing suits each time. Use all three suits.',
    '444p 555s 666m 123m GG','The pungs climb from 4 to 6.',{melds:[0,1]});
  add(43,X,'Chicken Hand',
    'Win a legal hand that earns no other points apart from flowers. This unusual blank score is worth 8 points in Competition.',
    '123m 456s 678p 444m WW','Call the Characters run earlier. Claim 6 of Dots on a 6 or 9 wait. West is the pair.',{melds:[0],winTile:'6p'});
  add(44,F,'Last Tile Draw',
    'Draw the final tile in the wall and complete your hand with it. This already includes the ordinary self-draw bonus.',
    '123p 345s 777m RRR 66p','Draw 6 of Dots as the last tile in the wall.',{self:true,last:true,melds:[3]});
  add(45,F,'Last Tile Claim',
    'After the wall runs out, take the final discard to win.',
    '234s 567p 888m GGG 33m','Claim the last discard, 3 of Characters, for the pair.',{last:true,melds:[3]});
  add(46,F,'Out with Replacement Tile',
    'Win directly on the replacement draw for a kong. A flower replacement does not qualify.',
    '2222m 345s 678p 333s WW','Declare the Characters kong. Draw West as its replacement.',{self:true,afterKong:true,melds:[0]});
  add(47,F,'Robbing the Kong',
    'Win with the tile another player tries to add to an exposed pung. The kong is canceled.',
    '345s 123p 777m RRR 88s','Someone adds 4 Bamboo to an exposed pung. Claim it between your 3 and 5.',{rob:true,winTile:'4s',melds:[3]});
  add(48,K,'Two Concealed Kongs',
    'Declare two kongs using only your own draws. Neither kong may include a claimed discard.',
    '3333p 8888s 456m 789p RR','Both kongs are concealed. The red dragon pairs on a discard.',{melds:[~0,~1]});

  add(49,P,'All Pungs',
    'Use four matching sets and a pair. Kongs work in place of pungs.',
    '333m 888s 555p RRR NN','Two pungs are open. Red dragons add two more points.',{melds:[0,1]});
  add(50,S,'Half Flush',
    'Combine a single numbered suit with one or more winds or dragons. Remember to check the pair too.',
    '123s 567s 888s GGG EE','Only Bamboo and honors appear here.',{melds:[3]});
  add(51,C,'Mixed Shifted Chows',
    'Make three runs in different suits. Each run must start one rank higher than the previous one.',
    '234m 345p 456s 789m 88s','The runs begin at 2 in Characters, 3 in Dots and 4 in Bamboo.');
  add(52,S,'All Types',
    'Use all three numbered suits, at least one wind and at least one dragon. The pair can supply one of the five types.',
    '123p 555s 789m BBB SS','The white dragon pung and South pair cover both honor types.');
  add(53,F,'Melded Hand',
    'Call all four sets from discards. Win by claiming a discard for your pair as well.',
    '234s 567m 888p GGG 44s','All four sets are open before you claim the 4 of Bamboo.',{melds:[0,1,2,3]});
  add(54,H,'Two Dragon Pungs',
    'Make a pung or kong in each of two dragon colors. Pair the third color to upgrade to Little Three Dragons.',
    'RRR BBB 234m 567s 88p','Red and white are sets. No green dragons are needed.');

  add(55,S,'Outside Hand',
    'Each set and the pair must include a 1, a 9, a wind or a dragon. The only possible runs are 1–2–3 and 7–8–9.',
    '123m 789m 111p RRR 99s','Both ends of Characters are used, and the pair is a terminal.');
  add(56,F,'Fully Concealed Hand',
    'Win with your own draw after keeping your hand closed. A concealed kong preserves this option.',
    '123m 456s 789p 234m 77p','Draw your second 7 of Dots. No sets were called.',{self:true});
  add(57,K,'Two Melded Kongs',
    'Make two exposed kongs. You can claim a fourth tile for a kong or add it to an open pung.',
    '3333m 5555s RRR 789p EE','Both numbered kongs are open. One open and one concealed kong would score 6 points.',{melds:[0,1]});
  add(58,F,'Last Tile',
    'Win on the fourth copy of a tile when the other three copies are already publicly visible in sets or discards.',
    '123s 456s 789s 444m RR','Three copies of 2 Bamboo are on the table. Use the fourth between 1 and 3.',{lastCopy:true,winTile:'2s'});
  add(59,H,'Dragon Pung',
    'Make three or four of the same dragon in a set. A pair alone earns no dragon bonus.',
    'GGG 123p 456p 789p 22m','The green dragon pung can be open or concealed.',{melds:[0]});
  add(60,H,'Prevalent Wind',
    'Make a pung or kong of the current round wind. This can score alongside Seat Wind if the two winds match.',
    'EEE 345m 345p 345s 88m','During an East round, East scores for every seat.',{round:0,seat:1,melds:[0]});
  add(61,H,'Seat Wind',
    'Build a pung or kong of your own seat wind. Read the letter next to your name at the table.',
    'SSS 234m 234s 234p 66s','You sit South in the East round. South is your seat bonus.',{round:0,seat:1,melds:[0]});
  add(62,F,'Concealed Hand',
    'Keep every set closed until you win on a discard. If you draw the tile yourself, score Fully Concealed Hand instead.',
    '123s 456m 789p 222m GG','Claim the second green dragon without any earlier calls.');
  add(63,C,'All Chows',
    'Combine four runs with a numbered pair. A pair of winds or dragons breaks the pattern.',
    '234m 234s 234p 678p 55s','The first three runs also give Mixed Triple Chow.');
  add(64,S,'Tile Hog',
    'Use all four copies of a tile across separate groups. Declaring a kong rules out this bonus for that tile.',
    '345s 555s 789s RRR 22s','One 5 Bamboo is in the chow and three are in the pung.',{melds:[3]});
  add(65,P,'Double Pung',
    'Make pungs or kongs at the same rank in two suits.',
    '777p 777m 444s RRR 33m','Both Dots and Characters contribute a set of 7s.',{melds:[0,1]});
  add(66,P,'Two Concealed Pungs',
    'Complete two pungs or concealed kongs yourself. A pung completed by a winning discard counts as open.',
    '222s 777s 456s RRR NN','The two Bamboo pungs are closed. Red dragons are open.',{melds:[3]});
  add(67,K,'Concealed Kong',
    'Collect all four copies yourself and declare the kong. This keeps the hand closed if nothing else is exposed.',
    '8888m 123p 456p 789p SS','The 8s form a concealed kong.',{melds:[~0]});
  add(68,S,'All Simples',
    'Use numbered tiles from 2 through 8 in every group. Avoid 1s, 9s, winds and dragons.',
    '345s 345m 345p 666m 88s','Every tile falls inside the 2–8 range.');

  add(69,C,'Pure Double Chow',
    'Make two copies of one run in the same suit.',
    '234m 234m 678m GGG 99m','The two 2–3–4 runs match in both suit and rank.');
  add(70,C,'Mixed Double Chow',
    'Build the same run in two suits.',
    '123s 123m RRR BBB 66p','1–2–3 occurs in Bamboo and Characters.');
  add(71,C,'Short Straight',
    'Place two runs of a single suit end to end to cover six consecutive numbers.',
    '234p 567p RRR GGG 88m','The two runs cover 2 through 7 in Dots.');
  add(72,C,'Two Terminal Chows',
    'Combine 1–2–3 and 7–8–9 in one suit.',
    '123s 789s BBB GGG 77m','The Bamboo runs occupy opposite ends of the suit.');
  add(73,H,'Pung of Terminals or Honors',
    'Score for a set of 1s or 9s, or for a wind that is neither your seat nor the round wind. Dragons have their own bonus.',
    '999s 123m 456m 789m GG','The 9 Bamboo pung supplies one point.',{melds:[0]});
  add(74,K,'Melded Kong',
    'Claim a discard to complete four of a kind, or add the fourth copy to an exposed pung.',
    '3333p 123m 456m 789m SS','The declared kong of 3 Dots is open.',{melds:[0]});
  add(75,S,'One Voided Suit',
    'Use precisely two numbered suits. Winds and dragons may also be present.',
    '123p 456p 789p 444s WW','The missing suit is Characters.');
  add(76,S,'No Honors',
    'Complete a hand with no winds or dragons. The pair must be numbered too.',
    '123s 456p 789m 111m 55p','The 1s are terminals, so they are allowed.');
  add(77,W,'Edge Wait',
    'Your only way to finish is to add 3 to 1–2, or 7 to 8–9, in one suit.',
    '123m 456s 789p RRR 66p','Only 3 of Characters can complete 1–2 here.',{winTile:'3m'});
  add(78,W,'Closed Wait',
    'The only winning tile must fill the gap between two numbers in a run.',
    '123s 456p 789m GGG 22m','You have 4 and 6 of Dots and need exactly the 5.',{winTile:'5p'});
  add(79,W,'Single Wait',
    'Your only winning tile must complete the pair. A choice between two winning tiles rules out this point.',
    '123m 456p 789s 666s BB','Only another white dragon completes the pair.');
  add(80,F,'Self-Drawn',
    'Win on your own draw. A fully concealed win, final wall draw or direct kong replacement has its own scoring pattern.',
    '345p 345s 345m 888s EE','The 8 Bamboo pung is exposed. Draw the second East.',{self:true,melds:[3]});
  add(81,F,'Flower Tiles',
    'Each collected flower or season adds one point after the hand qualifies. These bonuses cannot help you reach the minimum.',
    '123p 456s 789m RRR 55s','Plum and Autumn add 2 points after the Mixed Straight already supplies 8.',{flowers:[34,40]});
  globalThis.McrCatalog=catalog;
})();
