/* ============================================================
   Données Space Marines — Warhammer 40 000, 11e édition

   FICHIER GÉNÉRÉ — ne pas corriger ici, corriger l'extracteur.
   Refait par : python3 outils/extraction.py spacemarines

   Sources : BSData/wh40k-11e pour les fiches, les armes et les
   textes d'aptitudes ; BSData/wh40k-11e-mfm pour les points, les
   détachements et les rattachements ; l'export de Wahapedia pour
   les stratagèmes et les textes de règles que BSData ne porte pas.
   Données de stratagèmes et de règles de détachement fournies par
   Wahapedia (wahapedia.ru).

   STRATS porte 99 stratagèmes : ceux des détachements que le
   Munitorum reconnaît, plus les 11 de base. Ceux des Actions
   d'Abordage sont écartés : l'application ne tient pas ce format.

   Ce que ce fichier NE porte PAS, et qu'il faut savoir avant de
   s'y fier :
   · SOCLES vient du Base Size Guide, relevé par outils/socles.py :
     80 fiches sur 87 en ont un. Les autres — des Legends, que le
     guide ne liste pas — sont posées sur un socle par défaut.
   · Les tables du simulateur — APTIS_COND, AURAS_ARMEE,
     AURAS_PERSO, OCTROIS_DETACH, STRAT_SIMU, MOMENTS, ABIMEES —
     sont vides. Elles traduisent une règle en code : aucune source
     ne les donne, il faut lire chaque règle et décider ce qu'elle
     fait au calcul. Le simulateur tourne donc sur les
     caractéristiques nues pour cette faction.
   · ARMEMENT est déduit de BSData par outils/armement.py : armes
     d'office et emplacements de choix, sergent et armes spéciales
     compris. Les plafonds qui dépendent de l'effectif (« 1 sur 5 »)
     sont lus à l'effectif de base.
   · Les aptitudes et les optimisations sont EN ANGLAIS, texte du
     catalogue. C'est la convention du dépôt : une règle mal
     traduite se paie en partie.
   ============================================================ */
(function(){
"use strict";

/* UNITS : [nom, M, E, Svg, Invu, PV, tailles[], points, fnp, rôle,
   legends, notes, CO, Cd] */
const UNITS = [
  ["Adrax Agatone",6,5,2,4,5,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Aethon Shaan",14,5,3,4,5,[1],{"1": 105},0,"",0,"",1,"6+"],
  ["Aggressor Squad",5,6,3,0,3,[3, 6],{"3": 95, "6": 190},0,"",0,"",1,"6+"],
  ["Ancient",6,5,3,0,4,[1],{"1": 40},0,"Appui",0,"",2,"6+"],
  ["Ancient in Terminator Armour",5,6,2,4,5,[1],{"1": 95},0,"Appui",0,"",2,"6+"],
  ["Apothecary",6,5,3,0,4,[1],{"1": 45},0,"Appui",0,"",1,"6+"],
  ["Apothecary Biologis",5,6,3,0,5,[1],{"1": 60},0,"Appui",0,"",3,"6+"],
  ["Assault Intercessor Squad",6,5,3,0,2,[5, 10],{"5": 80, "10": 160},0,"",0,"",2,"6+"],
  ["Assault Intercessors with Jump Packs",12,5,3,0,2,[5, 10],[[1, {"5": 90, "10": 180}], [3, {"5": 100, "10": 190}]],0,"",0,"",1,"6+"],
  ["Astraeus",10,12,2,5,24,[1],[[1, {"1": 550}], [2, {"1": 650}]],0,"",0,"",8,"6+"],
  ["Ballistus Dreadnought",8,10,2,0,12,[1],[[1, {"1": 150}], [3, {"1": 170}]],0,"",0,"",4,"6+"],
  ["Bladeguard Ancient",6,5,3,4,4,[1],{"1": 70},0,"Appui",0,"",3,"6+"],
  ["Bladeguard Veteran Squad",6,5,3,4,3,[3, 6],[[1, {"3": 95, "6": 190}], [3, {"3": 115, "6": 210}]],0,"",0,"",1,"6+"],
  ["Brutalis Dreadnought",10,10,2,0,12,[1],[[1, {"1": 160}], [3, {"1": 180}]],0,"",0,"",4,"6+"],
  ["Caanok Var",5,6,2,4,6,[1],{"1": 110},5,"Meneur",0,"",1,"6+"],
  ["Captain",6,5,3,4,5,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Captain in Gravis Armour",5,6,3,4,6,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Captain in Phobos Armour",8,4,3,4,5,[1],{"1": 75},0,"Meneur",0,"",1,"6+"],
  ["Captain in Terminator Armour",5,6,2,4,6,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Captain on Bike",12,5,3,4,6,[1],{"1": 110},0,"Meneur",0,"",2,"6+"],
  ["Captain Titus",6,5,3,4,6,[1],{"1": 115},5,"Meneur",0,"",1,"6+"],
  ["Captain with Jump Pack",12,5,3,4,5,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Cato Sicarius",6,5,2,4,5,[1],{"1": 115},0,"Meneur",0,"",1,"6+"],
  ["Centurion Assault Squad",4,7,2,0,4,[3, 6],{"3": 150, "6": 300},0,"",1,"",2,"6+"],
  ["Centurion Devastator Squad",4,7,2,0,4,[3, 6],{"3": 175, "6": 350},0,"",1,"",2,"6+"],
  ["Chaplain",6,5,3,4,4,[1],{"1": 60},0,"Meneur",0,"",1,"5+"],
  ["Chaplain in Terminator Armour",5,6,2,4,5,[1],{"1": 75},0,"Meneur",0,"",1,"5+"],
  ["Chaplain on Bike",12,6,3,4,5,[1],[[1, {"1": 85}], [3, {"1": 95}]],0,"Meneur",0,"",2,"5+"],
  ["Chaplain with Jump Pack",12,5,3,4,4,[1],{"1": 75},0,"Meneur",0,"",1,"5+"],
  ["Chief Librarian Tigurius",6,5,3,4,5,[1],{"1": 115},0,"Meneur",0,"",1,"6+"],
  ["Company Heroes",6,5,3,0,4,[4],[[1, {"4": 135}], [2, {"4": 155}]],0,"",0,"",2,"6+"],
  ["Damned Legionnaires",6,4,3,4,2,[10],[[1, {"10": 165}], [2, {"10": 180}]],0,"",0,"",1,"6+"],
  ["Darnath Lysander",5,6,2,4,7,[1],{"1": 160},0,"Meneur",0,"",1,"6+"],
  ["Desolation Squad",6,5,3,0,2,[5],[[1, {"5": 140}], [3, {"5": 150}]],0,"",0,"",1,"6+"],
  ["Dreadnought",6,9,2,0,8,[1],{"1": 135},0,"",1,"",3,"6+"],
  ["Drop Pod",0,7,3,0,8,[1],[[1, {"1": 60}], [4, {"1": 70}]],0,"",0,"",0,"6+"],
  ["Eliminator Squad",8,4,3,0,2,[3],[[1, {"3": 85}], [3, {"3": 95}]],0,"",0,"",1,"6+"],
  ["Eradicator Squad with Heavy Bolters",5,6,3,0,3,[3, 6],[[1, {"3": 100, "6": 215}], [3, {"3": 130, "6": 245}]],0,"",0,"",1,"6+"],
  ["Eradicator Squad with Melta Rifles",5,6,3,0,3,[3, 6],[[1, {"3": 110, "6": 200}], [3, {"3": 130, "6": 220}]],0,"",0,"",1,"6+"],
  ["Firestrike Servo-Turrets",5,6,2,0,6,[1, 2],{"1": 80, "2": 160},0,"",0,"",2,"6+"],
  ["Gladiator Lancer",10,10,3,0,12,[1],[[1, {"1": 160}], [3, {"1": 180}]],0,"",0,"",3,"6+"],
  ["Gladiator Reaper",10,10,3,0,12,[1],[[1, {"1": 165}], [3, {"1": 185}]],0,"",0,"",3,"6+"],
  ["Gladiator Valiant",10,10,3,0,12,[1],[[1, {"1": 165}], [3, {"1": 185}]],0,"",0,"",3,"6+"],
  ["Hammerfall Bunker",0,12,2,0,14,[1],{"1": 175},0,"",1,"",0,"6+"],
  ["Heavy Intercessor Squad",5,6,3,0,3,[5, 10],{"5": 115, "10": 230},0,"",0,"",2,"6+"],
  ["Hellblaster Squad",6,5,3,0,2,[5, 10],[[1, {"5": 115, "10": 230}], [3, {"5": 130, "10": 245}]],0,"",0,"",1,"6+"],
  ["Impulsor",12,9,3,0,11,[1],[[1, {"1": 90}], [4, {"1": 100}]],0,"",0,"",2,"6+"],
  ["Inceptor Squad",10,6,3,0,3,[3, 6],[[1, {"3": 130, "6": 260}], [3, {"3": 150, "6": 280}]],0,"",0,"",1,"6+"],
  ["Incursor Squad",8,4,3,0,2,[5, 10],[[1, {"5": 95, "10": 170}], [3, {"5": 105, "10": 180}]],0,"",0,"",1,"6+"],
  ["Infernus Squad",6,5,3,0,2,[5, 10],[[1, {"5": 95, "10": 190}], [3, {"5": 105, "10": 200}]],0,"",0,"",1,"6+"],
  ["Infiltrator Squad",8,4,3,0,2,[5, 10],{"5": 85, "10": 150},0,"",0,"",1,"6+"],
  ["Intercessor Squad",6,5,3,0,2,[5, 10],{"5": 80, "10": 150},0,"",0,"",2,"6+"],
  ["Invader ATVs",10,6,3,0,8,[1, 2],[[1, {"1": 65, "2": 130}], [3, {"1": 75, "2": 140}]],0,"",0,"",2,"6+"],
  ["Invictor Tactical Warsuit",10,9,3,0,12,[1],[[1, {"1": 145}], [3, {"1": 160}]],0,"",0,"",4,"6+"],
  ["Iron Father Feirros",5,6,2,0,6,[1],{"1": 105},5,"Meneur",0,"",1,"6+"],
  ["Judiciar",6,5,3,4,4,[1],{"1": 50},0,"Appui",0,"",1,"6+"],
  ["Kaius Konorius",6,5,2,4,5,[1],{"1": 100},0,"Meneur",0,"",1,"6+"],
  ["Kayvaan Shrike",12,4,3,4,5,[1],{"1": 95},0,"Meneur",0,"",1,"6+"],
  ["Kor’sarro Khan",6,5,3,4,5,[1],{"1": 80},0,"Meneur",0,"",1,"6+"],
  ["Land Raider",10,12,2,0,16,[1],[[1, {"1": 245}], [2, {"1": 265}]],0,"",0,"",5,"6+"],
  ["Land Raider Crusader",12,12,2,0,16,[1],[[1, {"1": 220}], [2, {"1": 240}]],0,"",0,"",5,"6+"],
  ["Land Raider Excelsior",10,12,2,5,16,[1],{"1": 250},0,"",1,"",5,"6+"],
  ["Land Raider Redeemer",12,12,2,0,16,[1],[[1, {"1": 260}], [2, {"1": 280}]],0,"",0,"",5,"6+"],
  ["Land Speeder",14,8,3,0,9,[1],[[1, {"1": 115}], [3, {"1": 125}]],0,"",0,"",3,"6+"],
  ["Librarian",6,5,3,0,4,[1],{"1": 75},0,"Meneur",0,"",1,"6+"],
  ["Librarian in Phobos Armour",8,4,3,0,4,[1],[[1, {"1": 85}], [3, {"1": 95}]],0,"Meneur",0,"",1,"6+"],
  ["Librarian in Terminator Armour",5,6,2,4,5,[1],{"1": 80},0,"Meneur",0,"",1,"6+"],
  ["Lieutenant",6,5,3,0,4,[1],{"1": 50},0,"Appui",0,"",1,"6+"],
  ["Lieutenant in Phobos Armour",8,4,3,0,4,[1],{"1": 40},0,"Appui",0,"",1,"6+"],
  ["Lieutenant with Combi-weapon",8,4,3,0,4,[1],{"1": 85},0,"",0,"",1,"6+"],
  ["Marneus Calgar",6,6,2,4,6,[1],{"1": 200},0,"Meneur",0,"",1,"6+"],
  ["Outrider Squad",12,6,3,0,4,[3, 6],{"3": 90, "6": 180},0,"",0,"",2,"6+"],
  ["Predator Annihilator",10,10,3,0,11,[1],[[1, {"1": 135}], [3, {"1": 145}]],0,"",1,"",3,"6+"],
  ["Predator Destructor",10,10,3,0,11,[1],[[1, {"1": 140}], [3, {"1": 150}]],0,"",1,"",3,"6+"],
  ["Razorback",12,9,3,0,10,[1],{"1": 95},0,"",1,"",2,"6+"],
  ["Redemptor Dreadnought",8,10,2,0,12,[1],[[1, {"1": 180}], [3, {"1": 200}]],0,"",0,"",4,"6+"],
  ["Reiver Squad",8,4,3,0,2,[5, 10],{"5": 85, "10": 165},0,"",0,"",1,"6+"],
  ["Relic Razorback",12,9,3,0,10,[1],{"1": 105},0,"",1,"",2,"6+"],
  ["Repulsor",10,12,3,0,16,[1],[[1, {"1": 200}], [3, {"1": 220}]],0,"",0,"",5,"6+"],
  ["Repulsor Executioner",10,12,3,0,16,[1],[[1, {"1": 270}], [3, {"1": 290}]],0,"",0,"",5,"6+"],
  ["Rhino",12,9,3,0,10,[1],[[1, {"1": 75}], [4, {"1": 85}]],0,"",0,"",2,"6+"],
  ["Rhino Primaris",12,9,3,0,10,[1],{"1": 95},0,"",1,"",3,"6+"],
  ["Roboute Guilliman",8,10,2,4,16,[1],{"1": 430},5,"",0,"",4,"5+"],
  ["Scout Bike Squad",12,5,4,0,3,[3, 6],{"3": 75, "6": 150},0,"",1,"",2,"6+"],
  ["Scout Squad",6,4,4,0,2,[5, 10],{"5": 65, "10": 120},0,"",0,"",1,"6+"],
  ["Sternguard Veteran Squad",6,5,3,0,2,[5, 10],[[1, {"5": 105, "10": 210}], [3, {"5": 120, "10": 225}]],0,"",0,"",1,"6+"],
  ["Storm Speeder Hailstrike",14,9,3,0,11,[1],[[1, {"1": 110}], [3, {"1": 120}]],0,"",0,"",3,"6+"],
  ["Storm Speeder Hammerstrike",14,9,3,0,11,[1],[[1, {"1": 140}], [3, {"1": 155}]],0,"",0,"",3,"6+"],
  ["Storm Speeder Thunderstrike",14,9,3,0,11,[1],[[1, {"1": 155}], [3, {"1": 170}]],0,"",0,"",3,"6+"],
  ["Stormhawk Interceptor",0,9,3,0,10,[1],{"1": 155},0,"",1,"",0,"6+"],
  ["Stormraven Gunship",14,10,3,0,14,[1],[[1, {"1": 280}], [2, {"1": 300}]],0,"",1,"",0,"6+"],
  ["Stormtalon Gunship",0,8,3,0,10,[1],{"1": 165},0,"",1,"",0,"6+"],
  ["Suboden Khan",12,6,3,4,8,[1],{"1": 105},0,"Meneur",0,"",2,"6+"],
  ["Techmarine",6,5,2,0,4,[1],{"1": 55},0,"Meneur",0,"",1,"6+"],
  ["Terminator Assault Squad",5,6,2,4,4,[5, 10],[[1, {"5": 170, "10": 360}], [3, {"5": 210, "10": 400}]],0,"",0,"",1,"6+"],
  ["Terminator Squad",5,6,2,4,3,[5, 10],[[1, {"5": 190, "10": 400}], [3, {"5": 230, "10": 440}]],0,"",0,"",1,"6+"],
  ["Thunderhawk Gunship",14,12,2,0,30,[1],[[1, {"1": 850}], [2, {"1": 950}]],0,"",0,"",0,"6+"],
  ["Tor Garadon",5,6,3,4,6,[1],{"1": 90},0,"Meneur",0,"",1,"6+"],
  ["Vanguard Veteran Squad",6,5,3,0,2,[5, 10],{"5": 120, "10": 240},0,"",1,"",1,"6+"],
  ["Vanguard Veteran Squad with Jump Packs",12,5,3,0,2,[5, 10],[[1, {"5": 100, "10": 210}], [3, {"5": 120, "10": 230}]],0,"",0,"",1,"6+"],
  ["Venerable Dreadnought",6,9,2,0,8,[1],{"1": 165},0,"",1,"",3,"6+"],
  ["Victrix Honour Guard",6,5,2,0,3,[3, 6],[[1, {"3": 120, "6": 250}], [3, {"3": 150, "6": 280}]],0,"",0,"",2,"6+"],
  ["Vindicator",9,11,2,0,11,[1],[[1, {"1": 185}], [3, {"1": 200}]],0,"",1,"",3,"6+"],
  ["Vulkan He’Stan",6,5,2,4,5,[1],{"1": 105},6,"Meneur",0,"",1,"6+"],
  ["Wardens of Ultramar",6,3,4,5,3,[6],{"6": 135},0,"Meneur",0,"",1,"6+"],
  ["Whirlwind",10,10,3,0,11,[1],[[1, {"1": 175}], [2, {"1": 195}]],0,"",1,"",3,"6+"]
];

/* WEAPONS : [unité, arme, "T"|"C", A, CT/CC, F, PA, D, drapeaux, portée] */
const WEAPONS = [
  ["Adrax Agatone","Drakkis","T","D6+3",0,5,1,"1","torrent","12\""],
  ["Adrax Agatone","Malleus Noctum","C","5",2,10,2,"3","dev","càc"],
  ["Aethon Shaan","Heavy Bolt Pistol","T","1",2,5,1,"1","","18\""],
  ["Aethon Shaan","Claws of Severax","C","7",2,5,2,"2","twin sust:2","càc"],
  ["Aggressor Squad","Auto Boltstorm Gauntlets","T","3",3,5,1,"1","twin","18\""],
  ["Aggressor Squad","Fragstorm grenade launcher","T","3",3,4,1,"1","blast","18\""],
  ["Aggressor Squad","➤ Flamestorm Gauntlets","T","3",0,4,1,"1","blast:2 torrent twin","12\""],
  ["Aggressor Squad","➤ Flamestorm Gauntlets - Close-quarters","T","3",0,4,1,"1","torrent twin","12\""],
  ["Aggressor Squad","Twin power fist","C","3",3,8,2,"2","twin","càc"],
  ["Ancient","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Ancient","➤ Bolt Rifle - Focused Fire","T","1",3,6,1,"2","heavy rf:1","24\""],
  ["Ancient","➤ Bolt Rifle - Saturation","T","2",3,5,1,"1","assault rf:1","24\""],
  ["Ancient","Ceramite Fists","C","4",3,5,0,"1","","càc"],
  ["Ancient","Power weapon","C","5",3,5,2,"1","","càc"],
  ["Ancient in Terminator Armour","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Ancient in Terminator Armour","Master-crafted power weapon","C","5",3,5,2,"2","","càc"],
  ["Apothecary","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Apothecary","Reductor Pistol","C","1",3,5,4,"2","extra","càc"],
  ["Apothecary","Servo-armature","C","4",3,5,0,"1","","càc"],
  ["Apothecary Biologis","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Apothecary Biologis","Servo-armature","C","4",3,5,0,"1","","càc"],
  ["Assault Intercessor Squad","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Assault Intercessor Squad","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Assault Intercessor Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Assault Intercessor Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Assault Intercessor Squad","Chainsword","C","4",3,5,1,"1","","càc"],
  ["Assault Intercessor Squad","Power fist","C","3",3,8,2,"2","","càc"],
  ["Assault Intercessor Squad","Power weapon","C","4",3,5,2,"1","","càc"],
  ["Assault Intercessor Squad","Thunder Hammer","C","3",4,8,2,"3","dev","càc"],
  ["Assault Intercessors with Jump Packs","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Assault Intercessors with Jump Packs","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Assault Intercessors with Jump Packs","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Assault Intercessors with Jump Packs","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Assault Intercessors with Jump Packs","Chainsword","C","4",3,5,1,"1","","càc"],
  ["Assault Intercessors with Jump Packs","Power fist","C","3",3,8,2,"2","","càc"],
  ["Assault Intercessors with Jump Packs","Power weapon","C","4",3,5,2,"1","","càc"],
  ["Astraeus","Astraeus las-ripper","T","2",3,12,3,"D3+3","","36\""],
  ["Astraeus","Ironhail Heavy Stubber","T","3",3,4,1,"1","rf:3","36\""],
  ["Astraeus","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Astraeus","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Astraeus","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Astraeus","Twin macro-accelerator cannon","T","12",3,10,1,"3","sust:1 twin","72\""],
  ["Astraeus","➤ Plasma eradicator (Standard)","T","3",3,7,2,"2","blast:2","36\""],
  ["Astraeus","➤ Plasma eradicator (Supercharge)","T","3",3,8,3,"3","blast:2 hazardous","36\""],
  ["Astraeus","Armoured Hull","C","6",4,8,0,"1","","càc"],
  ["Ballistus Dreadnought","Ballistus Lascannon","T","2",3,12,3,"D3+3","","48\""],
  ["Ballistus Dreadnought","Storm Bolters","T","4",3,5,1,"1","rf:4","24\""],
  ["Ballistus Dreadnought","➤ Ballistus Missile Launcher - Frag","T","D6+6",3,5,1,"1","blast:2","48\""],
  ["Ballistus Dreadnought","➤ Ballistus Missile Launcher - Krak","T","2",3,10,2,"D3+3","","48\""],
  ["Ballistus Dreadnought","Armoured Feet","C","5",3,7,0,"1","","càc"],
  ["Bladeguard Ancient","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Bladeguard Ancient","Relics of Battle","C","4",3,5,2,"2","","càc"],
  ["Bladeguard Veteran Squad","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Bladeguard Veteran Squad","Neo-volkite Pistol","T","1",3,5,0,"2","dev","12\""],
  ["Bladeguard Veteran Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Bladeguard Veteran Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Bladeguard Veteran Squad","Master-crafted power weapon","C","4",3,5,2,"2","","càc"],
  ["Brutalis Dreadnought","Bolt Rifles","T","4",3,5,1,"1","twin","24\""],
  ["Brutalis Dreadnought","Twin Icarus ironhail heavy stubber","T","3",3,4,1,"1","anti:3:vol rf:3 twin","36\""],
  ["Brutalis Dreadnought","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Brutalis Dreadnought","Twin multi-melta","T","2",3,10,3,"D3+2","melta:3 twin","18\""],
  ["Brutalis Dreadnought","Brutalis Fists","C","6",3,12,3,"D3+3","twin","càc"],
  ["Brutalis Dreadnought","Brutalis Talons","C","8",3,10,2,"2","sust:1 twin","càc"],
  ["Caanok Var","Storm Bolter","T","2",2,5,1,"1","rf:2","24\""],
  ["Caanok Var","Axiom","C","5",2,8,3,"2","","càc"],
  ["Captain","Heavy Bolt Pistol","T","1",2,5,1,"1","","18\""],
  ["Captain","Master-crafted bolter","T","2",2,5,1,"2","assault rf:1","24\""],
  ["Captain","Neo-volkite Pistol","T","1",2,5,0,"2","dev pistol","12\""],
  ["Captain","➤ Plasma pistol - standard","T","1",2,7,2,"1","","12\""],
  ["Captain","➤ Plasma pistol - supercharge","T","1",2,8,3,"2","hazardous","12\""],
  ["Captain","Master-crafted power weapon","C","6",2,6,2,"2","","càc"],
  ["Captain","Power fist","C","5",2,8,2,"2","","càc"],
  ["Captain in Gravis Armour","Boltstorm Gauntlet (tir)","T","3",2,5,1,"1","","12\""],
  ["Captain in Gravis Armour","Master-crafted Heavy Bolt Rifle","T","2",2,6,1,"3","assault heavy rf:1","30\""],
  ["Captain in Gravis Armour","Boltstorm Gauntlet (càc)","C","5",2,8,2,"2","","càc"],
  ["Captain in Gravis Armour","Master-crafted power weapon","C","6",2,6,2,"2","","càc"],
  ["Captain in Gravis Armour","Relic Blade","C","2",2,6,2,"2","extra","càc"],
  ["Captain in Gravis Armour","Relic Chainsword","C","3",2,5,1,"2","extra","càc"],
  ["Captain in Gravis Armour","Relic Fist","C","1",2,8,2,"2","extra","càc"],
  ["Captain in Phobos Armour","Bolt pistol","T","1",2,5,1,"1","","12\""],
  ["Captain in Phobos Armour","Instigator Bolt Carbine","T","2",2,5,2,"2","assault precision rf:1","24\""],
  ["Captain in Phobos Armour","Combat Knife","C","6",2,5,1,"1","precision sust:1","càc"],
  ["Captain in Terminator Armour","Storm bolter","T","2",2,5,1,"1","rf:2","24\""],
  ["Captain in Terminator Armour","➤ Combi-weapon - Damnatus","T","1",2,9,3,"D3+2","melta:2","12\""],
  ["Captain in Terminator Armour","➤ Combi-weapon - Infernus","T","3",0,4,0,"1","blast torrent","12\""],
  ["Captain in Terminator Armour","➤ Combi-weapon - Purgatus","T","2",2,7,2,"2","","24\""],
  ["Captain in Terminator Armour","Relic Fist","C","5",2,8,2,"2","","càc"],
  ["Captain in Terminator Armour","Relic Weapon","C","6",2,6,2,"2","","càc"],
  ["Captain on Bike","Bolt pistol","T","1",2,5,1,"1","","12\""],
  ["Captain on Bike","Combi-weapon","T","1",4,4,0,"1","anti:4:inf dev rf:1","24\""],
  ["Captain on Bike","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Captain on Bike","Inferno Pistol","T","1",3,8,3,"D3+2","melta:2","9\""],
  ["Captain on Bike","Master-crafted boltgun","T","2",2,4,0,"2","","24\""],
  ["Captain on Bike","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Captain on Bike","Twin boltgun","T","2",3,5,1,"1","twin","24\""],
  ["Captain on Bike","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Captain on Bike","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Captain on Bike","Astartes Chainsword","C","7",2,4,1,"1","","càc"],
  ["Captain on Bike","Close combat weapon","C","6",2,4,0,"1","","càc"],
  ["Captain on Bike","Power fist","C","5",2,8,2,"2","","càc"],
  ["Captain on Bike","Relic Weapon","C","6",2,5,2,"2","","càc"],
  ["Captain on Bike","Thunder Hammer","C","5",3,8,2,"3","dev","càc"],
  ["Captain on Bike","Twin lightning claws","C","6",2,5,2,"1","twin","càc"],
  ["Captain Titus","Bolt Pistol","T","1",2,5,1,"1","","12\""],
  ["Captain Titus","Master-crafted Bolter","T","2",2,5,1,"2","assault rf:1 heavy","24\""],
  ["Captain Titus","Master-crafted Chainsword","C","8",2,5,1,"2","","càc"],
  ["Captain with Jump Pack","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Captain with Jump Pack","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Captain with Jump Pack","➤ Plasma pistol - standard","T","1",2,7,2,"1","","12\""],
  ["Captain with Jump Pack","➤ Plasma pistol - supercharge","T","1",2,8,3,"2","hazardous","12\""],
  ["Captain with Jump Pack","Astartes Chainsword","C","8",2,5,1,"1","","càc"],
  ["Captain with Jump Pack","Power fist","C","5",2,8,2,"2","","càc"],
  ["Captain with Jump Pack","Relic Weapon","C","6",2,6,2,"2","","càc"],
  ["Captain with Jump Pack","Thunder Hammer","C","5",3,8,2,"3","dev","càc"],
  ["Cato Sicarius","Artisan Plasma Pistol","T","1",2,8,3,"2","","12\""],
  ["Cato Sicarius","➤ Talassarian Tempest Blade - Strike","C","4",2,6,3,"3","dev","càc"],
  ["Cato Sicarius","➤ Talassarian Tempest Blade - Coup de Grace","C","6",2,5,2,"2","precision","càc"],
  ["Cato Sicarius","➤ Talassarian Tempest Blade - Sweep","C","9",2,5,2,"1","sust:1","càc"],
  ["Centurion Assault Squad","Centurion Bolters","T","3",3,5,1,"1","rf:3 twin","24\""],
  ["Centurion Assault Squad","Twin flamer","T","3",0,4,0,"1","blast torrent twin","12\""],
  ["Centurion Assault Squad","Twin meltagun","T","1",3,9,3,"D3+2","melta:2 twin","12\""],
  ["Centurion Assault Squad","Siege Drills","C","3",3,10,2,"3","twin","càc"],
  ["Centurion Devastator Squad","Centurion Bolters","T","3",3,5,1,"1","rf:3 twin","24\""],
  ["Centurion Devastator Squad","Centurion missile launcher","T","2",3,9,2,"3","blast","36\""],
  ["Centurion Devastator Squad","Grav-cannon","T","3",3,6,1,"3","anti:2:veh","24\""],
  ["Centurion Devastator Squad","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Centurion Devastator Squad","Twin lascannon","T","1",3,12,3,"D6+1","twin","48\""],
  ["Centurion Devastator Squad","Centurion Fists","C","3",4,5,1,"2","","càc"],
  ["Chaplain","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Chaplain","Crozius arcanum","C","5",2,6,1,"2","","càc"],
  ["Chaplain in Terminator Armour","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Chaplain in Terminator Armour","Crozius arcanum","C","5",2,6,1,"2","","càc"],
  ["Chaplain on Bike","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Chaplain on Bike","Twin bolt rifle","T","2",3,5,1,"1","rf:2 twin","24\""],
  ["Chaplain on Bike","Crozius arcanum","C","5",2,6,1,"2","","càc"],
  ["Chaplain with Jump Pack","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Chaplain with Jump Pack","Crozius arcanum","C","5",2,6,1,"2","","càc"],
  ["Chief Librarian Tigurius","Bolt Pistol","T","1",2,5,1,"1","","12\""],
  ["Chief Librarian Tigurius","Storm of the Emperor’s Wrath","T","D3+6",2,6,2,"2","psychic blast","18\""],
  ["Chief Librarian Tigurius","Rod of Tigurius","C","5",2,7,2,"2","psychic","càc"],
  ["Company Heroes","Master-crafted Bolt Pistol","T","1",3,5,1,"2","","12\""],
  ["Company Heroes","Master-crafted Bolt Rifle","T","2",3,5,1,"2","assault rf:1","24\""],
  ["Company Heroes","Master-crafted Heavy Bolter","T","4",3,6,1,"2","assault heavy rf:2 sust:1","36\""],
  ["Company Heroes","Combat Knife","C","5",3,5,1,"1","","càc"],
  ["Company Heroes","Master-crafted Power Weapon","C","6",2,6,2,"2","precision","càc"],
  ["Damned Legionnaires","Bolt pistol","T","1",3,4,0,"1","ignorescover pistol","12\""],
  ["Damned Legionnaires","Boltgun","T","2",3,4,0,"1","ignorescover","24\""],
  ["Damned Legionnaires","Flamer","T","D6",0,4,0,"1","ignorescover torrent","12\""],
  ["Damned Legionnaires","Heavy flamer","T","D6",0,5,1,"1","ignorescover torrent","12\""],
  ["Damned Legionnaires","Meltagun","T","1",3,9,4,"D6","melta:2","12\""],
  ["Damned Legionnaires","Multi-melta","T","2",4,9,4,"D6","heavy melta:2","18\""],
  ["Damned Legionnaires","➤ Plasma gun - Standard","T","1",3,7,2,"1","rf:1","24\""],
  ["Damned Legionnaires","➤ Plasma gun - Supercharge","T","1",3,8,3,"2","hazardous rf:1","24\""],
  ["Damned Legionnaires","➤ Plasma pistol - Standard","T","1",3,7,2,"1","pistol","12\""],
  ["Damned Legionnaires","➤ Plasma pistol - Supercharge","T","1",3,8,3,"2","hazardous pistol","12\""],
  ["Damned Legionnaires","Astartes chainsword","C","5",3,4,1,"1","","càc"],
  ["Damned Legionnaires","Close combat weapon","C","3",3,4,0,"1","","càc"],
  ["Damned Legionnaires","Power weapon","C","3",3,5,2,"1","","càc"],
  ["Darnath Lysander","Fist of Dorn","C","5",2,10,3,"3","dev","càc"],
  ["Desolation Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Desolation Squad","Castellan Launcher","T","2",3,5,1,"1","heavy","24\""],
  ["Desolation Squad","Superfrag Rocket Launcher","T","4",3,5,1,"1","blast heavy","48\""],
  ["Desolation Squad","Superkrak Rocket Launcher","T","1",3,10,2,"D3+3","heavy","48\""],
  ["Desolation Squad","Vengor launcher","T","4",3,7,1,"2","blast heavy indirect","48\""],
  ["Desolation Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Dreadnought","Assault Cannon","T","6",3,6,2,"1","sust:1","24\""],
  ["Dreadnought","Heavy Flamer","T","3",0,5,1,"1","blast:2 torrent","12\""],
  ["Dreadnought","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Dreadnought","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Dreadnought","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Dreadnought","➤ Heavy Plasma Cannon (Standard)","T","3",3,9,2,"2","blast heavy","36\""],
  ["Dreadnought","➤ Heavy Plasma Cannon (Supercharge)","T","3",3,10,3,"3","blast hazardous heavy","36\""],
  ["Dreadnought","➤ Missile Launcher (Frag)","T","4",3,4,1,"1","blast","48\""],
  ["Dreadnought","➤ Missile Launcher (Krak)","T","1",3,10,2,"D3+3","","48\""],
  ["Dreadnought","Crushing Feet","C","5",3,6,0,"1","","càc"],
  ["Dreadnought","Dreadnought Fist","C","5",3,12,2,"3","","càc"],
  ["Eliminator Squad","Bolt Sniper Rifle","T","1",3,6,2,"3","heavy precision","36\""],
  ["Eliminator Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Eliminator Squad","Instigator Bolt Carbine","T","2",3,5,2,"2","precision rf:2","24\""],
  ["Eliminator Squad","Las fusil","T","1",3,10,3,"D3+3","heavy","36\""],
  ["Eliminator Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Eradicator Squad with Heavy Bolters","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Eradicator Squad with Heavy Bolters","Heavy Bolter","T","3",3,6,1,"2","heavy rf:2 sust:1","36\""],
  ["Eradicator Squad with Heavy Bolters","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Eradicator Squad with Melta Rifles","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Eradicator Squad with Melta Rifles","➤ Melta Rifle","T","1",3,10,3,"D3+2","melta:2","18\""],
  ["Eradicator Squad with Melta Rifles","➤ Melta Rifle HUNTER:Monster/Vehicle","T","1",2,12,3,"D3+2","melta:2","18\""],
  ["Eradicator Squad with Melta Rifles","➤ Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Eradicator Squad with Melta Rifles","➤ Multi-melta HUNTER:Monster/Vehicle","T","2",2,12,3,"D3+2","melta:3","18\""],
  ["Eradicator Squad with Melta Rifles","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Firestrike Servo-Turrets","Twin Firestrike Autocannon","T","4",2,9,1,"3","rf:2 twin","48\""],
  ["Firestrike Servo-Turrets","Twin Firestrike Las-talon","T","2",2,10,3,"D3+3","twin","36\""],
  ["Firestrike Servo-Turrets","Hovering Bulk","C","3",3,5,0,"1","","càc"],
  ["Gladiator Lancer","Defensive Array","T","6",3,5,1,"1","rf:6","24\""],
  ["Gladiator Lancer","Lancer Laser Destroyer","T","2",3,14,3,"D6+3","heavy","72\""],
  ["Gladiator Lancer","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Gladiator Reaper","Defensive Array","T","12",3,5,1,"1","rf:12","24\""],
  ["Gladiator Reaper","Twin Heavy Onslaught Gatling Cannon","T","12",3,6,1,"1","sust:2 twin","24\""],
  ["Gladiator Reaper","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Gladiator Valiant","Defensive Array","T","6",3,5,1,"1","rf:6","24\""],
  ["Gladiator Valiant","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Gladiator Valiant","Twin Las-talon","T","2",3,10,3,"D3+3","twin","36\""],
  ["Gladiator Valiant","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Hammerfall Bunker","Hammerfall Heavy Bolter Array","T","6",4,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Hammerfall Bunker","Hammerfall Heavy Flamer Array","T","6",0,5,1,"1","blast:2 torrent twin","12\""],
  ["Hammerfall Bunker","➤ Hammerfall Missile Launcher - Superfrag","T","7",4,5,1,"1","blast","48\""],
  ["Hammerfall Bunker","➤ Hammerfall Missile Launcher - Superkrak","T","2",4,10,2,"D3+3","","48\""],
  ["Heavy Intercessor Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Heavy Intercessor Squad","Heavy Bolt Rifle","T","2",3,5,1,"2","heavy rf:1","30\""],
  ["Heavy Intercessor Squad","Heavy Bolter","T","3",3,5,1,"2","heavy rf:2 sust:1","36\""],
  ["Heavy Intercessor Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Hellblaster Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Hellblaster Squad","➤ Plasma Incinerator - Standard","T","2",3,7,2,"2","assault rf:1","24\""],
  ["Hellblaster Squad","➤ Plasma Incinerator - Supercharge","T","2",3,8,3,"2","assault hazardous rf:1","24\""],
  ["Hellblaster Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Hellblaster Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Hellblaster Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Impulsor","Fragstorm Grenade Launchers","T","6",3,4,1,"1","blast:2","18\""],
  ["Impulsor","Ironhail Heavy Stubber","T","3",3,4,1,"1","rf:3","36\""],
  ["Impulsor","Ironhail Skytalon Array","T","6",3,4,1,"1","rf:6","36\""],
  ["Impulsor","Storm Bolters","T","4",3,5,1,"1","rf:4","24\""],
  ["Impulsor","➤ Bellicatus Missile Array - Frag","T","4",3,4,1,"1","blast","48\""],
  ["Impulsor","➤ Bellicatus Missile Array - Icarus","T","3",3,6,1,"2","anti:2:vol","48\""],
  ["Impulsor","➤ Bellicatus Missile Array - Krak","T","1",3,10,2,"D3+3","","48\""],
  ["Impulsor","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Inceptor Squad","Assault Bolters","T","3",3,5,1,"2","assault sust:2 twin","18\""],
  ["Inceptor Squad","➤ Plasma Exterminators - Standard","T","2",3,7,2,"2","assault twin","18\""],
  ["Inceptor Squad","➤ Plasma Exterminators - Supercharge","T","2",3,8,3,"3","assault hazardous twin","18\""],
  ["Inceptor Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Incursor Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Incursor Squad","Occulus Bolt Carbine","T","2",3,5,1,"1","assault ignorescover","24\""],
  ["Incursor Squad","Paired Combat Blades","C","3",3,5,1,"1","sust:1","càc"],
  ["Infernus Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Infernus Squad","Pyreblaster","T","3",0,5,1,"1","blast torrent","12\""],
  ["Infernus Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Infiltrator Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Infiltrator Squad","Marksman Bolt Carbine","T","2",3,5,1,"1","precision rf:1","24\""],
  ["Infiltrator Squad","Ceramite Fists","C","3",3,5,0,"1","","càc"],
  ["Intercessor Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Intercessor Squad","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Intercessor Squad","➤ Bolt Rifle - Focused Fire","T","1",3,6,1,"2","heavy rf:1","24\""],
  ["Intercessor Squad","➤ Bolt Rifle - Saturation","T","2",3,5,1,"1","assault rf:1","24\""],
  ["Intercessor Squad","➤ Grenade Launcher - Frag","T","4",3,4,1,"1","blast","24\""],
  ["Intercessor Squad","➤ Grenade Launcher - Krak","T","1",3,10,2,"3","rf:1","24\""],
  ["Intercessor Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Intercessor Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Intercessor Squad","Chainsword","C","5",3,5,1,"1","","càc"],
  ["Intercessor Squad","Knives and Fists","C","3",3,5,0,"1","","càc"],
  ["Intercessor Squad","Power fist","C","3",3,8,2,"2","","càc"],
  ["Intercessor Squad","Power weapon","C","4",3,5,2,"1","","càc"],
  ["Intercessor Squad","Thunder Hammer","C","3",4,8,2,"3","dev","càc"],
  ["Invader ATVs","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Invader ATVs","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Invader ATVs","Onslaught gatling cannon","T","8",3,5,1,"1","","24\""],
  ["Invader ATVs","Twin Bolt Rifle","T","2",3,5,1,"1","assault rf:2 twin","24\""],
  ["Invader ATVs","Armoured Impact","C","4",3,5,0,"1","","càc"],
  ["Invictor Tactical Warsuit","Fragstorm grenade launcher","T","3",3,4,1,"1","blast","18\""],
  ["Invictor Tactical Warsuit","Heavy Bolter","T","3",3,5,1,"2","rf:2 sust:1","36\""],
  ["Invictor Tactical Warsuit","Incendium Cannon","T","4",0,6,1,"2","blast:2 torrent","12\""],
  ["Invictor Tactical Warsuit","Ironhail Heavy Stubbers","T","6",3,4,1,"1","rf:6","36\""],
  ["Invictor Tactical Warsuit","Twin Ironhail Autocannon","T","4",3,9,1,"3","twin","48\""],
  ["Invictor Tactical Warsuit","Invictor Fist","C","5",3,12,2,"3","","càc"],
  ["Iron Father Feirros","Bolt Pistol","T","1",2,5,1,"1","","12\""],
  ["Iron Father Feirros","Gorgon’s Wrath","T","3",2,6,1,"2","rf:2 sust:2","36\""],
  ["Iron Father Feirros","Harrowhand","C","6",3,7,2,"2","","càc"],
  ["Iron Father Feirros","Medusan Manipuli","C","2",3,10,2,"3","extra","càc"],
  ["Judiciar","Absolvor bolt pistol","T","1",3,5,2,"2","","18\""],
  ["Judiciar","Executioner Relic Blade","C","5",2,7,2,"2","dev precision","càc"],
  ["Kaius Konorius","Heavy Bolt Pistol","T","1",2,5,1,"1","","18\""],
  ["Kaius Konorius","➤ Severance and Rebuke - Strike","C","5",2,10,3,"3","precision","càc"],
  ["Kaius Konorius","➤ Severance and Rebuke - Sweep","C","6",2,6,3,"2","","càc"],
  ["Kayvaan Shrike","Blackout","T","1",2,5,1,"2","precision","18\""],
  ["Kayvaan Shrike","Raven’s Talons","C","7",2,5,2,"2","precision twin","càc"],
  ["Kor’sarro Khan","Anzuq","T","2",3,4,1,"2","anti:4:inf","18\""],
  ["Kor’sarro Khan","Bolt Pistol","T","1",2,5,1,"1","","12\""],
  ["Kor’sarro Khan","Moonfang","C","6",2,6,3,"2","anti:5:perso precision dev","càc"],
  ["Land Raider","Godhammer Lascannon","T","2",3,12,3,"D3+3","","48\""],
  ["Land Raider","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Land Raider","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Land Raider","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Land Raider","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Land Raider","Armoured Tracks","C","6",4,8,0,"1","","càc"],
  ["Land Raider Crusader","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Land Raider Crusader","Hurricane Bolter","T","6",3,5,1,"1","rf:6 twin","24\""],
  ["Land Raider Crusader","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Land Raider Crusader","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Land Raider Crusader","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Land Raider Crusader","Armoured Tracks","C","6",4,8,0,"1","","càc"],
  ["Land Raider Excelsior","Godhammer Lascannon","T","2",3,12,3,"D3+3","","48\""],
  ["Land Raider Excelsior","Grav-cannon","T","3",3,6,1,"3","anti:2:veh","24\""],
  ["Land Raider Excelsior","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Land Raider Excelsior","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Land Raider Excelsior","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Land Raider Excelsior","➤ Combi-weapon (Damnatus)","T","1",3,9,3,"D3+2","","12\""],
  ["Land Raider Excelsior","➤ Combi-weapon (Infernus)","T","3",0,4,0,"1","blast torrent","12\""],
  ["Land Raider Excelsior","➤ Combi-weapon (Purgatus)","T","2",3,7,2,"2","melta:2","24\""],
  ["Land Raider Excelsior","Armoured Tracks","C","6",4,8,0,"1","","càc"],
  ["Land Raider Redeemer","Flamestorm Cannon","T","4",0,6,2,"2","blast:2 torrent","12\""],
  ["Land Raider Redeemer","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Land Raider Redeemer","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Land Raider Redeemer","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Land Raider Redeemer","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Land Raider Redeemer","Armoured Tracks","C","6",4,8,0,"1","","càc"],
  ["Land Speeder","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Land Speeder","Onslaught gatling cannon","T","8",3,5,1,"1","","24\""],
  ["Land Speeder","Pyrecannon","T","4",0,6,1,"1","blast:2 torrent","12\""],
  ["Land Speeder","Stormfury Missile Launcher","T","1",3,10,3,"D3+3","","48\""],
  ["Land Speeder","Armoured Impact","C","3",4,6,0,"1","","càc"],
  ["Librarian","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Librarian","➤ Smite - Focused Witchfire","T","D3+3",3,6,2,"2","dev hazardous psychic","24\""],
  ["Librarian","➤ Smite - Witchfire","T","D6",3,6,1,"2","psychic","24\""],
  ["Librarian","Force weapon [Psychic]","C","4",3,6,2,"2","psychic","càc"],
  ["Librarian in Phobos Armour","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Librarian in Phobos Armour","➤ Smite - Focused Witchfire","T","D3+3",3,6,2,"2","dev hazardous psychic","24\""],
  ["Librarian in Phobos Armour","➤ Smite - Witchfire","T","D6",3,6,1,"2","psychic","24\""],
  ["Librarian in Phobos Armour","Force weapon [Psychic]","C","4",3,6,2,"2","psychic","càc"],
  ["Librarian in Terminator Armour","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Librarian in Terminator Armour","➤ Smite - Focused Witchfire","T","D3+3",3,6,2,"2","dev hazardous psychic","24\""],
  ["Librarian in Terminator Armour","➤ Smite - Witchfire","T","D6",3,6,1,"2","psychic","24\""],
  ["Librarian in Terminator Armour","Force weapon [Psychic]","C","4",3,6,2,"2","psychic","càc"],
  ["Lieutenant","Bolt pistol","T","1",2,5,1,"1","","12\""],
  ["Lieutenant","Heavy Bolt Pistol","T","1",2,5,1,"1","","18\""],
  ["Lieutenant","Master-crafted bolter","T","2",2,5,1,"2","","24\""],
  ["Lieutenant","Neo-volkite Pistol","T","1",2,5,0,"2","dev pistol","12\""],
  ["Lieutenant","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Lieutenant","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Lieutenant","Ceramite Fists","C","5",2,5,0,"1","","càc"],
  ["Lieutenant","Master-crafted Power Weapon","C","5",2,6,2,"2","","càc"],
  ["Lieutenant","Master-crafted power weapon","C","6",2,6,2,"2","","càc"],
  ["Lieutenant","Power fist","C","4",2,8,2,"2","","càc"],
  ["Lieutenant in Phobos Armour","Master-crafted Bolt Carbine","T","2",2,5,1,"2","assault rf:1","24\""],
  ["Lieutenant in Phobos Armour","Special-issue Bolt Pistol","T","1",2,5,2,"2","precision","12\""],
  ["Lieutenant in Phobos Armour","Monomolecular Combat Blades","C","6",2,5,1,"1","precision sust:1","càc"],
  ["Lieutenant with Combi-weapon","➤ Combi-weapon - Bolter","T","2",2,5,1,"2","assault rf:1","24\""],
  ["Lieutenant with Combi-weapon","➤ Combi-weapon - Flamer","T","3",0,5,1,"1","assault blast torrent","12\""],
  ["Lieutenant with Combi-weapon","Paired Combat Blades","C","6",2,5,1,"1","sust:1","càc"],
  ["Marneus Calgar","Gauntlets of Ultramar","T","4",2,5,2,"2","twin","18\""],
  ["Marneus Calgar","Gauntlets of Ultramar","C","6",2,10,3,"3","twin","càc"],
  ["Marneus Calgar","➤ Gauntlets of Ultramar - Overhead Smash","C","1",2,14,3,"D3+3","extra twin","càc"],
  ["Outrider Squad","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Outrider Squad","Twin bolt rifle","T","2",2,5,1,"1","assault rf:2 twin","24\""],
  ["Outrider Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Outrider Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Outrider Squad","Chainsword","C","4",3,5,1,"1","","càc"],
  ["Outrider Squad","Power weapon","C","3",3,5,2,"1","","càc"],
  ["Outrider Squad","Thunder Hammer","C","3",4,8,2,"3","dev","càc"],
  ["Predator Annihilator","Heavy Bolter","T","3",3,5,1,"2","rf:2 sust:1","36\""],
  ["Predator Annihilator","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Predator Annihilator","Lascannon","T","1",3,12,3,"D3+3","","48\""],
  ["Predator Annihilator","Predator Twin Lascannon","T","1",3,14,3,"D3+3","twin","48\""],
  ["Predator Annihilator","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Predator Annihilator","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Predator Destructor","Heavy Bolter","T","3",3,5,1,"2","sust:1","36\""],
  ["Predator Destructor","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Predator Destructor","Lascannon","T","1",3,12,3,"D3+3","","48\""],
  ["Predator Destructor","Predator Autocannon","T","4",3,9,1,"3","rf:2","48\""],
  ["Predator Destructor","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Predator Destructor","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Razorback","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Razorback","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Razorback","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Razorback","Twin lascannon","T","1",3,12,3,"D6+1","twin","48\""],
  ["Razorback","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Redemptor Dreadnought","Fragstorm Grenade Launchers","T","6",3,4,1,"1","blast:2","18\""],
  ["Redemptor Dreadnought","Heavy Flamer","T","3",0,5,1,"1","blast:2 torrent","12\""],
  ["Redemptor Dreadnought","Heavy Onslaught Gatling Cannon","T","12",3,6,1,"1","sust:2","24\""],
  ["Redemptor Dreadnought","Icarus Rocket Pod","T","3",3,6,1,"2","anti:2:vol","24\""],
  ["Redemptor Dreadnought","Onslaught gatling cannon","T","8",3,5,1,"1","","24\""],
  ["Redemptor Dreadnought","Storm Bolters","T","4",3,5,1,"1","rf:4","24\""],
  ["Redemptor Dreadnought","➤ Macro Plasma Incinerator - Standard","T","D3+3",3,9,3,"2","blast","36\""],
  ["Redemptor Dreadnought","➤ Macro Plasma Incinerator - Supercharge","T","D3+3",3,10,4,"3","blast hazardous","36\""],
  ["Redemptor Dreadnought","Redemptor Fist","C","5",3,12,3,"D3+3","","càc"],
  ["Reiver Squad","Bolt Carbine","T","3",3,5,1,"1","assault precision","18\""],
  ["Reiver Squad","Special-issue Bolt Pistol","T","1",3,5,2,"1","precision","12\""],
  ["Reiver Squad","Monomolecular Combat Knife","C","4",3,5,1,"1","precision","càc"],
  ["Relic Razorback","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Relic Razorback","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Relic Razorback","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Relic Razorback","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Relic Razorback","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Relic Razorback","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Relic Razorback","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Repulsor","Defensive Array","T","18",3,5,1,"1","","24\""],
  ["Repulsor","Heavy Onslaught Gatling Cannon","T","12",3,6,1,"1","sust:2","24\""],
  ["Repulsor","Hunter-slayer missile","T","1",2,14,3,"D3+3","indirect oneshot","48\""],
  ["Repulsor","Las-talon","T","2",3,10,3,"D3+3","","36\""],
  ["Repulsor","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Repulsor","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Repulsor","Armoured Hull","C","6",4,8,0,"1","","càc"],
  ["Repulsor Executioner","Defensive Array","T","18",3,5,1,"1","","24\""],
  ["Repulsor Executioner","Heavy Laser Destroyer","T","2",3,16,4,"D6+4","dev heavy","72\""],
  ["Repulsor Executioner","Heavy Onslaught Gatling Cannon","T","12",3,6,1,"1","sust:2","24\""],
  ["Repulsor Executioner","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Repulsor Executioner","➤ Macro Plasma Incinerator - Standard","T","D3+3",3,9,3,"2","blast","36\""],
  ["Repulsor Executioner","➤ Macro Plasma Incinerator - Supercharge","T","D3+3",3,10,4,"3","blast hazardous","36\""],
  ["Repulsor Executioner","Armoured Hull","C","6",4,8,0,"1","","càc"],
  ["Rhino","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Rhino","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Rhino","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Rhino Primaris","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Rhino Primaris","➤ Twin Plasma Gun (Standard)","T","1",3,7,2,"1","rf:1 twin","24\""],
  ["Rhino Primaris","➤ Twin Plasma Gun (Supercharge)","T","1",3,8,3,"2","hazardous rf:1 twin","24\""],
  ["Rhino Primaris","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Roboute Guilliman","Hand of Dominion","T","4",2,6,2,"2","rf:2 sust:1","36\""],
  ["Roboute Guilliman","Emperor’s Sword","C","10",2,10,3,"2","dev","càc"],
  ["Roboute Guilliman","Hand of Dominion","C","7",2,14,4,"4","lethal","càc"],
  ["Scout Bike Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Scout Bike Squad","Grav-pistol","T","1",3,2,1,"3","anti:2:veh","12\""],
  ["Scout Bike Squad","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Scout Bike Squad","Inferno Pistol","T","1",3,8,3,"D3+2","melta:2","9\""],
  ["Scout Bike Squad","Shotgun","T","2",3,4,1,"1","assault blast","18\""],
  ["Scout Bike Squad","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Scout Bike Squad","Twin boltgun","T","2",3,5,1,"1","twin","24\""],
  ["Scout Bike Squad","➤ Combi-weapon (Damnatus)","T","1",3,9,3,"D3+2","","12\""],
  ["Scout Bike Squad","➤ Combi-weapon (Infernus)","T","3",0,4,0,"1","blast torrent","12\""],
  ["Scout Bike Squad","➤ Combi-weapon (Purgatus)","T","2",3,7,2,"2","melta:2","24\""],
  ["Scout Bike Squad","➤ Grenade Launcher - Frag","T","4",3,4,1,"1","blast","24\""],
  ["Scout Bike Squad","➤ Grenade Launcher - Krak","T","1",3,10,2,"3","rf:1","24\""],
  ["Scout Bike Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Scout Bike Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Scout Bike Squad","Chainsword","C","4",3,4,1,"1","","càc"],
  ["Scout Bike Squad","Combat Knife","C","3",3,4,1,"1","","càc"],
  ["Scout Bike Squad","Power fist","C","2",3,8,2,"2","","càc"],
  ["Scout Bike Squad","Power weapon","C","3",3,4,2,"1","","càc"],
  ["Scout Bike Squad","Thunder Hammer","C","2",4,8,2,"3","dev","càc"],
  ["Scout Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Scout Squad","Boltgun","T","1",3,5,1,"1","rf:1","24\""],
  ["Scout Squad","Heavy Bolter","T","3",4,5,1,"2","heavy rf:2 sust:1","36\""],
  ["Scout Squad","Shotgun","T","2",3,4,1,"1","assault blast","18\""],
  ["Scout Squad","Sniper Rifle","T","1",3,5,2,"2","heavy precision","36\""],
  ["Scout Squad","➤ Missile Launcher - Frag","T","4",4,4,1,"1","blast heavy","48\""],
  ["Scout Squad","➤ Missile Launcher - Krak","T","1",4,10,2,"D3+3","","48\""],
  ["Scout Squad","Chainsword","C","4",3,4,1,"1","","càc"],
  ["Scout Squad","Combat Knife","C","3",3,4,1,"1","","càc"],
  ["Sternguard Veteran Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Sternguard Veteran Squad","Heavy Bolter","T","3",3,5,1,"2","heavy rf:2 sust:1","36\""],
  ["Sternguard Veteran Squad","Pyrecannon","T","4",0,6,1,"1","blast:2 torrent","12\""],
  ["Sternguard Veteran Squad","➤ Artificer Firearm - Damnatus","T","1",3,9,3,"D3+2","assault melta:2","12\""],
  ["Sternguard Veteran Squad","➤ Artificer Firearm - Infernus","T","2",3,5,1,"1","assault rf:2","24\""],
  ["Sternguard Veteran Squad","➤ Artificer Firearm - Purgatus","T","1",3,7,2,"2","assault rf:1","24\""],
  ["Sternguard Veteran Squad","Ceramite Fists","C","4",3,5,0,"1","","càc"],
  ["Sternguard Veteran Squad","Chainsword","C","5",3,5,1,"1","","càc"],
  ["Sternguard Veteran Squad","Power fist","C","4",3,8,2,"2","","càc"],
  ["Sternguard Veteran Squad","Power weapon","C","5",3,5,2,"1","","càc"],
  ["Storm Speeder Hailstrike","Fragstorm Grenade Launchers","T","6",3,4,1,"1","blast:2","18\""],
  ["Storm Speeder Hailstrike","Ironhail Heavy Stubber Array","T","6",3,4,1,"1","ignorescover rf:6","36\""],
  ["Storm Speeder Hailstrike","Onslaught gatling cannon","T","8",3,5,1,"1","","24\""],
  ["Storm Speeder Hailstrike","Armoured Impact","C","3",4,6,0,"1","","càc"],
  ["Storm Speeder Hammerstrike","Hammerstrike Missile Launcher","T","2",3,10,3,"D3+2","","36\""],
  ["Storm Speeder Hammerstrike","Krakstorm Grenade Launchers","T","2",3,9,1,"2","","18\""],
  ["Storm Speeder Hammerstrike","Melta Destroyer","T","3",3,10,3,"D3+2","melta:3","18\""],
  ["Storm Speeder Hammerstrike","Armoured Impact","C","3",4,6,0,"1","","càc"],
  ["Storm Speeder Thunderstrike","Stormfury Missile Launcher","T","2",3,10,3,"D3+3","","48\""],
  ["Storm Speeder Thunderstrike","Thunderstrike Icarus Rocket Pod","T","6",3,6,1,"2","anti:2:vol","24\""],
  ["Storm Speeder Thunderstrike","Thunderstrike Las-talon","T","2",3,10,3,"D3+3","","36\""],
  ["Storm Speeder Thunderstrike","Armoured Impact","C","3",4,6,0,"1","","càc"],
  ["Stormhawk Interceptor","Icarus Stormcannon","T","6",3,7,1,"2","anti:2:vol","48\""],
  ["Stormhawk Interceptor","Las-talon","T","2",3,10,3,"D3+3","","36\""],
  ["Stormhawk Interceptor","Skyhammer Missile Launcher","T","3",3,8,1,"2","anti:2:vol","48\""],
  ["Stormhawk Interceptor","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Stormhawk Interceptor","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Stormhawk Interceptor","➤ Typhoon missile launcher (frag)","T","6",3,4,1,"1","blast:2","48\""],
  ["Stormhawk Interceptor","➤ Typhoon missile launcher (krak)","T","2",3,10,2,"D3+3","","48\""],
  ["Stormhawk Interceptor","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Stormraven Gunship","Hurricane Bolter","T","6",3,5,1,"1","rf:6 twin","24\""],
  ["Stormraven Gunship","Stormstrike Missile Launcher","T","1",3,10,2,"3","","48\""],
  ["Stormraven Gunship","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Stormraven Gunship","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Stormraven Gunship","Twin lascannon","T","1",3,12,3,"D6+1","twin","48\""],
  ["Stormraven Gunship","Twin multi-melta","T","2",3,10,4,"D3+2","melta:3 twin","18\""],
  ["Stormraven Gunship","➤ Twin Heavy Plasma Cannon (Standard)","T","3",3,9,2,"2","blast heavy twin","36\""],
  ["Stormraven Gunship","➤ Twin Heavy Plasma Cannon (Supercharge)","T","3",3,10,3,"3","blast hazardous heavy twin","36\""],
  ["Stormraven Gunship","➤ Typhoon missile launcher (frag)","T","6",3,4,1,"1","blast:2","48\""],
  ["Stormraven Gunship","➤ Typhoon missile launcher (krak)","T","2",3,10,2,"D3+3","","48\""],
  ["Stormraven Gunship","Armoured Hull","C","6",4,8,0,"1","","càc"],
  ["Stormtalon Gunship","Skyhammer Missile Launcher","T","3",3,8,1,"2","anti:2:vol","48\""],
  ["Stormtalon Gunship","Twin assault cannon","T","6",3,6,2,"1","sust:1 twin","24\""],
  ["Stormtalon Gunship","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Stormtalon Gunship","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Stormtalon Gunship","➤ Typhoon missile launcher (frag)","T","6",3,4,1,"1","blast:2","48\""],
  ["Stormtalon Gunship","➤ Typhoon missile launcher (krak)","T","2",3,10,2,"D3+3","","48\""],
  ["Stormtalon Gunship","Armoured Hull","C","3",4,6,0,"1","","càc"],
  ["Suboden Khan","Onslaught gatling cannon","T","8",2,5,0,"1","dev","24\""],
  ["Suboden Khan","Heavy Bolt Pistol","T","1",2,5,1,"1","","18\""],
  ["Suboden Khan","Stormtooth","C","6",2,7,3,"2","lance","càc"],
  ["Suboden Khan","Power Sword","C","3",2,5,2,"1","sust:1 extra","càc"],
  ["Techmarine","Forge Bolter","T","3",2,5,1,"2","sust:1","24\""],
  ["Techmarine","Grav-pistol","T","2",2,2,1,"3","anti:2:veh","12\""],
  ["Techmarine","Omnissian Power Axe and Servo-arm","C","5",3,6,2,"2","","càc"],
  ["Terminator Assault Squad","Thunder Hammer","C","3",3,8,2,"3","dev","càc"],
  ["Terminator Assault Squad","Twin Lightning Claws","C","6",3,5,2,"1","twin","càc"],
  ["Terminator Squad","Assault Cannon","T","6",3,6,2,"1","sust:1","24\""],
  ["Terminator Squad","Heavy Flamer","T","3",0,5,1,"1","blast:2 torrent","12\""],
  ["Terminator Squad","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Terminator Squad","➤ Cyclone missile launcher - frag","T","8",3,4,1,"1","blast:2","36\""],
  ["Terminator Squad","➤ Cyclone missile launcher - krak","T","2",3,10,2,"D3+3","","36\""],
  ["Terminator Squad","Power fist","C","3",3,8,2,"2","","càc"],
  ["Terminator Squad","Power weapon","C","5",3,5,2,"1","","càc"],
  ["Terminator Squad","➤ Chainfist - Hunter: Monster/Vehicle","C","3",3,12,2,"3","","càc"],
  ["Terminator Squad","➤ Chainfist - Standard","C","2",4,8,2,"2","","càc"],
  ["Thunderhawk Gunship","Hellstrike missile battery","T","4",3,8,2,"3","anti:4:vol","72\""],
  ["Thunderhawk Gunship","Thunderhawk heavy cannon","T","10",3,10,2,"3","blast:2","48\""],
  ["Thunderhawk Gunship","Turbo-laser destructor","T","3",3,20,4,"D6+6","blast:2","96\""],
  ["Thunderhawk Gunship","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Tor Garadon","Artificer Grav-gun","T","3",2,5,1,"2","anti:2:veh","18\""],
  ["Tor Garadon","Hand of Defiance","C","5",2,12,2,"2","","càc"],
  ["Vanguard Veteran Squad","Bolt pistol","T","1",3,5,1,"1","","12\""],
  ["Vanguard Veteran Squad","Grav-pistol","T","1",3,2,1,"3","anti:2:veh","12\""],
  ["Vanguard Veteran Squad","Hand flamer","T","3",0,4,0,"1","torrent","9\""],
  ["Vanguard Veteran Squad","Inferno Pistol","T","1",3,8,3,"D3+2","melta:2","9\""],
  ["Vanguard Veteran Squad","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Vanguard Veteran Squad","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Vanguard Veteran Squad","Heirloom Weapon","C","4",3,5,2,"1","","càc"],
  ["Vanguard Veteran Squad with Jump Packs","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Vanguard Veteran Squad with Jump Packs","➤ Plasma pistol (Standard)","T","1",3,7,2,"1","","12\""],
  ["Vanguard Veteran Squad with Jump Packs","➤ Plasma pistol (Supercharge)","T","1",3,8,3,"2","hazardous","12\""],
  ["Vanguard Veteran Squad with Jump Packs","Master-crafted Power Weapon","C","3",3,5,2,"2","","càc"],
  ["Vanguard Veteran Squad with Jump Packs","Power fist","C","3",3,8,2,"2","","càc"],
  ["Vanguard Veteran Squad with Jump Packs","Relic Blade","C","3",3,6,2,"2","","càc"],
  ["Vanguard Veteran Squad with Jump Packs","Thunder Hammer","C","3",4,8,2,"3","dev","càc"],
  ["Venerable Dreadnought","Assault Cannon","T","6",3,6,2,"1","sust:1","24\""],
  ["Venerable Dreadnought","Dreadnought Inferno Cannon","T","7",0,6,1,"1","blast:2 torrent","12\""],
  ["Venerable Dreadnought","Heavy Flamer","T","3",0,5,1,"1","blast:2 torrent","12\""],
  ["Venerable Dreadnought","Multi-melta","T","2",3,10,3,"D3+2","melta:3","18\""],
  ["Venerable Dreadnought","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Venerable Dreadnought","Twin heavy bolter","T","3",3,5,1,"2","rf:2 sust:1 twin","36\""],
  ["Venerable Dreadnought","Twin lascannon","T","1",3,12,3,"D3+3","twin","48\""],
  ["Venerable Dreadnought","➤ Heavy Plasma Cannon (Standard)","T","3",3,9,2,"2","blast heavy","36\""],
  ["Venerable Dreadnought","➤ Heavy Plasma Cannon (Supercharge)","T","3",3,10,3,"3","blast hazardous heavy","36\""],
  ["Venerable Dreadnought","➤ Missile Launcher (Frag)","T","4",3,4,1,"1","blast","48\""],
  ["Venerable Dreadnought","➤ Missile Launcher (Krak)","T","1",3,10,2,"D3+3","","48\""],
  ["Venerable Dreadnought","Armoured Feet","C","5",3,6,0,"1","","càc"],
  ["Venerable Dreadnought","Dreadnought Fist","C","5",3,12,2,"3","","càc"],
  ["Victrix Honour Guard","Master-crafted Bolt Carbine","T","2",2,5,1,"2","rf:1 assault","24\""],
  ["Victrix Honour Guard","Blades of Honour","C","6",2,6,2,"2","twin precision","càc"],
  ["Victrix Honour Guard","Master-crafted Power Weapon","C","5",2,5,2,"2","","càc"],
  ["Vindicator","Demolisher Cannon","T","D3+3",3,14,3,"4","blast","24\""],
  ["Vindicator","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Vindicator","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Vindicator","Armoured Tracks","C","3",4,6,0,"1","","càc"],
  ["Vulkan He’Stan","Bolt Pistol","T","1",2,5,1,"1","","12\""],
  ["Vulkan He’Stan","Gauntlet of the Forge","T","D6+3",0,6,1,"1","torrent","12\""],
  ["Vulkan He’Stan","Spear of Vulkan","C","6",2,7,2,"2","dev","càc"],
  ["Wardens of Ultramar","Archeotech Laspistol","T","1",3,4,1,"1","","12\""],
  ["Wardens of Ultramar","Astropathic Blast","T","3",3,4,1,"1","psychic blast","12\""],
  ["Wardens of Ultramar","➤ Bolt Rifle - Focused Fire","T","1",3,6,1,"2","heavy rf:1","24\""],
  ["Wardens of Ultramar","➤ Bolt Rifle - Saturation","T","2",3,5,1,"1","assault rf:1","24\""],
  ["Wardens of Ultramar","Heavy Bolt Pistol","T","1",3,5,1,"1","","18\""],
  ["Wardens of Ultramar","Ceramite Fists","C","4",3,5,0,"1","","càc"],
  ["Wardens of Ultramar","Force Stave","C","1",2,5,2,"2","psychic","càc"],
  ["Wardens of Ultramar","Master-crafted Power Weapon","C","5",2,5,2,"2","precision","càc"],
  ["Wardens of Ultramar","Power Weapon","C","4",2,4,2,"1","","càc"],
  ["Wardens of Ultramar","Ultramarian Combat Weapons","C","4",3,4,0,"1","","càc"],
  ["Whirlwind","Hunter-killer missile","T","1",2,14,3,"D3+3","oneshot","48\""],
  ["Whirlwind","Storm bolter","T","2",3,5,1,"1","rf:2","24\""],
  ["Whirlwind","Whirlwind Vengeance Launcher","T","6",3,8,2,"2","blast:2 indirect","72\""],
  ["Whirlwind","Armoured Tracks","C","3",4,6,0,"1","","càc"]
];

/* CAT : [nom, catégorie principale] */
const CAT = [
  ["Adrax Agatone","Epic Hero"],
  ["Aethon Shaan","Epic Hero"],
  ["Aggressor Squad","Infanterie"],
  ["Ancient","Personnage"],
  ["Ancient in Terminator Armour","Personnage"],
  ["Apothecary","Personnage"],
  ["Apothecary Biologis","Personnage"],
  ["Assault Intercessor Squad","Battleline"],
  ["Assault Intercessors with Jump Packs","Infanterie"],
  ["Astraeus","Véhicule"],
  ["Ballistus Dreadnought","Véhicule"],
  ["Bladeguard Ancient","Personnage"],
  ["Bladeguard Veteran Squad","Infanterie"],
  ["Brutalis Dreadnought","Véhicule"],
  ["Caanok Var","Epic Hero"],
  ["Captain","Personnage"],
  ["Captain in Gravis Armour","Personnage"],
  ["Captain in Phobos Armour","Personnage"],
  ["Captain in Terminator Armour","Personnage"],
  ["Captain on Bike","Personnage"],
  ["Captain Titus","Epic Hero"],
  ["Captain with Jump Pack","Personnage"],
  ["Cato Sicarius","Epic Hero"],
  ["Centurion Assault Squad","Infanterie"],
  ["Centurion Devastator Squad","Infanterie"],
  ["Chaplain","Personnage"],
  ["Chaplain in Terminator Armour","Personnage"],
  ["Chaplain on Bike","Personnage"],
  ["Chaplain with Jump Pack","Personnage"],
  ["Chief Librarian Tigurius","Epic Hero"],
  ["Company Heroes","Personnage"],
  ["Damned Legionnaires","Infanterie"],
  ["Darnath Lysander","Epic Hero"],
  ["Desolation Squad","Infanterie"],
  ["Dreadnought","Véhicule"],
  ["Drop Pod","Véhicule"],
  ["Eliminator Squad","Infanterie"],
  ["Eradicator Squad with Heavy Bolters","Infanterie"],
  ["Eradicator Squad with Melta Rifles","Infanterie"],
  ["Firestrike Servo-Turrets","Véhicule"],
  ["Gladiator Lancer","Véhicule"],
  ["Gladiator Reaper","Véhicule"],
  ["Gladiator Valiant","Véhicule"],
  ["Hammerfall Bunker","Fortification"],
  ["Heavy Intercessor Squad","Battleline"],
  ["Hellblaster Squad","Infanterie"],
  ["Impulsor","Véhicule"],
  ["Inceptor Squad","Infanterie"],
  ["Incursor Squad","Infanterie"],
  ["Infernus Squad","Infanterie"],
  ["Infiltrator Squad","Infanterie"],
  ["Intercessor Squad","Battleline"],
  ["Invader ATVs","Monté"],
  ["Invictor Tactical Warsuit","Véhicule"],
  ["Iron Father Feirros","Epic Hero"],
  ["Judiciar","Personnage"],
  ["Kaius Konorius","Epic Hero"],
  ["Kayvaan Shrike","Epic Hero"],
  ["Kor’sarro Khan","Epic Hero"],
  ["Land Raider","Véhicule"],
  ["Land Raider Crusader","Véhicule"],
  ["Land Raider Excelsior","Véhicule"],
  ["Land Raider Redeemer","Véhicule"],
  ["Land Speeder","Véhicule"],
  ["Librarian","Personnage"],
  ["Librarian in Phobos Armour","Personnage"],
  ["Librarian in Terminator Armour","Personnage"],
  ["Lieutenant","Personnage"],
  ["Lieutenant in Phobos Armour","Personnage"],
  ["Lieutenant with Combi-weapon","Personnage"],
  ["Marneus Calgar","Epic Hero"],
  ["Outrider Squad","Monté"],
  ["Predator Annihilator","Véhicule"],
  ["Predator Destructor","Véhicule"],
  ["Razorback","Véhicule"],
  ["Redemptor Dreadnought","Véhicule"],
  ["Reiver Squad","Infanterie"],
  ["Relic Razorback","Véhicule"],
  ["Repulsor","Véhicule"],
  ["Repulsor Executioner","Véhicule"],
  ["Rhino","Véhicule"],
  ["Rhino Primaris","Véhicule"],
  ["Roboute Guilliman","Epic Hero"],
  ["Scout Bike Squad","Monté"],
  ["Scout Squad","Infanterie"],
  ["Sternguard Veteran Squad","Infanterie"],
  ["Storm Speeder Hailstrike","Véhicule"],
  ["Storm Speeder Hammerstrike","Véhicule"],
  ["Storm Speeder Thunderstrike","Véhicule"],
  ["Stormhawk Interceptor","Véhicule"],
  ["Stormraven Gunship","Véhicule"],
  ["Stormtalon Gunship","Véhicule"],
  ["Suboden Khan","Epic Hero"],
  ["Techmarine","Personnage"],
  ["Terminator Assault Squad","Infanterie"],
  ["Terminator Squad","Infanterie"],
  ["Thunderhawk Gunship","Véhicule"],
  ["Tor Garadon","Epic Hero"],
  ["Vanguard Veteran Squad","Infanterie"],
  ["Vanguard Veteran Squad with Jump Packs","Infanterie"],
  ["Venerable Dreadnought","Véhicule"],
  ["Victrix Honour Guard","Epic Hero"],
  ["Vindicator","Véhicule"],
  ["Vulkan He’Stan","Epic Hero"],
  ["Wardens of Ultramar","Epic Hero"],
  ["Whirlwind","Véhicule"]
];

/* ATTACH : qui peut rejoindre qui, d'après le Munitorum */
const ATTACH = {
 "Captain": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Company Heroes",
  "Desolation Squad",
  "Hellblaster Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad",
  "Victrix Honour Guard"
 ],
 "Captain in Gravis Armour": [
  "Aggressor Squad",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad"
 ],
 "Captain in Phobos Armour": [
  "Eliminator Squad",
  "Incursor Squad",
  "Infiltrator Squad",
  "Reiver Squad",
  "Scout Squad"
 ],
 "Captain in Terminator Armour": [
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "Captain on Bike": [
  "Outrider Squad"
 ],
 "Captain with Jump Pack": [
  "Assault Intercessors with Jump Packs",
  "Vanguard Veteran Squad with Jump Packs"
 ],
 "Chaplain": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Hellblaster Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Chaplain in Terminator Armour": [
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "Chaplain on Bike": [
  "Outrider Squad"
 ],
 "Chaplain with Jump Pack": [
  "Assault Intercessors with Jump Packs",
  "Vanguard Veteran Squad with Jump Packs"
 ],
 "Librarian": [
  "Assault Intercessor Squad",
  "Desolation Squad",
  "Hellblaster Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Librarian in Phobos Armour": [
  "Eliminator Squad",
  "Incursor Squad",
  "Infiltrator Squad",
  "Reiver Squad",
  "Scout Squad"
 ],
 "Librarian in Terminator Armour": [
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "Techmarine": [
  "Assault Intercessor Squad",
  "Desolation Squad",
  "Intercessor Squad"
 ],
 "Darnath Lysander": [
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "Tor Garadon": [
  "Aggressor Squad",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad"
 ],
 "Caanok Var": [
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "Iron Father Feirros": [
  "Aggressor Squad",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad"
 ],
 "Adrax Agatone": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Company Heroes",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Vulkan He’Stan": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Company Heroes",
  "Eradicator Squad with Melta Rifles",
  "Infernus Squad",
  "Vanguard Veteran Squad"
 ],
 "Kayvaan Shrike": [
  "Assault Intercessors with Jump Packs",
  "Vanguard Veteran Squad with Jump Packs"
 ],
 "Captain Titus": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Hellblaster Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Chief Librarian Tigurius": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Desolation Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Kaius Konorius": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Sternguard Veteran Squad",
  "Victrix Honour Guard"
 ],
 "Marneus Calgar": [
  "Aggressor Squad",
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Company Heroes",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Terminator Assault Squad",
  "Terminator Squad",
  "Vanguard Veteran Squad",
  "Victrix Honour Guard"
 ],
 "Cato Sicarius": [
  "Victrix Honour Guard"
 ],
 "Wardens of Ultramar": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Kor’sarro Khan": [
  "Assault Intercessor Squad",
  "Bladeguard Veteran Squad",
  "Company Heroes",
  "Intercessor Squad",
  "Sternguard Veteran Squad",
  "Vanguard Veteran Squad"
 ],
 "Suboden Khan": [
  "Outrider Squad"
 ]
};

/* APTITUDES : le texte du catalogue, en anglais */
const APTITUDES = {
 "Captain in Gravis Armour": [
  [
   "Refuse to Yield",
   "Attacks allocated to this model have -1D"
  ],
  [
   "Leader",
   "This model can be attached to the following units:\nAGGRESSOR SQUAD, ERADICATOR SQUAD WITH HEAVY BOLTERS, ERADICATOR SQUAD WITH MELTA RIFLES, HEAVY INTERCESSOR SQUAD, INDOMITOR KILL TEAM"
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ]
 ],
 "Captain in Phobos Armour": [
  [
   "Tactical Fluidity",
   "(Once per battle round, per unit): \n▪ In your Shooting phase, when this unit has shot, if this unit is unengaged, this unit can make a normal move of up to D6\". \n▪ Or: At the end of your opponent's Fight phase if this unit is engaged, this unit can make a fall-back move of up to 6\"."
  ],
  [
   "Leader",
   "This model can be attached to the following units:\nELIMINATOR SQUAD, INCURSOR SQUAD, INFILTRATOR SQUAD, REIVER SQUAD, SCOUT SQUAD, SPECTRUS KILL TEAM, WOLF SCOUTS"
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ]
 ],
 "Captain in Terminator Armour": [
  [
   "Leader",
   "This model can be attached to the following units: DEATHWATCH TERMINATOR SQUAD, DEATHWING KNIGHTS, DEATHWING TERMINATOR SQUAD, RELIC TERMINATOR SQUAD, TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD"
  ],
  [
   "Unstoppable Valour",
   "You can re-roll Charge rolls made for this unit."
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ]
 ],
 "Captain with Jump Pack": [
  [
   "Angel's Wrath",
   "This unit has +1 to Advance and Charge rolls"
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSORS WITH JUMP PACKS, ASSAULT SQUAD WITH JUMP PACKS, SANGUINARY GUARD, TALONSTRIKE KILL TEAM, VANGUARD VETERAN SQUAD WITH JUMP PACKS"
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ],
  [
   "Relic Shield",
   "Add 1 to the bearer's Wounds characteristic."
  ]
 ],
 "Intercessor Squad": [
  [
   "Bolter Discipline",
   "In your Shooting phase, if any of the following apply, this unit's ranged attacks have +1 to hit rolls: \n▪ This unit is within range of an objective. \n▪ The target of that attack is within range of an objective."
  ],
  [
   "Tactical Mainstay",
   "▪ Being engaged/battle-shocked does not prevent this unit from being eligible to start an action. \n▪ When this unit starts an action, that action does not prevent this unit from being eligible to shoot."
  ]
 ],
 "Infernus Squad": [
  [
   "Driven from Cover",
   "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Friendly ADEPTUS ASTARTES units' ranged attacks that target that enemy unit have [IGNORES COVER]."
  ]
 ],
 "Assault Intercessor Squad": [
  [
   "Targeted Intercession",
   "If this unit made a charge move this turn, this unit's melee attacks have +1 S and AP."
  ]
 ],
 "Heavy Intercessor Squad": [
  [
   "Unyielding in the Face of the Foe",
   "While this unit is controlling an objective, this unit has +1 to save rolls."
  ]
 ],
 "Infiltrator Squad": [
  [
   "Omni-scramblers",
   "In your Shooting phase, you can select one visible enemy unit within 18\" of this unit. That unit is detected: \n▪ While a unit is detected, that unit has +3\" detection range."
  ],
  [
   "Helix Gauntlet",
   "In your Command phase, this unit heals D3 wounds."
  ]
 ],
 "Incursor Squad": [
  [
   "Divinator-class Auspexes",
   "(Once per phase, per unit) In your Shooting phase, when a friendly ADEPTUS ASTARTES unit is selected to shoot, you can use this ability. If you do, select one visible enemy unit within 18\" of this unit. That unit is scanned: \n▪ While a unit is scanned, ranged attacks that target that unit can re-roll hit rolls of 1."
  ],
  [
   "Haywire Mine",
   "(Once per battle, per unit) In your Shooting phase, you can select one visible enemy unit within 6\" of this unit and roll one D6. On a 2+: \n▪ That enemy unit suffers D3 mortal wounds. \n▪ Or: If that enemy unit is a VEHICLE unit, that enemy unit suffers 2D3 mortal wounds."
  ]
 ],
 "Scout Squad": [
  [
   "Flexible Asset",
   "When this unit is selected to make an advance/fall-back move, that advance/fall-back move does not prevent this unit from being eligible to start an action."
  ]
 ],
 "Bladeguard Veteran Squad": [
  [
   "Bladeguard",
   "(Once per turn, per unit): In the Fight phase, when this unit is selected to fight or when an enemy unit targets this unit, you can select one of the following:\n\n\n▪ This unit’s melee attacks have +1 to hit rolls.\n▪ Or: Attacks that target this unit have -1 to hit rolls."
  ]
 ],
 "Vanguard Veteran Squad with Jump Packs": [
  [
   "Vanguard Assault",
   "If this unit made a charge move this turn, this unit's melee attacks have +1A"
  ],
  [
   "Combat Shield",
   "This model has a 5+ InvSv"
  ]
 ],
 "Vanguard Veteran Squad": [
  [
   "Vanguard Assault",
   "If this unit made a charge move this turn, this unit's melee attacks have [LETHAL HITS]."
  ],
  [
   "Storm Shield",
   "This model has a 4+ InSv."
  ]
 ],
 "Sternguard Veteran Squad": [
  [
   "Sternguard Focus",
   "This unit's ranged attacks can re-roll hit rolls of 1"
  ]
 ],
 "Reiver Squad": [
  [
   "Fearsome Assault",
   "At the start of the Fight phase, each enemy unit engaged with a unit with this ability makes a battle-shock roll, with -1 to that battle-shock roll."
  ],
  [
   "Terror Troops (Aura)",
   "While an enemy model is within 3\" of this unit, that enemy model has -1 OC."
  ],
  [
   "Grapnel Launchers",
   "When this unit makes a move, this unit can: \n▪ Move through all types of model. \n▪ Ignore all vertical distance for the purposes of how far this unit has moved."
  ],
  [
   "Grav-chute",
   "This unit has Deep Strike."
  ]
 ],
 "Aggressor Squad": [
  [
   "Close-quarters Firepower",
   "This unit's attacks that target an enemy unit within 9\" of this unit have +1S"
  ]
 ],
 "Terminator Assault Squad": [
  [
   "Terminatus Assault",
   "If this unit made a charge move this turn, this unit's: \n▪ Lightning Claws weapons have [SUSTAINED HITS 1: NON-MONSTER/VEHICLE] \n▪ Thunder Hammer weapons have [SUSTAINED HITS 1: MONSTER/VEHICLE]."
  ],
  [
   "Storm Shield",
   "The bearer has a Wounds characteristic of 4."
  ],
  [
   "Teleport Homer",
   "(Once per battle, per unit) At the start of the battle, you can set up one Teleport Homer token for this unit on the battlefield. If you do: When you target this unit with the Rapid Ingress stratagem, you can use that Teleport Homer token. If you do, that use is -1 CP, but when resolving that stratagem, this unit must be set up within 3\" of that Teleport Homer token and not within 8\" of an enemy unit. That Teleport Homer token is then removed from the battlefield. If an enemy unit ends a move within 1\" of that Teleport Homer token, that Teleport Homer token is removed from the battlefield."
  ]
 ],
 "Terminator Squad": [
  [
   "Fury of the First",
   "This unit's attacks that target a unit within 9\" of this unit have +1 AP."
  ],
  [
   "Teleport Homer",
   "(Once per battle, per unit) At the start of the battle, you can set up one Teleport Homer token for this unit on the battlefield. If you do: When you target this unit with the Rapid Ingress stratagem, you can use that Teleport Homer token. If you do, that use is -1 CP, but when resolving that stratagem, this unit must be set up within 3\" of that Teleport Homer token and not within 8\" of an enemy unit. That Teleport Homer token is then removed from the battlefield. If an enemy unit ends a move within 1\" of that Teleport Homer token, that Teleport Homer token is removed from the battlefield."
  ]
 ],
 "Centurion Assault Squad": [
  [
   "Annihilator Protocols",
   "This unit's melee attacks that target a Monster/Vehicle/Fortification unit have [SUSTAINED HITS 2]."
  ],
  [
   "Centurion Assault Launchers",
   "The bearer has the Explosives keyword."
  ]
 ],
 "Centurion Devastator Squad": [
  [
   "Decimator Protocols",
   "- This unit's ranged attacks can re-roll hit rolls of 1.\n- Or: This unit's ranged attacks that target an enemy unit within range of an objective can re-roll hit rolls."
  ]
 ],
 "Invictor Tactical Warsuit": [
  [
   "Forward Assault Warsuit",
   "At the start of the first battle round, you can select one enemy unit to be this unit's mark:\n▪ This unit's attacks that target this unit's mark can re-roll wound rolls of 1.\n▪  Each time this unit's mark is destroyed, select one enemy unit to be this unit's mark."
  ]
 ],
 "Dreadnought": [
  [
   "Wisdom of the Ancients",
   "While a friendly Adeptus Astartes Infantry unit is within 6\" of this model, that unit's attacks can re-roll hit rolls of 1."
  ]
 ],
 "Redemptor Dreadnought": [
  [
   "Duty Eternal",
   "Attacks that target this unit with a S greater than this unit's T have -1 to wound rolls."
  ]
 ],
 "Ballistus Dreadnought": [
  [
   "Ballistus Strike",
   "This unit's ranged attacks that target an enemy unit within 24\" of this unit have [SUSTAINED HITS 1]"
  ]
 ],
 "Brutalis Dreadnought": [
  [
   "Brutalis Charge",
   "You can target this unit with the Crushing Impact stratagem, regardless of any other uses of that stratagem this phase. If you do:\n▪ That use is -1 CP.\n▪ That use does not prevent any uses of that stratagem on other units this phase."
  ]
 ],
 "Outrider Squad": [
  [
   "Full-throttle Assault",
   "If this unit made a charge move this turn, this unit's: \n▪ Thunder Hammer weapons have +1 to hit rolls and [SUSTAINED HITS 1]. \n▪ Other melee weapons have +1 D and [SUSTAINED HITS 1]."
  ]
 ],
 "Scout Bike Squad": [
  [
   "Outflank",
   "When this unit makes an ingress move, it can be set up within your opponent's deployment zone."
  ]
 ],
 "Inceptor Squad": [
  [
   "Meteoric Descent",
   "If this unit made an ingress move this turn, this unit's ranged attacks have +1 to hit rolls."
  ],
  [
   "Parabolic Jetleap",
   "At the end of your opponent's Fight phase, if this unit is unengaged, you can place this unit in strategic reserves."
  ]
 ],
 "Storm Speeder Hailstrike": [
  [
   "Hailstrike",
   "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Friendly Adeptus Astartes units' ranged attacks that target that enemy unit have [Ignores Cover]."
  ]
 ],
 "Storm Speeder Thunderstrike": [
  [
   "Thunderstrike",
   "This unit's ranged attacks that target a Monster/Vehicle unit have +1 to wound rolls."
  ],
  [
   "Shattered Defences",
   "In your Shooting phase, when this unit has shot, select one enemy Monster/Vehicle unit hit by those attacks. Friendly Adeptus Astartes units' ranged attacks that target that enemy unit have +1 AP."
  ]
 ],
 "Storm Speeder Hammerstrike": [
  [
   "Hammerstrike",
   "This unit's ranged attacks that target an enemy unit within a terrain area have [SUSTAINED HITS 1]"
  ]
 ],
 "Hellblaster Squad": [
  [
   "Rites of Thermal Appeasement",
   "This unit has +1 to hazard rolls made for its Plasma Incinerator and Plasma Pistol weapons."
  ]
 ],
 "Eliminator Squad": [
  [
   "Special-issue Optics and Ammunition",
   "In your Shooting phase, when this unit is selected to shoot, you can select one of the following: \n▪ This unit's ranged attacks have [IGNORES COVER]. \n▪ Or: Select one enemy unit within 24\" of this unit. That enemy unit has +6\" detection range until this unit has shot."
  ],
  [
   "Chameleoline Cloaks",
   "This unit has -3\" detection range"
  ]
 ],
 "Eradicator Squad with Melta Rifles": [
  [
   "Total Obliteration",
   "This unit's ranged attacks can re-roll damage rolls"
  ]
 ],
 "Desolation Squad": [
  [
   "Targeter Optics",
   "This unit's ranged attacks that target a visible enemy unit have [IGNORES COVER]"
  ]
 ],
 "Firestrike Servo-Turrets": [
  [
   "Sentinel Protocols",
   "(Once per phase per unit) You can target this unit with the Fire Overwatch stratagem, regardless of any other uses of that stratagem this phase. If you do: \n▪ This unit's snap shooting attacks hit on unmodified hit rolls of 4+ until that stratagem is resolved. \n▪ That use does not prevent any uses of that stratagem on other units this phase."
  ]
 ],
 "Whirlwind": [
  [
   "Pinning Bombardment",
   "In your Shooting phase, when this unit has shot, select one enemy Infantry unit hit by Whirlwind Vengeance Launcher attacks. That enemy unit makes a battle-shock roll."
  ]
 ],
 "Predator Destructor": [
  [
   "Destructor",
   "This unit's ranged attacks that target an Infantry unit have +1 AP."
  ]
 ],
 "Predator Annihilator": [
  [
   "Annihilator",
   "This unit's ranged attacks that target a Monster/Vehicle unit can re-roll damage rolls."
  ]
 ],
 "Gladiator Lancer": [
  [
   "Aqullon Optics",
   "This unit's ranged attacks that target a Monster/Vehicle unit can:\n▪ Re-roll one hit roll.\n▪ Re-roll one wound roll.\n▪ Re-roll one damage roll."
  ]
 ],
 "Gladiator Reaper": [
  [
   "Reaping Tally",
   "This unit's ranged attacks that target a unit (excluding Monster/Vehicle units) have +1 AP."
  ]
 ],
 "Gladiator Valiant": [
  [
   "Priority Target Acquisition",
   "This unit's ranged attacks that target a unit within 12\" of this unit have +1S"
  ]
 ],
 "Vindicator": [
  [
   "Siege Shield",
   "In your Shooting phase, when this unit is selected to shoot using close-quarters shooting:\n- This unit's attacks that target a unit engaged with this unit can ignore modifiers to:\n- BS.\n- Hit rolls.\n- For each of this unit's [Blast] weapons, you can choose for that weapon to not have [Blast]:\n- If you do, that weapon can only target an enemy unit that is not engaged with another friendly unit."
  ]
 ],
 "Land Raider": [
  [
   "Transport",
   "This model has a transport capacity of 14 Adeptus Astartes Infantry models. It cannot transport Jump Pack models. Each Gravis/Terminator model takes up the space of 2 models"
  ],
  [
   "Power of the Machine Spirit",
   "This unit's ranged attacks can:\n▪ Re-roll one hit roll.\n▪ Re-roll one wound roll."
  ],
  [
   "Assault Ramp",
   "In your Movement phase, when this unit ends a normal move, units embarked within this unit can make an assault disembark move (pg 157)."
  ]
 ],
 "Land Raider Crusader": [
  [
   "Transport",
   "This model has a transport capacity of 16 Adeptus Astartes Infantry models. It cannot transport Jump Pack models. Each Gravis/Terminator model takes up the space of 2 models"
  ],
  [
   "Fury of the Machine Spirit",
   "This unit's ranged attacks that target a unit within 12\" of this unit have Lethal Hits"
  ],
  [
   "Assault Ramp",
   "In your Movement phase, when this unit ends a normal move, units embarked within this unit can make an assault disembark move (pg 157)."
  ]
 ],
 "Land Raider Redeemer": [
  [
   "Transport",
   "This model has a transport capacity of 14 Adeptus Astartes Infantry models. It cannot transport Jump Pack models. Each Gravis/Terminator model takes up the space of 2 models"
  ],
  [
   "Wrath of the Machine Spirit",
   "This unit’s ranged attacks that target a unit within 12\" of this unit have [Devastating Wounds: non-Monster/vehicle]"
  ],
  [
   "Assault Ramp",
   "In your Movement phase, when this unit ends a normal move, units embarked within this unit can make an assault disembark move (pg 157)."
  ]
 ],
 "Repulsor": [
  [
   "Transport",
   "This model has a transport capacity of 14 Adeptus Astartes Infantry models. It cannot transport Jump Pack models. Each Gravis/Terminator model takes up the space of 2 models."
  ],
  [
   "Combat Embarkation",
   "In your opponent's Charge phase, when an enemy unit has selected charge targets, you can select one friendly unengaged Adeptus Astartes unit that was one of those charge targets and is eligible to embark within this Transport. If every model in that unit is within 3\" of this Transport, that unit can embark within this Transport. That enemy unit can then select new charge targets for that charge move."
  ]
 ],
 "Repulsor Executioner": [
  [
   "Transport",
   "This model has a transport capacity of 7 Adeptus Astartes Infantry models. It cannot transport Jump Pack models. Each Gravis/Terminator model takes up the space of 2 models."
  ],
  [
   "Executioner",
   "This unit's ranged attacks that target a unit not below half-strength have +1 to hit rolls."
  ]
 ],
 "Rhino": [
  [
   "Veiling Smoke",
   "(Once per phase, per unit) You can target this unit with the Smokescreen stratagem, regardless of any other uses of that stratagem this phase. If you do: That use is -1 CP. That use does not prevent any uses of that stratagem on other units this phase."
  ],
  [
   "Transport",
   "This model has a transport capacity of 12 ADEPTUS ASTARTES INFANTRY models. It cannot transport JUMP PACK/GRAVIS/TERMINATOR models"
  ]
 ],
 "Razorback": [
  [
   "Fire Support",
   "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Attacks that target that unit made by friendly Adeptus Astartes units that disembarked from this Transport this turn can re-roll wound rolls."
  ]
 ],
 "Impulsor": [
  [
   "Transport",
   "This model has a transport capacity of 7 ADEPTUS ASTARTES INFANTRY models. It cannot transport TERMINATOR/JUMP PACK models. Each GRAVIS model takes up the space of 2 models."
  ],
  [
   "Rapid Disembarkation",
   "In your Movement phase, when this unit ends an advance move, units embarked within this unit can make a shock disembark move (pg 157)."
  ],
  [
   "Orbital Comms Array",
   "This unit has Scouts 6\""
  ],
  [
   "Shield Dome",
   "This unit has a 5+ InvSv"
  ]
 ],
 "Drop Pod": [
  [
   "Drop Pod Assault",
   "▪ This unit must start the battle in strategic reserves. \n▪ In your first Movement phase, this unit can make an ingress move. \n▪ When this unit is set up, all units embarked within this unit must make a disembark/assault disembark move (pg 157), and those units must be set up more than 8\" away from all enemy units."
  ],
  [
   "Transport",
   "This model has a transport capacity of 12 Adeptus Astartes Infantry models. It cannot transport GRAVIS/JUMP PACK/TERMINATOR models."
  ],
  [
   "Deployment Complete",
   "When this unit is set up on the battlefield and all units within it have disembarked, units cannot embark within this TRANSPORT"
  ]
 ],
 "Stormhawk Interceptor": [
  [
   "Interceptor",
   "This unit's ranged attacks that target a Fly unit have +1 to hit rolls."
  ]
 ],
 "Stormtalon Gunship": [
  [
   "Strafing Run",
   "This unit's ranged attacks that target a non-Fly unit have +1 to hit rolls."
  ]
 ],
 "Stormraven Gunship": [
  [
   "Armoured Resilience",
   "Attacks that target this unit have -1 D."
  ]
 ],
 "Hammerfall Bunker": [
  [
   "Fortification",
   "While an enemy unit is only within Engagement Range of one or more Fortifications from your army:\n■ That unit can still be selected as the target of ranged attacks, but each time such an attack is made, unless it is made with a Pistol, subtract 1 from the Hit roll.\n■ Models in that unit do not need to take Desperate Escape tests due to Falling Back while Battle-shocked, except for those that will move over enemy models when doing so."
  ],
  [
   "Ceramite Cover",
   "When an attack targets a unit that is not fully visible to the attacking model because of this unit, the target has the benefit of cover against that attack."
  ],
  [
   "Defensive Array",
   "(Once per phase, per unit)\nYou can target this unit with the Fire Overwatch stratagem regardless of any other uses of that stratagem this phase. If you do, that use is -1 CP."
  ]
 ],
 "Captain on Bike": [
  [
   "Swift Assault",
   "While this model is leading a unit, ranged weapons equipped by models in that unit have the [ASSAULT] ability."
  ],
  [
   "Leader",
   "This model can be attached to the following units: BIKE SQUAD, COMPANY VETERANS ON BIKES, OUTRIDER SQUAD"
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ],
  [
   "Relic Shield",
   "Add 1 to the bearer's Wounds characteristic."
  ]
 ],
 "Lieutenant": [
  [
   "Support",
   "This model can be attached to the following units: \n\nASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, CRUSADER SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD, VANGUARD VETERAN SQUAD"
  ],
  [
   "Storm Shield",
   "The bearer has a 4+ invulnerable save"
  ],
  [
   "Demi-company Commander",
   "(Once per turn, per unit): When a friendly CAPTAIN unit uses its Strategic Acumen ability, you can use this ability. If you do, the selected combat doctrine is active for this unit until the start of your next Command phase."
  ],
  [
   "Tactical Precision",
   "This unit's attacks have [LETHAL HITS: non-MONSTER/VEHICLE]."
  ]
 ],
 "Lieutenant in Phobos Armour": [
  [
   "Support",
   "This model can be attached to the following units:\nELIMINATOR SQUAD, INCURSOR SQUAD, INFILTRATOR SQUAD, REIVER SQUAD, SPECTRUS KILL TEAM, WOLF SCOUTS"
  ],
  [
   "Tactical Precision",
   "This unit's attacks have [LETHAL HITS: non-MONSTER/VEHICLE]."
  ],
  [
   "Demi-company Commander",
   "(Once per turn, per unit): When a friendly CAPTAIN unit uses its Strategic Acumen ability, you can use this ability. If you do, the selected combat doctrine is active for this unit until the start of your next Command phase."
  ]
 ],
 "Librarian": [
  [
   "Leader",
   "This model can be attached to the following units: \nASSAULT INTERCESSOR SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ],
  [
   "[Psychic Abilities] - Veil of Time (Psychic Level 1)",
   "When this unit is selected to make an advance move, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ This unit can change that advance roll to a 6."
  ],
  [
   "[Psychic Abilities] - Force Dome (Psychic Level 1)",
   "In your Movement phase, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ This unit has 4+ InSv until the start of your next turn."
  ],
  [
   "Psychic Hood",
   "This unit has Feel No Pain 4+ against psychic attacks."
  ],
  [
   "Librarian (Psyker Level 1)",
   "This model has the psychic abilities listed in the Psychic Abilities section (see left)."
  ]
 ],
 "Librarian in Phobos Armour": [
  [
   "Leader",
   "This model can be attached to the following units:\nELIMINATOR SQUAD, INCURSOR SQUAD, INFILTRATOR SQUAD, REIVER SQUAD, SCOUT SQUAD, SPECTRUS KILL TEAM, WOLF SCOUTS"
  ],
  [
   "[Psychic Abilities] - Shrouding (Psychic Level 1)",
   "When an enemy unit targets this unit, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ Attacks that target this unit have -1 to hit rolls until the end of the phase."
  ],
  [
   "[Psychic Abilities] - Soul Sight (Psychic Level 1)",
   "In your Shooting phase, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ Select one visible enemy unit. Ranged attacks that target that enemy unit have [IGNORES COVER]."
  ],
  [
   "Psychic Hood",
   "This unit has Feel No Pain 4+ against psychic attacks."
  ],
  [
   "Librarian (Psyker Level 1)",
   "This model has the psychic abilities listed in the Psychic Abilities section (see left)."
  ]
 ],
 "Librarian in Terminator Armour": [
  [
   "Leader",
   "This model can be attached to the following units: \nDEATHWATCH TERMINATOR SQUAD, DEATHWING KNIGHTS, DEATHWING TERMINATOR SQUAD, RELIC TERMINATOR SQUAD, TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD, WOLF GUARD TERMINATORS"
  ],
  [
   "[Psychic Abilities] - Might of Heroes (Psychic Level 1)",
   "In the Fight phase, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ This unit's melee attacks have +2 S."
  ],
  [
   "[Psychic Abilities] - Thunderous Force (Psychic Level 1)",
   "In your Shooting phase, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: \n▪ On a 1, this unit is battle-shocked. \n▪ This unit's ranged attacks have +6\" R."
  ],
  [
   "Psychic Hood",
   "This unit has Feel No Pain 4+ against psychic attacks."
  ],
  [
   "Librarian (Psyker Level 1)",
   "This model has the psychic abilities listed in the Psychic Abilities section (see left)."
  ]
 ],
 "Chaplain": [
  [
   "Leader",
   "This model can be attached to the following units: \nASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, CRUSADER SQUAD, DEATH COMPANY MARINES, DEATHWATCH VETERANS, DECIMUS KILL TEAM, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD, VANGUARD VETERAN SQUAD"
  ],
  [
   "Litany of Hate",
   "This unit's melee attacks have [LANCE]"
  ],
  [
   "Spiritual Leader",
   "(Once per battle round, per unit): At the start of any phase, you can select one friendly battle-shocked ADEPTUS ASTARTES unit within 6\" of this model. That unit is no longer battle-shocked."
  ]
 ],
 "Chaplain in Terminator Armour": [
  [
   "Zealous Fortitude",
   "This unit has Feel No Pain 4+ against mortal wounds"
  ],
  [
   "Leader",
   "This model can be attached to the following units: \nDEATHWATCH TERMINATOR SQUAD, DEATHWING KNIGHTS, DEATHWING TERMINATOR SQUAD, TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD, WOLF GUARD TERMINATORS"
  ],
  [
   "Litany of Hate",
   "This unit's melee attacks have [LANCE]"
  ],
  [
   "Relic Shield",
   "Add 1 to the bearer's Wounds characteristic."
  ]
 ],
 "Chaplain on Bike": [
  [
   "Catechism of Fire",
   "In your Shooting phase, when this unit is selected to shoot, you can select one visible enemy unit. This unit's ranged attacks that target that unit have [DEVASTATING WOUNDS]."
  ],
  [
   "Leader",
   "This model can be attached to the following units: BIKE SQUAD, COMPANY VETERANS ON BIKES, OUTRIDER SQUAD, RAVENWING BLACK KNIGHTS"
  ],
  [
   "Litany of Hate",
   "This unit's melee attacks have [LANCE]"
  ]
 ],
 "Chaplain with Jump Pack": [
  [
   "Exhortation of Rage",
   "While this unit is at or below half-strength, this unit's melee attacks can re-roll wound rolls."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSORS WITH JUMP PACKS, ASSAULT SQUAD WITH JUMP PACKS, DEATH COMPANY MARINES WITH JUMP PACKS, TALONSTRIKE KILL TEAM, VANGUARD VETERAN SQUAD WITH JUMP PACKS"
  ],
  [
   "Litany of Hate",
   "This unit's melee attacks have [LANCE]"
  ]
 ],
 "Techmarine": [
  [
   "Techmarine",
   "While this model is within 3\" of a friendly ADEPTUS ASTARTES VEHICLE unit, this model has Lone Operative."
  ],
  [
   "Blessing of the Omnissiah",
   "In your Movement phase, at the start or end of this unit's move, you can select one friendly ADEPTUS ASTARTES VEHICLE model within 3\" of this model: \n▪ That VEHICLE model heals D3 wounds. \n▪ That VEHICLE model's attacks can ignore modifiers to hit rolls and wound rolls until the start of your next Movement phase."
  ],
  [
   "Leader",
   "This model can be attached to the following units: \nASSAULT INTERCESSOR SQUAD, CRUSADER SQUAD, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, INTERCESSOR SQUAD, SWORD BRETHREN SQUAD"
  ]
 ],
 "Lieutenant with Combi-weapon": [
  [
   "Priority Target Identified",
   "(Once per battle, per unit): In your Command phase, you can use this ability. If you do, select one visible terrain feature. That terrain feature is identified until the end of the turn. \n\n\n▪ While an enemy unit is within an identified terrain feature, that enemy unit has +3\" detection range."
  ],
  [
   "Evade and Survive",
   "(Once per phase, per unit): In your opponent's Movement phase, when an enemy unit ends a move within 8\" of this unit, if this unit is unengaged, this unit can make a normal move of up to D3+3\"."
  ]
 ],
 "Apothecary": [
  [
   "Narthecium",
   "In your Command phase, this unit heals D3+1 wounds."
  ],
  [
   "Support",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, CRUSADER SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD"
  ]
 ],
 "Apothecary Biologis": [
  [
   "Vivispectral Analysis Targeting",
   "This unit's attacks have [LETHAL HITS: non-VEHICLE]."
  ],
  [
   "Support",
   "This model can be attached to the following units:\nAGGRESSOR SQUAD, ERADICATOR SQUAD WITH HEAVY BOLTERS, ERADICATOR SQUAD WITH MELTA RIFLES, HEAVY INTERCESSOR SQUAD, INDOMITOR KILL TEAM"
  ]
 ],
 "Ancient": [
  [
   "Honour of the Company",
   "This unit has +1 OC."
  ],
  [
   "Support",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, CRUSADER SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD, VANGUARD VETERAN SQUAD"
  ],
  [
   "Raise the Banner",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured."
  ]
 ],
 "Bladeguard Ancient": [
  [
   "Deeds of Legend",
   "While this unit is within range of an objective, this unit's melee attacks have +1 A."
  ],
  [
   "Support",
   "This model can be attached to the following unit:\n\n■ BLADEGUARD VETERAN SQUAD"
  ],
  [
   "Raise the Banner",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured."
  ]
 ],
 "Ancient in Terminator Armour": [
  [
   "Never Shall the Standard Fall",
   "While this unit is within range of an objective, attacks that target this unit with a S greater than this unit's T have -1 to wound rolls."
  ],
  [
   "Support",
   "This model can be attached to the following units: DEATHWATCH TERMINATOR SQUAD, DEATHWING KNIGHTS, DEATHWING TERMINATOR SQUAD, TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD, WOLF GUARD TERMINATORS"
  ],
  [
   "Raise the Banner",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured."
  ]
 ],
 "Judiciar": [
  [
   "Tempormortis",
   "This unit has Fights First"
  ],
  [
   "*Invulnerable Save",
   "Against melee attacks only"
  ],
  [
   "Support",
   "This model can be attached to the following units: \nASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, CRUSADER SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, FORTIS KILL TEAM, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Captain": [
  [
   "Leader",
   "This model can be attached to the following units: \n\nASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, CRUSADER SQUAD, DEATHWATCH VETERANS, DECIMUS KILL TEAM, DESOLATION SQUAD, FORTIS KILL TEAM, HELLBLASTER SQUAD, INFERNUS SQUAD, INNER CIRCLE COMPANIONS, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, SWORD BRETHREN SQUAD, VANGUARD VETERAN SQUAD, VICTRIX HONOUR GUARD"
  ],
  [
   "Relic Shield",
   "The bearer has a Wounds characteristic of 6."
  ],
  [
   "Finest Hour",
   "(Once per battle, per unit): In the Fight phase, when this unit is selected to fight, you can use this ability. If you do, this model's melee attacks have: \n▪ +3 A \n▪ [DEVASTATING WOUNDS]."
  ],
  [
   "Strategic Acumen",
   "In your Command phase, you can use this ability. If you do, select one combat doctrine to be active for this unit until the start of your next Command phase."
  ]
 ],
 "Astraeus": [
  [
   "Suppression Fire",
   "In your Shooting phase, after this model has shot, select one enemy unit hit by one or more attacks made with its twin macro-accelerator cannon this phase. Until the start of your next turn, while this model is on the battlefield, that enemy unit is suppressed. While a unit is suppressed, each time a model in that unit makes an attack, subtract 1 from the Hit roll."
  ],
  [
   "*Invulnerable Save",
   "This model has a 5+ invulnerable save against ranged attacks."
  ]
 ],
 "Thunderhawk Gunship": [
  [
   "Aerial Assault",
   "In your Movement phase, when this unit ends a normal move, units embarked within this unit can make an assault disembark move, provided every model in the embarked unit has Deep Strike."
  ],
  [
   "Thunderhawk Cluster Bombs",
   "In your Movement phase, when this unit ends a normal/advance move, you can select one enemy unit this unit moved over during that move and roll six D6:\n- For each 3+, that enemy unit suffers 1 mortal wound."
  ]
 ],
 "Venerable Dreadnought": [
  [
   "Wisdom of the Ancients",
   "While a friendly Adeptus Astartes Infantry unit is within 6\" of this unit, this unit's attacks can re-roll hit rolls of 1."
  ]
 ],
 "Rhino Primaris": [
  [
   "Self Repair",
   "In your Command phase, this unit heals 1 wound."
  ],
  [
   "Orbital Comms Array",
   "While a friendly Adeptus Astartes unit is within 6\" of this unit, each time you target that unit with a stratagem, roll 1D6:\n- On a 5+, you gain 1 CP."
  ]
 ],
 "Land Raider Excelsior": [
  [
   "Rites of Battle",
   "Once per battle round, one unit from your army with this ability can use it when it is targeted with a stratagem. If it does, reduce the cost of that stratagem by 1 CP."
  ]
 ],
 "Relic Razorback": [
  [
   "Fire Support",
   "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Attacks that target that unit made by friendly Adeptus Astartes units that disembarked from this Transport this turn can re-roll wound rolls."
  ]
 ],
 "Assault Intercessors with Jump Packs": [
  [
   "Hammer of Wrath",
   "When this unit ends a charge move, you can select one enemy unit engaged with this unit. For each model in this unit engaged with that enemy unit, roll one D6: On a 4+, that enemy unit suffers 1 mortal wound."
  ]
 ],
 "Company Heroes": [
  [
   "Command Squad",
   "Attacks that target this unit have -1 to wound rolls"
  ],
  [
   "Raise the Banner",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured."
  ]
 ],
 "Eradicator Squad with Heavy Bolters": [
  [
   "Overlapping Detonations",
   "In your Shooting phase, when this unit is selected to shoot you can select one enemy unit visible to it. This unit’s heavy bolters that targeted that selected unit have [BLAST 1]."
  ]
 ],
 "Land Speeder": [
  [
   "Purgation Run",
   "In your Shooting phase, when this unit has shot, you can use this ability. If you do:\n▪ This unit can make a normal move of up to D6\".\n▪ This unit is not eligible to declare a charge until the end of the turn."
  ]
 ],
 "Invader ATVs": [
  [
   "Aggressive Reconnaissance",
   "In your Shooting phase, this unit's ranged attacks that target an enemy unit that is not within 6\" of any other enemy units have +1 to wound rolls."
  ]
 ],
 "Damned Legionnaires": [
  [
   "Grim Spectres",
   "In your Shooting phase, after this unit has shot, select one enemy unit hit by one or more of those attacks. That enemy unit must take a Battle-shock test, subtracting 1 from the result when doing so."
  ]
 ],
 "Darnath Lysander": [
  [
   "Rampart (Once per battle, per army)",
   "At the start of any phase, you can use this ability. If you do, this model has 2+ InSv until the end of the phase."
  ],
  [
   "Icon of Obstinacy",
   "Attacks that target this unit have -1 to hit rolls."
  ],
  [
   "Leader",
   "This model can be attached to the following units: TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD"
  ]
 ],
 "Tor Garadon": [
  [
   "Siege Captain",
   "This model’s attacks that target a FORTIFICATION/MONSTER/VEHICLE unit have +2 S, AP and D."
  ],
  [
   "Signum Array",
   "In your Shooting phase, you can select one visible enemy unit within 18\" of this unit. That enemy unit cannot have the benefit of cover."
  ],
  [
   "Leader",
   "This model can be attached to the following units: AGGRESSOR SQUAD, ERADICATOR SQUAD WITH HEAVY BOLTERS, ERADICATOR SQUAD WITH MELTA RIFLES, HEAVY INTERCESSOR SQUAD"
  ]
 ],
 "Caanok Var": [
  [
   "Cold and Calculating",
   "In your Shooting phase or the Fight phase, when this unit is selected to attack, you can select one of the following for this unit’s attacks to have: [Lethal Hits: Monster/Vehicle]. Or: [Sustained Hits 1: non-Monster/Vehicle]. Or: If the tactical doctrine is active for this unit, [Lethal Hits: Monster/Vehicle] and [Sustained Hits 1: non-Monster/Vehicle]."
  ],
  [
   "Cerebrex Logic Engine",
   "In the Declare Battle Formations step, you can select one friendly Adeptus Astartes Infantry unit. That unit has Scouts 6\"."
  ],
  [
   "Leader",
   "This model can be attached to the following units: TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD"
  ]
 ],
 "Iron Father Feirros": [
  [
   "Master of the Forge",
   "In your Movement phase, at the start or end of this unit’s move, you can select one friendly Adeptus Astartes Vehicle model within 3\" of this model: That VEHICLE model heals 3 wounds. That VEHICLE model’s attacks can ignore modifiers to the following until the start of your next Movement phase: BS. Hit rolls and wound rolls."
  ],
  [
   "Rites of Tempering",
   "Attacks that target this unit with a S greater than this unit’s T have -1 to wound rolls."
  ],
  [
   "Iron Father",
   "While this model is within 3\" of a friendly ADEPTUS ASTARTES VEHICLE unit, this model has Lone Operative"
  ],
  [
   "Leader",
   "This model can be attached to the following units: AGGRESSOR SQUAD, ERADICATOR SQUAD WITH HEAVY BOLTERS, ERADICATOR SQUAD WITH MELTA RIFLES, HEAVY INTERCESSOR SQUAD"
  ]
 ],
 "Adrax Agatone": [
  [
   "Lord of the Pyroclasts",
   "While an enemy unit is engaged with this unit, that enemy unit has -1 OC."
  ],
  [
   "Unto the Anvil",
   "This unit’s melee attacks can: Re-roll wound rolls of 1. Or: If the assault doctrine is active for this unit, re-roll wound rolls."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, INFERNUS SQUAD, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Vulkan He’Stan": [
  [
   "Seeker of the Unfound",
   "The first time this model is set up on the battlefield, select one objective on the battlefield. While this model is within range of that objective, this model has: 10 OC. 5+ Ld. Feel No Pain 4+."
  ],
  [
   "Forgefather",
   "In your Shooting phase, select one visible enemy unit within 24\" of this model. Friendly ADEPTUS ASTARTES units’ [Melta]/[Torrent] attacks that target that enemy unit have +2 S."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, ERADICATOR SQUAD WITH MELTA RIFLES, INFERNUS SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Aethon Shaan": [
  [
   "Master of Shadows",
   "In your Command phase, you can select one friendly Adeptus Astartes Infantry unit. You can re-roll charge rolls for that unit until the start of your next Command phase."
  ],
  [
   "Blackwing Mantle (Once per phase, per army)",
   "You can target this unit with the Heroic Intervention stratagem, regardless of any other uses of that stratagem this phase. If you do: That use is -1 CP. That use does not prevent any uses of that stratagem on other units this phase."
  ]
 ],
 "Kayvaan Shrike": [
  [
   "Trifold Path of Shadow",
   "This unit has: Stealth. -3\" detection range."
  ],
  [
   "Echo of the Ravenspire",
   "At the end of your opponent’s Fight phase, if this unit is unengaged, you can place this unit in strategic reserves."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSORS WITH JUMP PACKS, VANGUARD VETERAN SQUAD WITH JUMP PACKS"
  ]
 ],
 "Captain Titus": [
  [
   "Press the Attack",
   "This unit’s melee attacks have: [Sustained Hits 1: non-Monster/vehicle]. Or: If the assault doctrine is active for this unit, [Sustained Hits 1]."
  ],
  [
   "Righteous Fury (Once per battle, per army)",
   "In the Fight phase, you can use this ability. If you do, this unit’s melee attacks have +1 S, and when this unit has fought: This model heals D3 wounds. Or: If this model destroyed an enemy model this phase, this model heals 2D3 wounds."
  ],
  [
   "Honour of Ultramar",
   "In the fight phase, when this model is destroyed, if this unit has not been selected to fight this phase, roll one D6: On a 2+, do not remove this model from the battlefield. When your unit has fought, or at the end of the phase (whichever comes first), this model is removed from the battlefield."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, HELLBLASTER SQUAD, INFERNUS SQUAD, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Cato Sicarius": [
  [
   "Captain of the Honour Guard",
   "If your army includes a Marneus Calgar unit, replace this unit’s Leader ability with the Support ability (this unit can still be attached to the same units)."
  ],
  [
   "Knight Champion of Macragge (Once per phase, per army)",
   "In your opponent’s Movement phase, when an enemy unit ends a move within 8\" of this unit, if this unit is unengaged, this unit can make a normal move of up to 6\"."
  ],
  [
   "Honour or Death",
   "When you target this unit with the Heroic Intervention stratagem, that use is -1 CP."
  ]
 ],
 "Chief Librarian Tigurius": [
  [
   "Chief Librarian (psyker level 3)",
   "This model has the psychic abilities listed in the Psychic Abilities section."
  ],
  [
   "Hood of Hellfire (Psychic)",
   "This unit has Feel No Pain 4+ against psychic attacks and mortal wounds."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, DESOLATION SQUAD, INFERNUS SQUAD, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Kaius Konorius": [
  [
   "Veteran Bodyguard",
   "While this model is attached to a unit, other CHARACTER models in this unit have Feel No Pain 4+."
  ],
  [
   "Calgar’s Champion",
   "This model’s attacks that target a CHARACTER unit can: Re-roll hit rolls of 1. Re-roll wound rolls of 1."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, STERNGUARD VETERAN SQUAD"
  ]
 ],
 "Marneus Calgar": [
  [
   "Codex Adept",
   "The assault doctrine, devastator doctrine and tactical doctrine are active for this unit."
  ],
  [
   "Master Tactician",
   "In your Movement phase, you can select one visible friendly ADEPTUS ASTARTES unit within 9\" of this model, and select one combat doctrine. That combat doctrine is active for that unit until the start of your next Command phase."
  ],
  [
   "Thunderhawk Insertion",
   "In the Declare Battle Formations step, you can select one friendly Gravis/Phobos/Tacticus unit. That unit has Deep Strike."
  ],
  [
   "Leader",
   "This model can be attached to the following units: AGGRESSOR SQUAD, ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, ERADICATOR SQUAD WITH HEAVY BOLTERS, ERADICATOR SQUAD WITH MELTA RIFLES, HEAVY INTERCESSOR SQUAD, INFERNUS SQUAD, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, TERMINATOR ASSAULT SQUAD, TERMINATOR SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Roboute Guilliman": [
  [
   "Codex Adept",
   "The assault doctrine, devastator doctrine and tactical doctrine are active for this unit."
  ],
  [
   "Primarch of the XIII (Aura)",
   "While a friendly ADEPTUS ASTARTES unit is within 6\" of this unit, that unit’s attacks can: Re-roll hit rolls of 1. Re-roll wound rolls of 1."
  ],
  [
   "Author of the Codex",
   "In your Movement phase, you can select one visible friendly ADEPTUS ASTARTES unit within 12\" of this model, and select one combat doctrine. That combat doctrine is active for that unit in addition to any other combat doctrines that are active for that unit until the start of your next Command phase."
  ],
  [
   "Leader of Astartes",
   "While this unit is within 3\" of a friendly Adeptus Astartes Infantry unit, this unit has Lone Operative."
  ]
 ],
 "Victrix Honour Guard": [
  [
   "Glory of Ultramar",
   "In your opponent’s Shooting phase, when an enemy unit has shot, if a model in this unit was destroyed by those attacks, this unit can make a surge move of up to D6\"."
  ],
  [
   "Honour Guard of Macragge",
   "Attacks that target this unit have -1 to wound rolls."
  ],
  [
   "Banner of Macragge",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured. (Once per battle, per army) When this unit is selected to fight, you can use this ability. If you do, this unit’s melee attacks have +1 A and S."
  ]
 ],
 "Wardens of Ultramar": [
  [
   "Raise the Banner",
   "At the end of your Movement phase, if this unit is controlling an objective, that objective is secured."
  ],
  [
   "Strategium Command",
   "When both players have deployed their armies, you can redeploy up to three friendly ADEPTUS ASTARTES units. When doing so, you can set those units up in strategic reserves, regardless of how many units are already in strategic reserves."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Kor’sarro Khan": [
  [
   "Trophy Taker",
   "This unit’s attacks that target a CHARACTER unit can: Re-roll hit rolls of 1 Re-roll wound rolls of 1."
  ],
  [
   "For the Khan!",
   "This unit’s ranged attacks have [ASSAULT] This unit’s melee attacks have [LANCE]."
  ],
  [
   "Leader",
   "This model can be attached to the following units: ASSAULT INTERCESSOR SQUAD, BLADEGUARD VETERAN SQUAD, COMPANY HEROES, INTERCESSOR SQUAD, STERNGUARD VETERAN SQUAD, VANGUARD VETERAN SQUAD"
  ]
 ],
 "Suboden Khan": [
  [
   "Spear of Chogoris",
   "This unit’s ranged attacks have [Assault]. When this unit is selected to make an advance move, that advance move does not prevent this unit from being eligible to declare a charge. If the assault doctrine is active for this unit, this unit has +1 to advance rolls and charge rolls."
  ],
  [
   "Skilled Riders",
   "This unit has Mobile."
  ],
  [
   "Leader",
   "This model can be attached to the following units: OUTRIDER SQUAD"
  ]
 ]
};

/* DETACHMENTS : [nom, PD, tag unique, nom de la règle, texte, octroi,
   0, nom français, Disposition de Force] */
const DETACHMENTS = [
  ["Assault Brethren",1,"Doctrines","Assault Mastery","You can select the assault doctrine one additional time per battle.","",0,"","Take and Hold"],
  ["Blade of Ultramar",3,"","Mastered Doctrines","If your army includes a Marneus Calgar unit, you can select the assault doctrine/devastator doctrine/tactical doctrine each one additional time per battle.","",0,"","Take and Hold"],
  ["Ceramite Sentinels",2,"","Adaptive Defence","▪ While a friendly ADEPTUS ASTARTES unit is within a terrain area, that unit’s attacks can re-roll wound rolls of 1. ▪ Friendly ADEPTUS ASTARTES units are entrenched while all of the following apply: ▪ That unit is within a terrain area. ▪ That unit was not set up this turn. ▪ No model in that unit moved more than 3\" this turn. ▪ Friendly Darnath Lysander/Tor Garadon units have the following ability: Defensive Mastery: At the start of each phase, this unit is entrenched. DARNATH LYSANDER’s/TOR GARADON’s unit is always entrenched, regardless of the conditions listed above. Restrictions: Your army can include Imperial Fists units, but it cannot include any ADEPTUS ASTARTES units drawn from any other Chapter.","",0,"","Take and Hold"],
  ["Deathwatch Support",1,"","Mission Tactics","Friendly KILL TEAM units with this ability have the following abilities: Furor Tactics When the enemy horde grows close, the Deathwatch will be tasked with the decimation of their core. Aiming not for clinical kills but for maximum destruction over a wide area, they tear the heart from the enemy army. If the devastator doctrine is active for your unit, your unit’s attacks have [SUSTAINED HITS 1]. Malleus Tactics When the giants of war lumber forth, the Deathwatch will adopt Malleus tactics. Even the largest behemoth has a weak point, and the archives of the Deathwatch number them all. If the tactical doctrine is active for your unit, your unit’s attacks have [LETHAL HITS]. Purgatus Tactics By adopting Purgatus tactics, the Deathwatch focus their deadly ire upon the commanders of the enemy host, assassinating them one after another with pitiless head shots and killing thrusts of the blade. If the assault doctrine is active for your unit, your unit’s attacks that target an enemy unit within 9\" of this unit have [PRECISION]. DEATHWATCH ALLIES You can include Deathwatch units in your army, even though they do not have the same Chapter faction keyword as other units in your army. The combined points value of such units cannot exceed 500 points. When mustering your army, unless otherwise stated, you cannot select a DEATHWATCH model to be your WARLORD. In addition KILL TEAM units can only contain enhancements taken from this detachment. This an exception to the Space Marine Chapters Army Rules.","",0,"","Disruption"],
  ["Devastator Brethren",1,"Doctrines","Devastator Mastery","You can select the devastator doctrine one additional time per battle.","",0,"","Purge the Foe"],
  ["Forgefather’s Seekers",2,"","Vulkan's Quest","▪ You can select the devastator doctrine one additional time per battle. ▪ Friendly ADEPTUS ASTARTES units’ ranged attacks that target a unit within 12\", have +1 S. If your army includes a Vulkan He’stan unit, friendly Infernus Squad units have the following: ▪ When this unit is selected to make an advance/fall-back move, that advance/fall-back move does not prevent this unit from being eligible to start an action. ▪ When this unit starts an action, that action does not prevent this unit from being eligible to shoot. Restrictions: Your army can include Salamanders units, but it cannot include any ADEPTUS ASTARTES units drawn from any other Chapter.","",0,"","Priority Assets"],
  ["Gauntlet Task Force",1,"","Combined Deployment","In your Shooting phase, when a friendly Adeptus Astartes Transport unit has shot, you can select one enemy unit hit by those attacks. That enemy unit is assailed until the end of the turn: ▪ While a unit is assailed, when an ADEPTUS ASTARTES unit that disembarked this turn targets that unit, those attacks have [Sustained Hits 1].","",0,"","Reconnaissance"],
  ["Gladius Task Force",3,"","Codex Discipline","You can select one combat doctrine one additional time per battle.","",0,"","Take and Hold"],
  ["Gravis Linebreaker Force",1,"Gravis","Walking Fortress","In a turn a friendly Gravis unit made a normal move, that unit’s ranged attacks: ▪ Do not have [Heavy]. ▪ Have +1 to hit rolls.","",0,"","Take and Hold"],
  ["Gravis Siege Force",1,"Gravis","Indomitable Defence","While a friendly Gravis unit is within range of an objective, attacks that target that unit with a S greater than that unit’s T have -1 to wound rolls.","",0,"","Take and Hold"],
  ["Ironclad Champions",1,"","Enduring Vengeance","Friendly Adeptus Astartes Dreadnought units can re-roll hit rolls of 1.","",0,"","Priority Assets"],
  ["Ironstorm Spearhead",1,"Ironstorm","Ironstorm Auto-targeters","Friendly Adeptus Astartes Vehicle units’ (excluding walker units) ranged attacks can: ▪ Re-roll one hit roll. ▪ Re-roll one wound roll.","",0,"","Purge the Foe"],
  ["Medusa's Wrath",2,"Ironstorm","Armoured Wrath","Each time a friendly ADEPTUS ASTARTES unit is selected to shoot or selected to fight apply one of the following when resolving those attacks: ▪ If that unit is within 6\" of a friendly Cannok Var/Iron Father Feirros unit you can: ▪ Re-roll one hit roll. ▪ Re-roll one wound roll. ▪ Re-roll one damage roll. ▪ Otherwise you can: ▪ Re-roll one hit roll. ▪ Or: Re-roll one wound roll. ▪ Or: Re-roll one damage roll.","",0,"","Purge the Foe"],
  ["Phobos Shadow Force",1,"Phobos","Shadow Masters","When a friendly Phobos or Scout SQUAD unit has shot: ▪ Those attacks do not prevent that unit from being hidden. ▪ Or: That unit can make a normal move of up to D6\". That unit is not eligible to declare a charge until the end of the turn.","",0,"","Disruption"],
  ["Phobos Shock Force",1,"Phobos","Vanguard Ambushers","At the end of your Movement phase, if a friendly Phobos unit is hidden, that unit’s attacks can re-roll wound rolls of 1 until the end of the turn.","",0,"","Disruption"],
  ["Shadowmark Talon",2,"Phobos","Shadow Tactics","Friendly ADEPTUS ASTARTES units have Stealth. Friendly Phobos/Scout Squad units have -3\" detection range. Friendly Aethon Shaan units have the following ability: Unparalleled Tactician: (Once per battle round, per army) When you use the Into Darkness stratagem, that use is -1CP.","",0,"","Disruption"],
  ["Spearpoint Task Force",2,"","Storm-swift Onslaught","▪ You can select the assault doctrine or tactical doctrine one additional time per battle. ▪ Friendly Adeptus Astartes Mounted/Speeder units have +1 to advance rolls. Friendly Suboden Khan units have the following ability: Wrath of the First Khan: At the end of the Fight phase, if this unit was eligible to fight this phase, you can use this ability. If you do: ▪ If this unit is unengaged, this unit can make a normal move. ▪ Or: If this unit is engaged, this unit can make a fall-back move. Restrictions: Your army can include White Scars units, but it cannot include any ADEPTUS ASTARTES units drawn from any other Chapter.","",0,"","Reconnaissance"],
  ["Stormlance Task Force",1,"","Lightning-fast Strike","Friendly Adeptus Astartes Mounted/Speeder units have +2\" M.","",0,"","Reconnaissance"],
  ["Tactical Brethren",1,"Doctrines","Tactical Mastery","You can select the tactical doctrine one additional time per battle.","",0,"","Priority Assets"],
  ["Tacticus Attack Force",1,"Tacticus","Wrath of the Chapter","Friendly Tacticus units can re-roll advance rolls.","",0,"","Take and Hold"],
  ["Tacticus Firestorm Force",1,"Tacticus","Codex Fire-patterns","Friendly Tacticus units’ [Rapid Fire] attacks benefit from [Rapid Fire] when targeting units up to that attack’s maximum range.","",0,"","Priority Assets"],
  ["Terminator Storm Force",1,"Terminator","Death Blow","Friendly Adeptus Astartes Terminator units have +1 to charge rolls.","",0,"","Priority Assets"]
];

/* ENHANCEMENTS : [nom, coût, détachement, texte, cible] */
const ENHANCEMENTS = [
  ["Furious Assault (Upgrade)",15,"Assault Brethren","Adeptus Astartes Infantry unit only. This unit’s melee attacks have [Sustained Hits 1: non-Monster/Vehicle].",{"c": "f", "k": ["Aggressor Squad", "Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Assault Intercessor Squad", "Assault Intercessors with Jump Packs", "Bladeguard Ancient", "Bladeguard Veteran Squad", "Blood Angels Captain", "Blood Claws", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain with Jump Pack", "Castellan", "Centurion Assault Squad", "Centurion Devastator Squad", "Chaplain", "Chaplain in Terminator Armour", "Chaplain with Jump Pack", "Company Heroes", "Crusade Ancient", "Crusader Squad", "Death Company Captain", "Death Company Captain with Jump Pack", "Death Company Marines", "Death Company Marines With Jump Packs", "Deathwatch Terminator Squad", "Deathwatch Veterans", "Deathwing Knights", "Deathwing Terminator Squad", "Decimus Kill Team", "Desolation Squad", "Eliminator Squad", "Emperor’s Champion", "Eradicator Squad with Heavy Bolters", "Eradicator Squad with Melta Rifles", "Execrator", "Fortis Kill Team", "Grey Hunters", "Heavy Intercessor Squad", "Hellblaster Squad", "Inceptor Squad", "Incursor Squad", "Indomitor Kill Team", "Infernus Squad", "Infiltrator Squad", "Inner Circle Companions", "Intercessor Squad", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Reiver Squad", "Sanguinary Guard", "Sanguinary Priest", "Scout Squad", "Spectrus Kill Team", "Sternguard Veteran Squad", "Sword Brethren Squad", "Talonstrike Kill Team", "Techmarine", "Terminator Assault Squad", "Terminator Squad", "Vanguard Veteran Squad", "Vanguard Veteran Squad with Jump Packs", "Watch Master", "Wolf Guard Battle Leader", "Wolf Guard Headtakers", "Wolf Guard Terminators", "Wolf Priest", "Wolf Scouts", "Wulfen", "Wulfen with Storm Shields"]}],
  ["Imperium’s Sword",30,"Assault Brethren","ADEPTUS ASTARTES model only. This model has the following weapon:",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Armour of Antoninus",15,"Blade of Ultramar","Adeptus Astartes model only. This model has:\n\n▪ 2+ Sv.\n▪ Feel No Pain 5+.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Oath of Macragge",20,"Blade of Ultramar","Adeptus Astartes model only. This model’s melee attacks have:\n\n▪ +1 S and AP.\n▪ Or: If the assault doctrine is active for this unit, +2 S and AP.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Student of the Codex",20,"Blade of Ultramar","Captain model only. The tactical doctrine is active for this unit in addition to any other combat doctrine.",{"c": "f", "k": ["Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Death Company Captain", "Death Company Captain with Jump Pack", "Marshal", "Watch Master"]}],
  ["Veteran of Behemoth",20,"Blade of Ultramar","Adeptus Astartes model only. This unit’s ranged attacks have [Sustained Hits 1].",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Castellum Omnivox",10,"Ceramite Sentinels","Adeptus Astartes unit only. When this unit makes a advance/fall-back move, that move does not prevent this unit from being eligible to start an action.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Defensive Mastery",10,"Ceramite Sentinels","Adeptus Astartes model only. When both players have deployed their armies, you can redeploy up to three friendly Adeptus Astartes Infantry units. When doing so, you can set those units up in strategic reserves, regardless of how many units are already in strategic reserves.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Honour Indefatigable",10,"Ceramite Sentinels","Gravis model only. (Once per battle, per army) At the end of a phase in which this model is destroyed, roll one D6:\n\n▪ On a 2+, set this model back up on the battlefield as close as possible to where it was destroyed, unengaged, with 3 wounds remaining.",{"c": "f", "k": ["Apothecary Biologis", "Captain in Gravis Armour"]}],
  ["Spy-skull Data Link",10,"Ceramite Sentinels","ADEPTUS ASTARTES unit only. This unit’s ranged weapons have [IGNORES COVER].",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Beacon Angelis",25,"Deathwatch Support","ADEPTUS ASTARTES model only. If this unit is a Kill Team unit, this unit has:\n\n▪ Deep Strike.\n▪ When you target this unit with the Rapid Ingress Stratagem, that use is -1CP.",{"c": "f", "k": ["Watch Master"]}],
  ["Honour of Vigilance",20,"Devastator Brethren","Adeptus Astartes model only. \n▪ This unit's ranged attacks have [Lethal Hits]\n▪ If the devastator doctrine is active for this unit, this unit can re-roll advance rolls.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Master-forged Firearms",15,"Devastator Brethren","Adeptus Astartes Infantry/Mounted model only. This model's ranged attacks (excluding [Psychic] attacks) have +1A, S, AP and D.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Adamantine Mantle",20,"Forgefather’s Seekers","Adeptus Astartes model only. Attacks allocated to this model have -1D.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Forged in Battle",25,"Forgefather’s Seekers","Adeptus Astartes model only. This unit can ignore modifiers to:\n\n\n▪ BS.\n▪ WS.\n▪ Hit rolls.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Immolator",20,"Forgefather’s Seekers","Adeptus Astartes model only. This unit’s [TORRENT] weapons have +1A.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["War-tempered Artifice",25,"Forgefather’s Seekers","Adeptus Astartes model only. This model’s melee attacks have:\n\n\n▪ +1S.\n▪ +1D.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Damocles-class Uplink",15,"Gauntlet Task Force","Captain model only. In your Movement phase, if this unit is embarked within a Transport unit, you can select one friendly Adeptus Astartes Infantry unit within 6\" of that Transport unit and select one combat doctrine. That combat doctrine is active for that Infantry unit.",{"c": "f", "k": ["Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Death Company Captain", "Death Company Captain with Jump Pack", "Marshal", "Watch Master"]}],
  ["Linebreaker Onslaught",20,"Gauntlet Task Force","Adeptus Astartes Infantry model only. If this unit disembarked this turn:\n▪ This unit can re-roll charge rolls\n▪ Enemy units cannot target this unit with snap shooting attacks.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Adept of the Codex",20,"Gladius Task Force","Captain model only. The tactical doctrine is active for this unit in addition to any other combat doctrine",{"c": "f", "k": ["Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Death Company Captain", "Death Company Captain with Jump Pack", "Marshal", "Watch Master"]}],
  ["Artificer Armour",15,"Gladius Task Force","Adeptus Astartes model only. This model has:\n▪ 2+ Sv\n▪  Feel No Pain 5+",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Laurels of Triumph",20,"Gladius Task Force","Adeptus Astartes model only. This model's melee attacks have:\n▪ +1S and AP\n▪ Or: if the assault doctrine is active for this unit, +2S and AP",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Standard of the Emperor Ascendant",25,"Gladius Task Force","Ancient Model only. This model has:\n▪ +1OC and Ld\n▪ Feel No Pain 5+\n▪ The following ability:\nAncient Exhortation (Once per battle, per army). When this unit is selected to fight, you can use this ability. If you do, this unit's melee attacks have +1A until the end of the phase.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Bladeguard Ancient"]}],
  ["Indefatigable Fortitude",20,"Gravis Linebreaker Force","Gravis model only. Attacks that target this unit with a S greater than this unit's T have -1 to wound rolls.",{"c": "f", "k": ["Apothecary Biologis", "Captain in Gravis Armour"]}],
  ["Relentless Advance",20,"Gravis Linebreaker Force","Gravis model only. This unit has Scouts 5\"",{"c": "f", "k": ["Apothecary Biologis", "Captain in Gravis Armour"]}],
  ["Immovable Conquerors (Upgrade)",15,"Gravis Siege Force","Gravis unit only. This unit has +1 OC.",{"c": "f", "k": ["Aggressor Squad", "Apothecary Biologis", "Captain in Gravis Armour", "Decimus Kill Team", "Eradicator Squad with Heavy Bolters", "Eradicator Squad with Melta Rifles", "Heavy Intercessor Squad", "Inceptor Squad", "Indomitor Kill Team", "Talonstrike Kill Team"]}],
  ["Narthecis Gauntlet",20,"Gravis Siege Force","Apothecary Biologis model only. In your Command phase, this unit heals D3+1 wounds.",{"c": "f", "k": ["Apothecary Biologis"]}],
  ["Artificer Sarcophagus (Upgrade)",40,"Ironclad Champions","Dreadnought unit only. Attacks that target this unit have -1 D.",{"c": "f", "k": ["Ballistus Dreadnought", "Brutalis Dreadnought", "Death Company Dreadnought", "Dreadnought", "Redemptor Dreadnought", "Venerable Dreadnought", "Wulfen Dreadnought"]}],
  ["Venerable Champion (Aura) (Upgrade)",30,"Ironclad Champions","Dreadnought unit only. While a friendly Adeptus Astartes Infantry/Mounted unit is within 6\" of this unit, that unit’s attacks can re-roll hit rolls of 1.",{"c": "f", "k": ["Ballistus Dreadnought", "Brutalis Dreadnought", "Death Company Dreadnought", "Dreadnought", "Redemptor Dreadnought", "Venerable Dreadnought", "Wulfen Dreadnought"]}],
  ["Gunnery Honours (Upgrade)",15,"Ironstorm Spearhead","Adeptus Astartes Vehicle unit only (excluding Dedicated Transport/Fly/Walker units). This unit’s ranged attacks have [Heavy].",{"c": "f", "k": ["Astraeus", "Baal Predator", "Cerberus", "Falchion", "Firestrike Servo-Turrets", "Gladiator Lancer", "Gladiator Reaper", "Gladiator Valiant", "Hammerfall Bunker", "Invader ATVs", "Kratos", "Land Raider", "Land Raider Crusader", "Land Raider Excelsior", "Land Raider Redeemer", "Mastodon", "Predator Annihilator", "Predator Destructor", "Rapier Carrier", "Repulsor", "Repulsor Executioner", "Rhino Primaris", "Sicaran", "Tarantula Air Defence Battery", "Tarantula Sentry Battery", "Typhon", "Vindicator", "Whirlwind"]}],
  ["Redoubtable Machine Spirit (Upgrade)",25,"Ironstorm Spearhead","Adeptus Astartes Vehicle unit only (excluding Dedicated Transport/Fly/Walker units). This unit: ▪ Has 5+ InSv. ▪ At the end of your Command phase, heals 1 wound.",{"c": "f", "k": ["Astraeus", "Baal Predator", "Cerberus", "Falchion", "Firestrike Servo-Turrets", "Gladiator Lancer", "Gladiator Reaper", "Gladiator Valiant", "Hammerfall Bunker", "Invader ATVs", "Kratos", "Land Raider", "Land Raider Crusader", "Land Raider Excelsior", "Land Raider Redeemer", "Mastodon", "Predator Annihilator", "Predator Destructor", "Rapier Carrier", "Repulsor", "Repulsor Executioner", "Rhino Primaris", "Sicaran", "Tarantula Air Defence Battery", "Tarantula Sentry Battery", "Typhon", "Vindicator", "Whirlwind"]}],
  ["Adept of the Omnissiah",25,"Medusa's Wrath","TECHMARINE model only. (Once per battle round, per army) When an enemy unit targets a friendly ADEPTUS ASTARTES VEHICLE unit within 6” of this unit, you can use this ability. If you do, that VEHICLE unit has Feel No Pain 5+ until that enemy unit has attacked.",{"c": "f", "k": ["Iron Priest", "Techmarine"]}],
  ["Master of the Machine War",25,"Medusa's Wrath","ADEPTUS ASTARTES model only. In your Movement phase, you can select one visible friendly ADEPTUS ASTARTES VEHICLE unit within 6” of this model and then select the devastator doctrine or tactical doctrine. That doctrine is active for that VEHICLE unit until the start of your next Command phase.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Target Augury Web",30,"Medusa's Wrath","TECHMARINE model only. In your movement phase, at the start or end of this unit’s move, you can select one friendly ADEPTUS ASTARTES VEHICLE model within 3\" of this unit. That VEHICLE model’s attacks have [LETHAL HITS] until the start of your next Command phase",{"c": "f", "k": ["Iron Priest", "Techmarine"]}],
  ["The Flesh is Weak",15,"Medusa's Wrath","ADEPTUS ASTARTES model only. This model:\n\n\n▪ Has +1 T.\n▪ Has Feel No Pain 5+.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Execute and Redeploy",25,"Phobos Shadow Force","Phobos model only. In your shooting phase, after this unit has shot, if this unit is unengaged, this unit can make a normal move of up to 6\". If it does, this unit is not eligible to declare a charge until the end of the turn.",{"c": "f", "k": ["Captain in Phobos Armour", "Librarian in Phobos Armour", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon"]}],
  ["Venator Omni-auspex",15,"Phobos Shadow Force","Phobos model only. This unit's attacks that target a hidden units can:\n▪ Re-roll wound rolls of 1\n▪ Or: If the assault  doctrine is active for this unit, re-roll wound rolls of 1 and 2",{"c": "f", "k": ["Captain in Phobos Armour", "Librarian in Phobos Armour", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon"]}],
  ["Seal of Shrouding",15,"Phobos Shock Force","Phobos model only. Enemy units cannot target this unit with snap shooting attacks.",{"c": "f", "k": ["Captain in Phobos Armour", "Librarian in Phobos Armour", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon"]}],
  ["Venator Omni-auspex",15,"Phobos Shock Force","Phobos model only. This unit's attacks that target a hidden units can:\n▪ Re-roll wound rolls of 1\n▪ Or: If the assault  doctrine is active for this unit, re-roll wound rolls of 1 and 2",{"c": "f", "k": ["Captain in Phobos Armour", "Librarian in Phobos Armour", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon"]}],
  ["Blackwing Shroud",25,"Shadowmark Talon","Adeptus Astartes Infantry model only. This unit has Infiltrators.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Coronal Susurrant",30,"Shadowmark Talon","Phobos model only. Each enemy unit (excluding Monster/Vehicle units) engaged with this unit cannot be targeted by controlling player stratagems.",{"c": "f", "k": ["Captain in Phobos Armour", "Librarian in Phobos Armour", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon"]}],
  ["Hunter’s Instincts",25,"Shadowmark Talon","Adeptus Astartes model only. In your first Movement phase, this unit can make an ingress move.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Umbral Raptor",15,"Shadowmark Talon","Adeptus Astartes infantry model only. This model has:\n\n\n▪ Fights First.\n▪ Lone Operative.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Chogorian Huntmaster (Upgrade)",20,"Spearpoint Task Force","Adeptus Astartes Mounted/Speeder unit only. When this unit is selected to make an ingress move, treat the current battle round number as being one higher than it actually is.",{"c": "f", "k": ["Captain on Bike", "Chaplain on Bike", "Invader ATVs", "Land Speeder", "Land Speeder Vengeance", "Outrider Squad", "Ravenwing Black Knights", "Ravenwing Command Squad", "Ravenwing Darkshroud", "Scout Bike Squad", "Storm Speeder Hailstrike", "Storm Speeder Hammerstrike", "Storm Speeder Thunderstrike", "Thunderwolf Cavalry"]}],
  ["Hunter’s Eye",25,"Spearpoint Task Force","Adeptus Astartes model only. This unit’s ranged attacks:\n\n▪ Have [IGNORES COVER].\n▪ Have [SUSTAINED HITS 1].",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Spearpoint Paragon",25,"Spearpoint Task Force","Adeptus Astartes model only. This model’s melee attacks have:\n\n\n▪ +1 S and AP.\n▪ Or: If this unit made a charge move this turn, +2 S and AP.",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Stormseers' Wisdom",15,"Spearpoint Task Force","",null],
  ["Auspex Triangulation Shrines (Upgrade)",10,"Stormlance Task Force","Adeptus Astartes speeder unit only. At the start of your Shooting phase, select one visible enemy unit within 12\" of this unit. That enemy unit is spotted: ▪ While a unit is spotted, that unit has +3\" detection range.",{"c": "f", "k": ["Land Speeder", "Land Speeder Vengeance", "Ravenwing Darkshroud", "Storm Speeder Hailstrike", "Storm Speeder Hammerstrike", "Storm Speeder Thunderstrike"]}],
  ["Supercharged Engines (Upgrade)",10,"Stormlance Task Force","Adeptus Astartes Mounted unit only. This unit can re-roll advance rolls.",{"c": "f", "k": ["Captain on Bike", "Chaplain on Bike", "Invader ATVs", "Outrider Squad", "Ravenwing Black Knights", "Ravenwing Command Squad", "Scout Bike Squad", "Thunderwolf Cavalry"]}],
  ["Laurels of Vigilance",10,"Tactical Brethren","Adeptus Astartes model only. (Once per battle round per army) When you use the Fire Overwatch/Heroic Intervention stratagem, if you target a friendly Adeptus Astartes Battleline unit within 12\" of this model with that stratagem, that use is -1CP",{"c": "f", "k": ["Ancient", "Ancient in Terminator Armour", "Apothecary", "Apothecary Biologis", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain in Terminator Armour", "Chaplain on Bike", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Iron Priest", "Judiciar", "Librarian", "Librarian in Phobos Armour", "Librarian in Terminator Armour", "Lieutenant", "Lieutenant in Phobos Armour", "Lieutenant with Combi-weapon", "Marshal", "Ravenwing Command Squad", "Sanguinary Priest", "Techmarine", "Watch Master", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Tactical Insight",15,"Tactical Brethren","Captain model only. The tactical doctrine is active for this unit in addition to any other combat doctrine",{"c": "f", "k": ["Blood Angels Captain", "Captain", "Captain in Gravis Armour", "Captain in Phobos Armour", "Captain in Terminator Armour", "Captain on Bike", "Captain with Jump Pack", "Death Company Captain", "Death Company Captain with Jump Pack", "Marshal", "Watch Master"]}],
  ["Martial Paragon",10,"Tacticus Attack Force","Tacticus model only. This unit's attacks can:\n▪ Re-roll one hit roll\n▪ Re-roll one wound roll.",{"c": "f", "k": ["Ancient", "Apothecary", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Judiciar", "Librarian", "Lieutenant", "Marshal", "Sanguinary Priest", "Techmarine", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Spearpoint War Leader",15,"Tacticus Attack Force","Tacticus model only. This unit has Scouts 6\"",{"c": "f", "k": ["Ancient", "Apothecary", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Judiciar", "Librarian", "Lieutenant", "Marshal", "Sanguinary Priest", "Techmarine", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Cyber-familiar",15,"Tacticus Firestorm Force","Tacticus model only. When both players have deployed their armies, you can redeploy up to three friendly Adeptus Astartes units. When doing so, you can set those units up in strategic reserves, regardless of how many units are already in strategic reserves.",{"c": "f", "k": ["Ancient", "Apothecary", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Judiciar", "Librarian", "Lieutenant", "Marshal", "Sanguinary Priest", "Techmarine", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Tempered in Battle (Aura)",10,"Tacticus Firestorm Force","Adeptus Astartes model only. Friendly Adeptus Astartes units within 6” of this model can re-roll leadership rolls.",{"c": "f", "k": ["Ancient", "Apothecary", "Bladeguard Ancient", "Blood Angels Captain", "Captain", "Captain with Jump Pack", "Castellan", "Chaplain", "Chaplain with Jump Pack", "Crusade Ancient", "Death Company Captain", "Death Company Captain with Jump Pack", "Emperor’s Champion", "Execrator", "Judiciar", "Librarian", "Lieutenant", "Marshal", "Sanguinary Priest", "Techmarine", "Wolf Guard Battle Leader", "Wolf Priest"]}],
  ["Champion of the First Company",20,"Terminator Storm Force","Adeptus Astartes Terminator model only. This unit's melee attacks have [Lethal Hits]",{"c": "f", "k": ["Ancient in Terminator Armour", "Captain in Terminator Armour", "Chaplain in Terminator Armour", "Librarian in Terminator Armour"]}],
  ["Corporeum Reliquary",25,"Terminator Storm Force","Adeptus Astartes Terminator model only. In your first Movement phase, this unit can make an ingress move.",{"c": "f", "k": ["Ancient in Terminator Armour", "Captain in Terminator Armour", "Chaplain in Terminator Armour", "Librarian in Terminator Armour"]}]
];

/* STRATS : [nom, détachement, famille, PC, quand, cible, effet,
   restrictions]. Texte de l'export Wahapedia, en anglais. */
const STRATS = [
  ["Armour of Contempt","Assault Brethren","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit have -1 AP until that enemy unit has attacked.",""],
  ["Duty in Death","Assault Brethren","",1,"Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","When a model in your unit is destroyed, if your unit has not been selected to fight this phase, roll one D6, with +1 to that roll if the assault doctrine is active for your unit: ▪ On a 4+, do not remove that model from the battlefield. When your unit has fought, or at the end of the phase (whichever comes first), that model is removed from the battlefield.",""],
  ["Gene-Wrought Might","Assault Brethren","",1,"Fight phase, when a friendly ADEPTUS ASTARTES unit is selected to fight.","That ADEPTUS ASTARTES unit.","Your unit’s melee attacks have: ▪ [Lance]. ▪ Or: If the assault doctrine is active for your unit, [Lance] and +1 AP.",""],
  ["Armour of Contempt","Blade of Ultramar","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit have -1 AP until that enemy unit has attacked.",""],
  ["Courage and Honour!","Blade of Ultramar","",1,"Fight phase, when a friendly ADEPTUS ASTARTES unit is selected to fight.","That ADEPTUS ASTARTES unit.","Your unit’s melee attacks have [Lance].",""],
  ["Exemplary Vigilance","Blade of Ultramar","",1,"Your Shooting phase, when a friendly ADEPTUS ASTARTES unit is selected to shoot.","That ADEPTUS ASTARTES unit.","Your unit’s ranged attacks have [IGNORES COVER].",""],
  ["Practical Tactics","Blade of Ultramar","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Adeptus Astartes Infantry/Mounted unit.","That ADEPTUS ASTARTES INFANTRY/MOUNTED unit.","Your unit can make a normal move of up to D3+3\".",""],
  ["Tactical Foresight","Blade of Ultramar","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit with a S greater than this unit’s T have -1 to wound rolls.",""],
  ["Ultramarian Adaptivity","Blade of Ultramar","",1,"Your Command phase.","One friendly ADEPTUS ASTARTES unit.","Select one combat doctrine. That combat doctrine is active for your unit until the start of your next Command phase.",""],
  ["Augmented Targeting","Ceramite Sentinels","",1,"Your Shooting phase or the Fight phase, when a friendly ADEPTUS ASTARTES unit is selected to attack.","That ADEPTUS ASTARTES unit.","Your unit’s attacks have: ▪ [LETHAL HITS]. ▪ Or: [SUSTAINED HITS 1]. ▪ Or: If your unit is entrenched, [LETHAL HITS] and [SUSTAINED HITS 1].",""],
  ["Establish Supremacy","Ceramite Sentinels","",1,"Fight phase, when a friendly entrenched ADEPTUS ASTARTES INFANTRY unit is selected to make a consolidation move.","That ADEPTUS ASTARTES INFANTRY unit.","You can select the objective consolidation mode for that consolidation move, regardless of that consolidation move’s Before Moving restrictions. Designer’s Note: This means your unit can move out of engagement range with enemy units, provided it meets the conditions of the objective consolidation mode.",""],
  ["Evasive Repositioning","Ceramite Sentinels","",1,"Your opponent’s Shooting phase, when an enemy unit has shot.","One friendly unengaged Adeptus Astartes Infantry/Mounted unit that lost a wound as a result of those attacks.","▪ Your unit can make a normal move of up to D6\". ▪ Or: If your unit is entrenched, your unit can make a normal move of up to D3+3\". Your unit is not able to embark within a TRANSPORT until the end of the turn.",""],
  ["Priority Strike","Ceramite Sentinels","",1,"Your Shooting phase or the Fight phase, when a friendly Adeptus Astartes Infantry/Mounted unit is selected to attack.","That ADEPTUS ASTARTES INFANTRY/MOUNTED unit.","Your unit’s attacks that target a MONSTER/VEHICLE unit, have +1 to wound rolls.",""],
  ["Stand to the End","Ceramite Sentinels","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit (excluding MONSTER/VEHICLE units).","That ADEPTUS ASTARTES unit.","▪ Attacks that target your unit with a S greater than your unit’s T have -1 to wound rolls. ▪ Or: If your unit is entrenched, attacks that target your unit have -1 to wound rolls.",""],
  ["Unyielding Might","Ceramite Sentinels","",1,"Command phase.","One friendly ADEPTUS ASTARTES unit that is within range of an objective.","Your unit has +1 OC until the end of the turn.",""],
  ["Blackstar Extraction","Deathwatch Support","",1,"End of your opponent’s Fight phase.","One friendly unengaged KILL TEAM unit.","Place your unit in strategic reserves.",""],
  ["Dragonfire Rounds","Deathwatch Support","",1,"Your Shooting phase when a KILL TEAM unit is selected to shoot.","That KILL TEAM unit.","Your unit’s ranged attacks: ▪ Can re-roll wound rolls of 1. ▪ Have [IGNORES COVER].",""],
  ["Hellfire Rounds","Deathwatch Support","",1,"Your Shooting phase when a KILL TEAM unit is selected to shoot.","That KILL TEAM unit.","Your unit’s ranged attacks (excluding [DEVASTATING WOUNDS] attacks) have [ANTI-non-VEHICLE 4+].",""],
  ["Kraken Rounds","Deathwatch Support","",1,"Your Shooting phase when a KILL TEAM unit is selected to shoot.","That KILL TEAM unit.","Your unit’s ranged attacks have: ▪ Have +6\" R. ▪ Have +1 S.",""],
  ["Armour of Contempt","Devastator Brethren","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit have -1 AP until that enemy unit has attacked.",""],
  ["Hail of Vengeance","Devastator Brethren","",2,"Your opponent’s Shooting phase, when an enemy unit has shot, if those attacks destroyed a model in a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Your unit shoots using normal shooting, but while doing so your unit can only target that enemy unit.",""],
  ["Storm of Fire","Devastator Brethren","",1,"Your Shooting phase, when a friendly ADEPTUS ASTARTES unit is selected to shoot.","That ADEPTUS ASTARTES unit.","Your unit’s ranged attacks have: ▪ [Ignores Cover]. ▪ Or: If the devastator doctrine is active for your unit, [Ignores Cover] and +1 AP.",""],
  ["Blazing Earth","Forgefather’s Seekers","",1,"Start of your opponent’s Charge phase.","One friendly unengaged ADEPTUS ASTARTES unit equipped with one or more Torrent/Melta weapons.","Select one visible enemy unit within 12\" of your unit. That enemy unit has -1 to charge rolls.",""],
  ["Burning Vengeance","Forgefather’s Seekers","",1,"Your opponent’s Shooting phase, when an enemy unit has shot a friendly Adeptus Astartes Transport unit.","One friendly ADEPTUS ASTARTES unit embarked within that ADEPTUS ASTARTES TRANSPORT unit.","Your ADEPTUS ASTARTES unit can: ▪ Make a disembark move. ▪ Shoot using normal shooting, but when doing so your unit can only target that enemy unit.",""],
  ["Crucible of Battle","Forgefather’s Seekers","",1,"Your Shooting phase or the Fight phase, when a friendly Adeptus Astartes infantry unit is selected to attack an enemy unit within 6\".","That ADEPTUS ASTARTES INFANTRY unit.","Your unit’s attacks can: ▪ Re-roll hit rolls of 1. ▪ Re-roll wound rolls of 1.",""],
  ["Forged in Fire","Forgefather’s Seekers","",1,"Your Shooting phase, when a friendly engaged ADEPTUS ASTARTES unit is selected to shoot.","That ADEPTUS ASTARTES unit.","Your unit’s Torrent weapons: ▪ Do not have [Blast]. ▪ Have [Close-Quarters]. ▪ Have +1 A.",""],
  ["Immolation Protocols","Forgefather’s Seekers","",1,"Your Shooting phase, when a friendly Adeptus Astartes infantry unit is selected to attack.","That ADEPTUS ASTARTES INFANTRY.","Your unit’s ranged [TORRENT] attacks have +1 AP.",""],
  ["Wrath and Ruin","Forgefather’s Seekers","",1,"Your Command phase.","One friendly Adeptus Astartes Infantry unit.","The assault doctrine or tactical doctrine is active for your unit, until the start of your next Command phase.",""],
  ["Aggressive Disembarkation","Gauntlet Task Force","",1,"Any phase, when a friendly ADEPTUS ASTARTES unit embarked within a Transport is selected to move.","That ADEPTUS ASTARTES unit.","While making that move, each model in your unit can be set up within the set-up distance of that TRANSPORT. This allows you to set up your unit within the set-up distance of your TRANSPORT, instead of wholly within that distance.",""],
  ["Duty Is Never Done","Gauntlet Task Force","",1,"End of the Fight phase.","One friendly unengaged Adeptus Astartes Infantry unit that was eligible to fight this phase, is wholly within 6\" of a friendly Transport unit, and is eligible to embark within that TRANSPORT unit.","Your unit embarks within that TRANSPORT unit.",""],
  ["Storm and Secure","Gauntlet Task Force","",1,"End of your Movement phase.","One friendly Adeptus Astartes Transport unit that has an Adeptus Astartes Battleline unit embarked within it.","Select one objective your unit is controlling. That objective is secured.",""],
  ["A Worthy Death","Gladius Task Force","",1,"Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","When a model in your unit is destroyed, if your unit has not been selected to fight this phase, roll one D6: ▪ On a 4+, do not remove that model from the battlefield. When your unit has fought, or at the end of the phase (whichever comes first), that model is removed from the battlefield.",""],
  ["Adaptive Strategy","Gladius Task Force","",1,"Your Command phase.","One friendly ADEPTUS ASTARTES unit.","Select one combat doctrine. That combat doctrine is active for your unit until the start of your next Command phase.",""],
  ["Armour of Contempt","Gladius Task Force","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit have -1 AP until that enemy unit has attacked.",""],
  ["Might of Angels","Gladius Task Force","",1,"Fight phase, when a friendly ADEPTUS ASTARTES unit is selected to fight.","That ADEPTUS ASTARTES unit.","Your unit’s melee attacks have [Lance].",""],
  ["Responsive Tactics","Gladius Task Force","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Adeptus Astartes Infantry/Mounted unit.","That ADEPTUS ASTARTES INFANTRY/MOUNTED unit.","Your unit can make a normal move of up to D6\".",""],
  ["Storm of Devastation","Gladius Task Force","",1,"Your Shooting phase, when a friendly ADEPTUS ASTARTES unit is selected to shoot.","That ADEPTUS ASTARTES unit.","Your unit’s ranged attacks have [IGNORES COVER].",""],
  ["Annihilating Force","Gravis Linebreaker Force","",1,"Your Shooting phase or the Fight phase, when a friendly Gravis unit is selected to attack.","That GRAVIS unit.","Your unit’s attacks have [Lethal Hits].",""],
  ["Armoured Impact","Gravis Linebreaker Force","",1,"Your Charge phase, when a friendly Gravis unit ends a charge move.","That GRAVIS unit.","When your unit ends a charge move, you can select one enemy unit engaged with your unit. If you do, roll one D6 for each model in your unit engaged with that enemy unit: ▪ For each 3+, that enemy unit suffers 1 mortal wound.",""],
  ["Purgation Push","Gravis Linebreaker Force","",1,"Your Shooting phase, when a friendly Gravis unit has shot.","That GRAVIS unit.","▪ If your unit is unengaged, your unit can make a normal move of up to 5\", and must end that move within range of an objective. ▪ Your unit is not eligible to declare a charge or embark within a Transport until the end of the turn.",""],
  ["Annihilating Force","Gravis Siege Force","",1,"Your Shooting phase or the Fight phase, when a friendly Gravis unit is selected to attack.","That GRAVIS unit.","Your unit’s attacks have [Lethal Hits].",""],
  ["Stand Unyielding","Gravis Siege Force","",1,"End of your Movement phase.","One friendly Gravis unit.","Select one objective your unit is controlling. That objective is secured.",""],
  ["Suppression Volleys","Gravis Siege Force","",1,"Your Shooting phase, when a friendly Gravis unit has shot.","That GRAVIS unit.","Select one enemy unit hit by those attacks. That enemy unit makes a battle-shock roll, with -1 to that battle-shock roll.",""],
  ["Adamantine Terror","Ironclad Champions","",1,"Start of the Fight phase.","One friendly Dreadnought unit.","Each enemy unit engaged with your unit makes a battle-shock roll, with -1 to that battle-shock roll.",""],
  ["Mercy Is Weakness","Ironclad Champions","",1,"Your Shooting phase or the Fight phase, when a friendly Dreadnought unit is selected to attack.","That DREADNOUGHT unit.","Your unit’s attacks have: ▪ [lethal hits]. ▪ Or: [Sustained Hits 1].",""],
  ["Upstoppable Advance","Ironclad Champions","",1,"Your Movement/Charge phase, when a friendly Dreadnought unit is selected to move or declares a charge.","That DREADNOUGHT unit.","Your unit has Mobile.",""],
  ["Headhunter Doctrine","Ironstorm Spearhead","",1,"Your Shooting phase, when a friendly Adeptus Astartes Vehicle unit (excluding Dedicated Transport/Fly/Walker units) is selected to shoot.","That ADEPTUS ASTARTES VEHICLE unit.","Your unit’s ranged attacks have [Lethal Hits: Monster/Vehicle].",""],
  ["Layered Ceramite","Ironstorm Spearhead","",1,"Any phase, when a friendly Adeptus Astartes Vehicle unit suffers a mortal wound.","That ADEPTUS ASTARTES VEHICLE unit.","Your unit has Feel No Pain 5+ against mortal wounds.",""],
  ["Might of the Machine Spirit","Ironstorm Spearhead","",1,"Your Command phase.","One friendly Adeptus Astartes Vehicle unit (excluding Dedicated Transport/Fly/Walker units).","Until the start of your next Command phase, your unit can ignore modifiers to your unit’s: ▪ M. ▪ BS. ▪ Hit rolls and wound rolls.",""],
  ["Ancient Fury","Medusa's Wrath","",1,"Your Command phase.","One friendly ADEPTUS ASTARTES DREADNOUGHT unit.","Until the start of your next Command phase, your unit has: ▪ +1\" M. ▪ +1 T. ▪ +1 Ld. ▪ +1 OC. ▪ +1 to hit rolls.",""],
  ["Methodical Brutality","Medusa's Wrath","",1,"Your Shooting phase or the Fight phase when a friendly ADEPTUS ASTARTES unit is selected to attack.","That ADEPTUS ASTARTES unit.","Your unit’s attacks have [SUSTAINED HITS 1]. SECONDARY EFFECT: ▪ If your unit is a VEHICLE unit, have +1 to wound rolls.",""],
  ["Power of the Machine Spirit","Medusa's Wrath","",1,"Your opponent’s Shooting phase, when an enemy unit that targeted a friendly unengaged Adeptus Astartes Vehicle unit has shot.","That ADEPTUS ASTARTES VEHICLE unit.","Your unit shoots using: ▪ Snap shooting. ▪ Or: If your unit is at half-strength/below half-strength, normal shooting. While doing so your unit can only target that enemy unit.",""],
  ["Spirits of Iron","Medusa's Wrath","",1,"Any phase, when a friendly ADEPTUS ASTARTES unit suffers a mortal wound.","That ADEPTUS ASTARTES unit.","Your unit has Feel no pain 5+ against mortal wounds.",""],
  ["Unbowed Conviction","Medusa's Wrath","",1,"Your Command phase.","One friendly ADEPTUS ASTARTES unit that is below starting strength.","Until the start of your next Command phase, your unit can ignore modifiers to your unit’s: ▪ BS and WS. ▪ Hit rolls and Wound rolls.",""],
  ["Vengeful Animus","Medusa's Wrath","",1,"Any phase, when a friendly ADEPTUS ASTARTES VEHICLE unit is destroyed, before rolling for deadly demise.","That friendly ADEPTUS ASTARTES VEHICLE unit.","Change any deadly demise rolls made for this unit to an unmodified 6.",""],
  ["Mortis Snares","Phobos Shadow Force","",1,"End of your Movement phase.","One friendly unengaged Phobos/Scout Squad unit.","If your unit is controlling an objective, that objective is snared. While an objective is snared, when an enemy unit ends a move within range of that objective, roll one D6: ▪ On a 2+, that enemy unit suffers D6 mortal wounds. ▪ That objective is no longer snared.",""],
  ["Strike from the Shadows","Phobos Shadow Force","",1,"Your Shooting phase or the Fight phase, when a friendly hidden Phobos unit is selected to attack.","That PHOBOS unit.","Your unit’s attacks have: ▪ +1 S. ▪ [Lethal Hits].",""],
  ["Tactical Withdrawal","Phobos Shadow Force","",1,"End of your opponent’s Fight phase.","One friendly unengaged Phobos/Scout SQUAD unit.","Place your unit in strategic reserves.",""],
  ["Strike from the Shadows","Phobos Shock Force","",1,"Your Shooting phase or the Fight phase, when a friendly hidden Phobos unit is selected to attack.","That PHOBOS unit.","Your unit’s attacks have: ▪ +1 S. ▪ [Lethal Hits].",""],
  ["Transhuman Reactions","Phobos Shock Force","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Phobos unit.","That PHOBOS unit.","Your unit can make a normal move of: ▪ Up to D6\". ▪ Or: If the tactical doctrine is active for your unit, up to 6\".",""],
  ["Umbral Evasion","Phobos Shock Force","",1,"Your opponent’s Shooting phase, when an enemy unit targets a friendly Phobos unit.","That PHOBOS unit.","Ranged attacks that target your unit have -1 to hit rolls.",""],
  ["Feint and Thrust","Shadowmark Talon","",1,"Your Command phase.","One friendly Adeptus Astartes Infantry unit.","The tactical doctrine is active for your unit in addition to any other combat doctrine, until the start of your next Command phase.",""],
  ["Into Darkness","Shadowmark Talon","",1,"End of your opponent’s Fight phase.","One unengaged Adeptus Astartes Infantry unit.","Place your unit in strategic reserves.",""],
  ["Lay Low the Tyrants","Shadowmark Talon","",1,"Fight phase, when a friendly Adeptus Astartes Infantry unit is selected to fight.","That ADEPTUS ASTARTES INFANTRY.","Your unit’s melee attacks have [Precision].",""],
  ["Murderous Fusillade","Shadowmark Talon","",1,"Your Shooting phase, when a friendly Adeptus Astartes Infantry unit that made an ingress move this turn is selected to shoot.","That ADEPTUS ASTARTES INFANTRY unit.","Your unit’s ranged attacks have: ▪ +1 BS. ▪ +1 AP.",""],
  ["Raptorial Vigilance","Shadowmark Talon","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Adeptus Astartes Infantry unit.","That ADEPTUS ASTARTES INFANTRY unit.","Your unit can make a normal move of: ▪ Up to D6\". ▪ Or: If your unit is a Phobos/Scout Squad unit, up to 6\".",""],
  ["Suppressed Weapons","Shadowmark Talon","",1,"Your Shooting phase, when a friendly Adeptus Astartes Infantry unit has shot.","That ADEPTUS ASTARTES INFANTRY unit.","Those attacks do not prevent your unit from being hidden.",""],
  ["Evasive Manoeuvers","Spearpoint Task Force","",1,"Your opponent’s Shooting phase, when an enemy unit targets a friendly Adeptus Astartes Mounted/Speeder unit.","That ADEPTUS ASTARTES MOUNTED/SPEEDER unit.","Ranged attacks that target your unit have -1 to wound rolls.",""],
  ["Flawless Riders","Spearpoint Task Force","",1,"Your Movement/Charge phase, when a friendly Adeptus Astartes mounted unit is selected to move or declares a charge.","That ADEPTUS ASTARTES MOUNTED unit.","Your unit has Mobile.",""],
  ["Hunter's Instincts","Spearpoint Task Force","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Adeptus Astartes Infantry/Mounted/Speeder unit.","That ADEPTUS ASTARTES INFANTRY/MOUNTED/SPEEDER unit.","Your unit can make a normal move of up to D3+3\".",""],
  ["Mobile Lethality","Spearpoint Task Force","",1,"Your Movement phase, when a friendly ADEPTUS ASTARTES unit is selected to make an advance/fall-back move.","That ADEPTUS ASTARTES unit.","▪ That fall-back move does not prevent your unit from being eligible to shoot. ▪ Your unit’s ranged attacks have [ASSAULT].",""],
  ["Spear Thrust and Sabre Swing","Spearpoint Task Force","",1,"Fight phase, when a friendly ADEPTUS ASTARTES unit is selected to fight.","That ADEPTUS ASTARTES unit.","Your unit’s melee attacks: ▪ Have [LETHAL HITS]. ▪ Or: Have [LANCE]. ▪ Or: If your unit has Mounted, have [LETHAL HITS] and [LANCE].",""],
  ["Withdraw and Regroup","Spearpoint Task Force","",1,"End of your opponent’s Fight phase.","One friendly unengaged Adeptus Astartes Mounted/Speeder unit.","Place your unit in strategic reserves.",""],
  ["Hurtling Targets","Stormlance Task Force","",1,"Your opponent’s Shooting phase, when an enemy unit targets a friendly Adeptus Astartes Mounted/Speeder unit.","That ADEPTUS ASTARTES MOUNTED/SPEEDER unit.","Ranged attacks that target your unit have -1 to hit rolls.",""],
  ["Sudden Onslaught","Stormlance Task Force","",1,"Your Movement phase, when a friendly Adeptus Astartes Mounted/Speeder unit is selected to make an advance move.","That ADEPTUS ASTARTES MOUNTED/SPEEDER unit.","Your unit can change its advance rolls to a 6.",""],
  ["Wind-Swift Evasion","Stormlance Task Force","",1,"End of the Fight phase.","One friendly Adeptus Astartes Mounted unit that was eligible to fight this phase.","▪ If your unit is unengaged, your unit can make a normal move. ▪ Or: If your unit is engaged, your unit can make a fall-back move.",""],
  ["Armour of Contempt","Tactical Brethren","",1,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly ADEPTUS ASTARTES unit.","That ADEPTUS ASTARTES unit.","Attacks that target your unit have -1 AP until that enemy unit has attacked.",""],
  ["Domination Fire","Tactical Brethren","",1,"Your Shooting phase, when a friendly ADEPTUS ASTARTES unit has shot.","That ADEPTUS ASTARTES unit.","Select one enemy unit hit by those attacks. That enemy unit is suppressed until the start of your next turn: ▪ While a unit is suppressed, that unit’s attacks have -1 to hit rolls.",""],
  ["Masterful Tactics","Tactical Brethren","",1,"Your opponent’s Movement phase, when an enemy unit ends a move within 8\" of a friendly unengaged Adeptus Astartes Infantry/Mounted unit.","That ADEPTUS ASTARTES INFANTRY/MOUNTED unit.","Your unit can make a normal move of: ▪ Up to D6\". ▪ Or: If the tactical doctrine is active for your unit, up to 6\".",""],
  ["Relentless Assault","Tacticus Attack Force","",1,"Your Shooting phase or the Fight phase, when a friendly Tacticus unit is selected to attack.","That TACTICUS unit.","Your unit’s attacks have: ▪ [Sustained Hits 1: non-Monster/Vehicle]. ▪ Or: [Lethal Hits: Monster/Vehicle].",""],
  ["Tactical Focus","Tacticus Attack Force","",1,"Fight phase, when a friendly Tacticus unit is selected to make a consolidation move.","That TACTICUS unit.","When making that consolidation move, your unit can move up to D3+3\".",""],
  ["Transhuman Swiftness","Tacticus Attack Force","",1,"Fight phase, when an enemy unit has fought.","One friendly Tacticus unit that is within range of an objective and is eligible to fight.","Your unit has Fights First and must be the next unit you select to fight.",""],
  ["For the Emperor!","Tacticus Firestorm Force","",1,"Command phase.","One friendly Tacticus unit that is within range of an objective.","Your unit has +1 OC until the end of the turn.",""],
  ["Point-Blank Brutality","Tacticus Firestorm Force","",1,"Your Shooting phase, when a friendly engaged Tacticus unit is selected to shoot.","That TACTICUS unit.","Your unit’s ranged attacks (excluding [Blast] attacks) have: ▪ [Close-Quarters]. ▪ [Ignores Cover].",""],
  ["Relentless Assault","Tacticus Firestorm Force","",1,"Your Shooting phase or the Fight phase, when a friendly Tacticus unit is selected to attack.","That TACTICUS unit.","Your unit’s attacks have: ▪ [Sustained Hits 1: non-Monster/Vehicle]. ▪ Or: [Lethal Hits: Monster/Vehicle].",""],
  ["Gunship Extraction","Terminator Storm Force","",1,"End of your opponent’s Fight phase.","One friendly unengaged adeptus astartes terminator unit.","Place your unit in strategic reserves.",""],
  ["Merciless Veterans","Terminator Storm Force","",1,"Your Shooting phase, when a friendly adeptus astartes Terminator unit is selected to shoot.","That ADEPTUS ASTARTES TERMINATOR unit.","Your unit’s ranged attacks have: ▪ [Lethal Hits]. ▪ [Sustained Hits 1].",""],
  ["Tactical Dreadnought Fortitude","Terminator Storm Force","",2,"Your opponent’s Shooting phase or the Fight phase, when an enemy unit targets a friendly adeptus astartes Terminator unit.","That ADEPTUS ASTARTES TERMINATOR unit.","Attacks that target your unit have -1 D until that enemy unit has attacked.",""],
  ["Command Re-Roll","Core","Tactique de Bataille",1,"Any phase, just after you make an Advance roll, a Charge roll, a Desperate Escape test or a Hazardous test for a unit from your army, or a Hit roll, a Wound roll, a Damage roll or a saving throw for a model in that unit, or a roll to determine the number of attacks made with a weapon equipped by a model in that unit. If you are using fast dice rolling, this Stratagem can still be used after rolling multiple rolls or saving throws at once.","That unit or model from your army.","You re-roll that roll, test or saving throw. If you are using fast dice rolling, select one of those rolls or saving throws to re-roll.",""],
  ["Counter-Offensive","Core","Ruse Stratégique",2,"Fight phase, just after an enemy unit has fought.","One unit from your army that is within Engagement Range of one or more enemy units and that has not already been selected to fight this phase.","Your unit fights next.",""],
  ["Epic Challenge","Core","Fait Épique",1,"Fight phase, when a CHARACTER unit from your army that is within Engagement Range of one or more Attached units is selected to fight.","One CHARACTER model in your unit.","Until the end of the phase, all melee attacks made by that model have the [PRECISION] ability.",""],
  ["Fire Overwatch","Core","Ruse Stratégique",1,"Your opponent’s Movement or Charge phase, just after an enemy unit is set up or when an enemy unit starts or ends a Normal, Advance or Fall Back move, or declares a charge.","One unit from your army that is within 24\" of that enemy unit and that would be eligible to shoot if it were your Shooting phase.","If that enemy unit is visible to your unit, your unit can shoot that enemy unit as if it were your Shooting phase.","You cannot target a TITANIC unit with this Stratagem. Until the end of the phase, each time a model in your unit makes a ranged attack, an unmodified Hit roll of 6 is required to score a hit, irrespective of the attacking weapon’s Ballistic Skill or any modifiers. You can only use this Stratagem once per turn."],
  ["Go to Ground","Core","Tactique de Bataille",1,"Your opponent’s Shooting phase, just after an enemy unit has selected its targets.","One INFANTRY unit from your army that was selected as the target of one or more of the attacking unit’s attacks.","Until the end of the phase, all models in your unit have a 6+ invulnerable save and have the Benefit of Cover.",""],
  ["Grenade","Core","Équipement",1,"Your Shooting phase.","One GRENADES unit from your army (excluding units that Advanced, Fell Back or have shot this turn) that is not within Engagement Range of one or more enemy units.","Select one GRENADES model in your unit and one enemy unit that is not within Engagement Range of any units from your army and is within 8\" of and visible to your GRENADES model. Roll six D6: for each 4+, that enemy unit suffers 1 mortal wound.",""],
  ["Heroic Intervention","Core","Ruse Stratégique",1,"Your opponent’s Charge phase, just after an enemy unit ends a Charge move.","One unit from your army that is within 6\" of that enemy unit and would be eligible to declare a charge against that enemy unit if it were your Charge phase.","Your unit now declares a charge that targets only that enemy unit, and you resolve that charge as if it were your Charge phase.","You can only select a VEHICLE unit from your army if it is a WALKER. Note that even if this charge is successful, your unit does not receive any Charge bonus this turn."],
  ["Insane Bravery","Core","Fait Épique",1,"Battle-shock step of your Command phase, just before you take a Battle-shock test for a unit from your army.","That unit from your army.","Your unit automatically passes that Battle-shock test.","You cannot use this Stratagem more than once per battle."],
  ["Rapid Ingress","Core","Ruse Stratégique",1,"End of your opponent’s Movement phase.","One unit from your army that is in Reserves.","Your unit can arrive on the battlefield as if it were the Reinforcements step of your Movement phase, and if every model in that unit has the Deep Strike ability, you can set that unit up as described in the Deep Strike ability (even though it is not your Movement phase).","You cannot use this Stratagem to enable a unit to arrive on the battlefield during a battle round it would not normally be able to do so in."],
  ["Smokescreen","Core","Équipement",1,"Your opponent’s Shooting phase, just after an enemy unit has selected its targets.","One SMOKE unit from your army that was selected as the target of one or more of the attacking unit’s attacks.","Until the end of the phase, all models in your unit have the Benefit of Cover and the Stealth ability.",""],
  ["Tank Shock","Core","Ruse Stratégique",1,"Your Charge phase, just after a VEHICLE unit from your army ends a Charge move.","That VEHICLE unit.","Select one enemy unit within Engagement Range of your unit, and select one VEHICLE model in your unit that is within Engagement Range of that enemy unit. Roll a number of D6 equal to the Toughness characteristic of the selected VEHICLE model. For each 5+, that enemy unit suffers 1 mortal wound (to a maximum of 6 mortal wounds).",""]
];

/* KW : les mots-clés dont les règles de détachement se servent,
   déduits des catégories du catalogue */
const KW = {
 "vehicle": [
  "Astraeus",
  "Ballistus Dreadnought",
  "Brutalis Dreadnought",
  "Dreadnought",
  "Drop Pod",
  "Firestrike Servo-Turrets",
  "Gladiator Lancer",
  "Gladiator Reaper",
  "Gladiator Valiant",
  "Hammerfall Bunker",
  "Impulsor",
  "Invader ATVs",
  "Invictor Tactical Warsuit",
  "Land Raider",
  "Land Raider Crusader",
  "Land Raider Excelsior",
  "Land Raider Redeemer",
  "Land Speeder",
  "Predator Annihilator",
  "Predator Destructor",
  "Razorback",
  "Redemptor Dreadnought",
  "Relic Razorback",
  "Repulsor",
  "Repulsor Executioner",
  "Rhino",
  "Rhino Primaris",
  "Storm Speeder Hailstrike",
  "Storm Speeder Hammerstrike",
  "Storm Speeder Thunderstrike",
  "Stormhawk Interceptor",
  "Stormraven Gunship",
  "Stormtalon Gunship",
  "Thunderhawk Gunship",
  "Venerable Dreadnought",
  "Vindicator",
  "Whirlwind"
 ],
 "monster": [
  "Roboute Guilliman"
 ],
 "battleline": [
  "Assault Intercessor Squad",
  "Heavy Intercessor Squad",
  "Intercessor Squad"
 ],
 "epic": [],
 "infantry": [
  "Adrax Agatone",
  "Aethon Shaan",
  "Aggressor Squad",
  "Ancient",
  "Apothecary",
  "Apothecary Biologis",
  "Assault Intercessor Squad",
  "Assault Intercessors with Jump Packs",
  "Bladeguard Ancient",
  "Bladeguard Veteran Squad",
  "Caanok Var",
  "Captain",
  "Captain Titus",
  "Cato Sicarius",
  "Centurion Assault Squad",
  "Centurion Devastator Squad",
  "Chaplain",
  "Chief Librarian Tigurius",
  "Company Heroes",
  "Damned Legionnaires",
  "Darnath Lysander",
  "Desolation Squad",
  "Eliminator Squad",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad",
  "Hellblaster Squad",
  "Inceptor Squad",
  "Incursor Squad",
  "Infernus Squad",
  "Infiltrator Squad",
  "Intercessor Squad",
  "Iron Father Feirros",
  "Judiciar",
  "Kaius Konorius",
  "Kayvaan Shrike",
  "Kor’sarro Khan",
  "Librarian",
  "Lieutenant",
  "Lieutenant with Combi-weapon",
  "Marneus Calgar",
  "Reiver Squad",
  "Scout Squad",
  "Sternguard Veteran Squad",
  "Techmarine",
  "Terminator Assault Squad",
  "Terminator Squad",
  "Tor Garadon",
  "Vanguard Veteran Squad",
  "Vanguard Veteran Squad with Jump Packs",
  "Victrix Honour Guard",
  "Vulkan He’Stan",
  "Wardens of Ultramar"
 ],
 "character": [
  "Adrax Agatone",
  "Aethon Shaan",
  "Ancient",
  "Ancient in Terminator Armour",
  "Apothecary",
  "Apothecary Biologis",
  "Bladeguard Ancient",
  "Caanok Var",
  "Captain",
  "Captain Titus",
  "Captain in Gravis Armour",
  "Captain in Phobos Armour",
  "Captain in Terminator Armour",
  "Captain on Bike",
  "Captain with Jump Pack",
  "Cato Sicarius",
  "Chaplain",
  "Chaplain in Terminator Armour",
  "Chaplain on Bike",
  "Chaplain with Jump Pack",
  "Chief Librarian Tigurius",
  "Company Heroes",
  "Darnath Lysander",
  "Iron Father Feirros",
  "Judiciar",
  "Kaius Konorius",
  "Kayvaan Shrike",
  "Kor’sarro Khan",
  "Librarian",
  "Librarian in Phobos Armour",
  "Librarian in Terminator Armour",
  "Lieutenant",
  "Lieutenant in Phobos Armour",
  "Lieutenant with Combi-weapon",
  "Marneus Calgar",
  "Roboute Guilliman",
  "Suboden Khan",
  "Techmarine",
  "Tor Garadon",
  "Venerable Dreadnought",
  "Vulkan He’Stan"
 ],
 "gravis": [
  "Aggressor Squad",
  "Apothecary Biologis",
  "Captain in Gravis Armour",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad",
  "Inceptor Squad",
  "Iron Father Feirros",
  "Tor Garadon"
 ],
 "tacticus": [
  "Adrax Agatone",
  "Aethon Shaan",
  "Ancient",
  "Apothecary",
  "Assault Intercessor Squad",
  "Assault Intercessors with Jump Packs",
  "Bladeguard Ancient",
  "Bladeguard Veteran Squad",
  "Captain",
  "Captain Titus",
  "Captain with Jump Pack",
  "Cato Sicarius",
  "Chaplain",
  "Chaplain with Jump Pack",
  "Chief Librarian Tigurius",
  "Company Heroes",
  "Desolation Squad",
  "Hellblaster Squad",
  "Infernus Squad",
  "Intercessor Squad",
  "Judiciar",
  "Kaius Konorius",
  "Kor’sarro Khan",
  "Librarian",
  "Lieutenant",
  "Sternguard Veteran Squad",
  "Techmarine",
  "Vanguard Veteran Squad with Jump Packs",
  "Victrix Honour Guard",
  "Vulkan He’Stan",
  "Wardens of Ultramar"
 ],
 "terminator": [
  "Ancient in Terminator Armour",
  "Caanok Var",
  "Captain in Terminator Armour",
  "Chaplain in Terminator Armour",
  "Darnath Lysander",
  "Librarian in Terminator Armour",
  "Marneus Calgar",
  "Terminator Assault Squad",
  "Terminator Squad"
 ],
 "phobos": [
  "Captain in Phobos Armour",
  "Eliminator Squad",
  "Incursor Squad",
  "Infiltrator Squad",
  "Invictor Tactical Warsuit",
  "Kayvaan Shrike",
  "Librarian in Phobos Armour",
  "Lieutenant in Phobos Armour",
  "Lieutenant with Combi-weapon",
  "Reiver Squad"
 ],
 "dreadnought": [
  "Ballistus Dreadnought",
  "Brutalis Dreadnought",
  "Dreadnought",
  "Redemptor Dreadnought",
  "Venerable Dreadnought"
 ],
 "mounted": [
  "Captain on Bike",
  "Chaplain on Bike",
  "Invader ATVs",
  "Outrider Squad",
  "Scout Bike Squad",
  "Suboden Khan"
 ],
 "walker": [
  "Ballistus Dreadnought",
  "Brutalis Dreadnought",
  "Dreadnought",
  "Invictor Tactical Warsuit",
  "Redemptor Dreadnought",
  "Venerable Dreadnought"
 ],
 "fly": [
  "Aethon Shaan",
  "Assault Intercessors with Jump Packs",
  "Captain with Jump Pack",
  "Chaplain with Jump Pack",
  "Inceptor Squad",
  "Kayvaan Shrike",
  "Land Speeder",
  "Storm Speeder Hailstrike",
  "Storm Speeder Hammerstrike",
  "Storm Speeder Thunderstrike",
  "Stormhawk Interceptor",
  "Stormraven Gunship",
  "Stormtalon Gunship",
  "Thunderhawk Gunship",
  "Vanguard Veteran Squad with Jump Packs"
 ],
 "dedicated transport": [
  "Drop Pod",
  "Impulsor",
  "Razorback",
  "Relic Razorback",
  "Rhino"
 ],
 "fortification": [
  "Hammerfall Bunker"
 ],
 "kill team": [],
 "death company": [],
 "deathwing": [],
 "ravenwing": [],
 "grenades": [
  "Damned Legionnaires",
  "Land Raider Crusader",
  "Land Raider Redeemer"
 ],
 "explosives": [
  "Adrax Agatone",
  "Aethon Shaan",
  "Ancient",
  "Assault Intercessor Squad",
  "Bladeguard Ancient",
  "Bladeguard Veteran Squad",
  "Captain",
  "Captain Titus",
  "Captain on Bike",
  "Cato Sicarius",
  "Chaplain",
  "Chief Librarian Tigurius",
  "Company Heroes",
  "Desolation Squad",
  "Eliminator Squad",
  "Eradicator Squad with Heavy Bolters",
  "Eradicator Squad with Melta Rifles",
  "Heavy Intercessor Squad",
  "Hellblaster Squad",
  "Incursor Squad",
  "Infernus Squad",
  "Infiltrator Squad",
  "Intercessor Squad",
  "Kaius Konorius",
  "Kayvaan Shrike",
  "Kor’sarro Khan",
  "Land Raider Crusader",
  "Land Raider Redeemer",
  "Librarian",
  "Lieutenant",
  "Lieutenant with Combi-weapon",
  "Outrider Squad",
  "Reiver Squad",
  "Scout Bike Squad",
  "Scout Squad",
  "Sternguard Veteran Squad",
  "Suboden Khan",
  "Techmarine",
  "Vanguard Veteran Squad",
  "Vulkan He’Stan",
  "Wardens of Ultramar"
 ]
};

/* SOCLES : le relevé du Base Size Guide, rapproché des noms de fiche.
   « 32 » pour un rond, « 120x92 » pour un ovale, « coque » pour un
   modèle qui n'a pas de socle à annoncer. */
const SOCLES = {
 "Captain in Gravis Armour": "40",
 "Captain in Phobos Armour": "40",
 "Captain in Terminator Armour": "50",
 "Captain with Jump Pack": "40",
 "Intercessor Squad": "32",
 "Infernus Squad": "32",
 "Assault Intercessor Squad": "32",
 "Heavy Intercessor Squad": "40",
 "Infiltrator Squad": "32",
 "Incursor Squad": "32",
 "Scout Squad": "28.5",
 "Bladeguard Veteran Squad": "40",
 "Vanguard Veteran Squad with Jump Packs": "32",
 "Sternguard Veteran Squad": "32",
 "Reiver Squad": "32",
 "Aggressor Squad": "40",
 "Terminator Assault Squad": "40",
 "Terminator Squad": "40",
 "Centurion Assault Squad": "50",
 "Centurion Devastator Squad": "50",
 "Invictor Tactical Warsuit": "90",
 "Dreadnought": "60",
 "Redemptor Dreadnought": "90",
 "Ballistus Dreadnought": "90",
 "Brutalis Dreadnought": "90",
 "Outrider Squad": "90x52.5",
 "Inceptor Squad": "40",
 "Storm Speeder Hailstrike": "90",
 "Storm Speeder Thunderstrike": "90",
 "Storm Speeder Hammerstrike": "90",
 "Hellblaster Squad": "32",
 "Eliminator Squad": "40",
 "Eradicator Squad with Melta Rifles": "40",
 "Desolation Squad": "32",
 "Firestrike Servo-Turrets": "80",
 "Whirlwind": "coque",
 "Predator Destructor": "coque",
 "Predator Annihilator": "coque",
 "Gladiator Lancer": "100",
 "Gladiator Reaper": "100",
 "Gladiator Valiant": "100",
 "Vindicator": "coque",
 "Land Raider": "coque",
 "Land Raider Crusader": "coque",
 "Land Raider Redeemer": "coque",
 "Repulsor": "100",
 "Repulsor Executioner": "100",
 "Rhino": "coque",
 "Razorback": "coque",
 "Impulsor": "100",
 "Drop Pod": "coque",
 "Stormhawk Interceptor": "120x92",
 "Stormtalon Gunship": "120x92",
 "Stormraven Gunship": "120x92",
 "Hammerfall Bunker": "coque",
 "Lieutenant": "40",
 "Lieutenant in Phobos Armour": "40",
 "Librarian": "40",
 "Librarian in Phobos Armour": "40",
 "Librarian in Terminator Armour": "40",
 "Chaplain": "40",
 "Chaplain in Terminator Armour": "40",
 "Chaplain on Bike": "90x52.5",
 "Chaplain with Jump Pack": "32",
 "Techmarine": "40",
 "Lieutenant with Combi-weapon": "40",
 "Apothecary": "40",
 "Apothecary Biologis": "40",
 "Ancient": "40",
 "Bladeguard Ancient": "40",
 "Ancient in Terminator Armour": "40",
 "Judiciar": "40",
 "Captain": "40",
 "Astraeus": "coque",
 "Thunderhawk Gunship": "coque",
 "Assault Intercessors with Jump Packs": "32",
 "Company Heroes": "40",
 "Eradicator Squad with Heavy Bolters": "40",
 "Land Speeder": "105x70",
 "Invader ATVs": "coque",
 "Damned Legionnaires": "25",
 "Darnath Lysander": "50",
 "Tor Garadon": "40",
 "Caanok Var": "50",
 "Iron Father Feirros": "40",
 "Adrax Agatone": "40",
 "Vulkan He’Stan": "40",
 "Aethon Shaan": "50",
 "Kayvaan Shrike": "40",
 "Captain Titus": "40",
 "Cato Sicarius": "40",
 "Chief Librarian Tigurius": "40",
 "Kaius Konorius": "40",
 "Marneus Calgar": "50",
 "Roboute Guilliman": "60",
 "Victrix Honour Guard": "40",
 "Wardens of Ultramar": "28.5",
 "Kor’sarro Khan": "40",
 "Suboden Khan": "90 x 52"
};

/* ABIMEES : au-dessous de ce nombre de PV, le profil est dégradé.
   Déduit des aptitudes « Damaged: 1-N Wounds Remaining ». */
const ABIMEES = {};

const TRANSPORTS = {
 "Razorback": "This model has a transport capacity of 6 Adeptus Astartes Infantry models. It cannot transport Jump Pack, Terminator, Centurion or Gravis models.",
 "Stormraven Gunship": "This model has a transport capacity of 12 Adeptus Astartes Infantry models. And 1 Dreadnought models. Each Jump Pack, Wulfen, Gravis, Terminator model takes up the space of 2 models. Each Centurion model takes up the space of 3 models.",
 "Thunderhawk Gunship": "This model has a transport capacity of 30 Adeptus Astartes Infantry models. Or Adeptus Astartes Mounted models. Each Jump Pack, Gravis, Terminator model takes up the space of 2 models. Each Adeptus Astartes Mounted model takes up the space of 4 models.",
 "Rhino Primaris": "This model has a transport capacity of 6 Adeptus Astartes Infantry models. It cannot transport Jump Pack, Gravis, Centurion or Terminator models.",
 "Land Raider Excelsior": "This model has a transport capacity of 12 Adeptus Astartes Infantry models. Each Jump Pack, Gravis, Terminator model takes up the space of 2 models. Each Centurion model takes up the space of 3 models.",
 "Relic Razorback": "This model has a transport capacity of 6 Adeptus Astartes Infantry models. It cannot transport Jump Pack, Gravis, Centurion or Terminator models."
};
const FACTION = [
 [
  "Combat Doctrines",
  "At the start of your Command phase, you can select one combat doctrine listed below. If you do, that combat doctrine is active for friendly ADEPTUS ASTARTES units with this ability until the start of your next Command phase. ASSAULT DOCTRINEWhen this unit is selected to make an advance move, that advance move does not prevent this unit from being eligible to declare a charge. DEVASTATOR DOCTRINEThis unit’s ranged attacks have [ASSAULT]. TACTICAL DOCTRINEWhen this unit is selected to make a fall-back move, that fall-back move does not prevent this unit from being eligible to shoot and eligible to declare a charge. Unless otherwise stated: ▪ You can only select each combat doctrine once per battle. ▪ Only one combat doctrine can be active for each unit. If a rule makes a combat doctrine active for a unit, any combat doctrine previously active for that unit is no longer active for that unit."
 ]
];

/* Le câblage tenu à la main, repris de outils/cablage/spacemarines.json —
   ce que chaque règle fait au calcul. Ce qui n'y figure pas sort
   vide : le simulateur tourne alors sur les caractéristiques nues,
   ce qui est faux par défaut plutôt que faux par invention. */
const APTIS_UNITE = {
 "Sternguard Veteran Squad": [
  {
   "champ": "rrH",
   "val": "ones",
   "port": "T",
   "nom": "Focalisation Sternguard",
   "texte": "This unit's ranged attacks can re-roll hit rolls of 1"
  }
 ],
 "Desolation Squad": [
  {
   "mot": "ignorescover",
   "port": "T",
   "nom": "Optiques de Visée",
   "texte": "This unit's ranged attacks that target a visible enemy unit have [IGNORES COVER]"
  }
 ],
 "Centurion Devastator Squad": [
  {
   "champ": "rrH",
   "val": "ones",
   "port": "T",
   "nom": "Protocoles Décimateurs",
   "texte": "Each time a model in this unit makes a ranged attack, re-roll a Hit roll of 1."
  }
 ]
};
const APTIS_COND = {
 "Intercessor Squad": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "T",
   "nom": "Discipline du Bolter",
   "quand": "L'unité, ou sa cible, est à portée d'un objectif",
   "texte": "In your Shooting phase, if any of the following apply, this unit's ranged attacks have +1 to hit rolls: ▪ This unit is within range of an objective. ▪ The target of that attack is within range of an objective."
  }
 ],
 "Assault Intercessor Squad": [
  {
   "champ": "strMod",
   "val": 1,
   "port": "C",
   "nom": "Intercession Ciblée",
   "quand": "L'unité a chargé ce tour",
   "texte": "If this unit made a charge move this turn, this unit's melee attacks have +1 S and AP."
  },
  {
   "champ": "apMod",
   "val": 1,
   "port": "C",
   "nom": "Intercession Ciblée — PA",
   "quand": "L'unité a chargé ce tour",
   "texte": "If this unit made a charge move this turn, this unit's melee attacks have +1 S and AP."
  }
 ],
 "Bladeguard Veteran Squad": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "C",
   "nom": "Bladeguard — en attaque",
   "quand": "L'option offensive est choisie ce tour (une fois par tour)",
   "texte": "(Once per turn, per unit): In the Fight phase, when this unit is selected to fight or when an enemy unit targets this unit, you can select one of the following: ▪ This unit’s melee attacks have +1 to hit rolls. ▪ Or: Attacks that target this unit have -1 to hit rolls."
  }
 ],
 "Vanguard Veteran Squad with Jump Packs": [
  {
   "champ": "atkMod",
   "val": 1,
   "port": "C",
   "nom": "Assaut des Vétérans",
   "quand": "L'unité a chargé ce tour",
   "texte": "If this unit made a charge move this turn, this unit's melee attacks have +1A"
  }
 ],
 "Vanguard Veteran Squad": [
  {
   "mot": "lethal",
   "port": "C",
   "nom": "Assaut des Vétérans",
   "quand": "L'unité a chargé ce tour",
   "texte": "Each time this unit ends a Charge move, until the end of the turn, melee weapons equipped by models in this unit have the [LETHAL HITS] ability."
  }
 ],
 "Aggressor Squad": [
  {
   "champ": "strMod",
   "val": 1,
   "nom": "Puissance de Feu Rapprochée",
   "quand": "La cible est à 9\" ou moins",
   "texte": "This unit's attacks that target an enemy unit within 9\" of this unit have +1S"
  }
 ],
 "Terminator Assault Squad": [
  {
   "mot": "sust",
   "port": "C",
   "nom": "Assaut Terminatus",
   "quand": "L'unité a chargé ce tour, et la cible va avec l'arme : griffes éclair contre ni MONSTRE ni VÉHICULE, marteaux tonnerre contre MONSTRE ou VÉHICULE",
   "texte": "If this unit made a charge move this turn, this unit's: ▪ Lightning Claws weapons have [SUSTAINED HITS 1: NON-MONSTER/VEHICLE] ▪ Thunder Hammer weapons have [SUSTAINED HITS 1: MONSTER/VEHICLE]."
  }
 ],
 "Terminator Squad": [
  {
   "champ": "apMod",
   "val": 1,
   "nom": "Fureur du Premier",
   "quand": "La cible est à 9\" ou moins",
   "texte": "This unit's attacks that target a unit within 9\" of this unit have +1 AP."
  }
 ],
 "Invictor Tactical Warsuit": [
  {
   "champ": "rrW",
   "val": "ones",
   "nom": "Exo-armure d'Assaut",
   "quand": "La cible est sa marque",
   "texte": "This unit's attacks that target this unit's mark can re-roll wound rolls of 1."
  }
 ],
 "Ballistus Dreadnought": [
  {
   "mot": "sust",
   "port": "T",
   "nom": "Frappe Ballistus",
   "quand": "La cible est à 24\" ou moins",
   "texte": "This unit's ranged attacks that target an enemy unit within 24\" of this unit have [SUSTAINED HITS 1]"
  }
 ],
 "Outrider Squad": [
  {
   "mot": "sust",
   "port": "C",
   "nom": "Assaut à Pleins Gaz",
   "quand": "L'unité a chargé ce tour",
   "texte": "If this unit made a charge move this turn, this unit's: ▪ Thunder Hammer weapons have +1 to hit rolls and [SUSTAINED HITS 1]. ▪ Other melee weapons have +1 D and [SUSTAINED HITS 1]."
  },
  {
   "champ": "dmgMod",
   "val": 1,
   "port": "C",
   "nom": "Assaut à Pleins Gaz — +1 D",
   "quand": "L'unité a chargé ce tour, armes autres que les marteaux tonnerre",
   "texte": "Other melee weapons have +1 D and [SUSTAINED HITS 1]."
  },
  {
   "champ": "hitMod",
   "val": 1,
   "port": "C",
   "nom": "Assaut à Pleins Gaz — marteaux",
   "quand": "L'unité a chargé ce tour, avec les marteaux tonnerre",
   "texte": "Thunder Hammer weapons have +1 to hit rolls and [SUSTAINED HITS 1]."
  }
 ],
 "Inceptor Squad": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "T",
   "nom": "Descente Météorique",
   "quand": "L'unité est arrivée sur la table ce tour",
   "texte": "If this unit made an ingress move this turn, this unit's ranged attacks have +1 to hit rolls."
  }
 ],
 "Storm Speeder Hammerstrike": [
  {
   "mot": "sust",
   "port": "T",
   "nom": "Hammerstrike",
   "quand": "La cible est dans une zone de terrain",
   "texte": "This unit's ranged attacks that target an enemy unit within a terrain area have [SUSTAINED HITS 1]"
  }
 ],
 "Eliminator Squad": [
  {
   "mot": "ignoresCover",
   "port": "T",
   "nom": "Optiques et Munitions Spéciales",
   "quand": "L'option Ignore le Couvert est choisie",
   "texte": "In your Shooting phase, when this unit is selected to shoot, you can select one of the following: ▪ This unit's ranged attacks have [IGNORES COVER]. ▪ Or: Select one enemy unit within 24\" of this unit. That enemy unit has +6\" detection range until this unit has shot."
  }
 ],
 "Gladiator Valiant": [
  {
   "champ": "strMod",
   "val": 1,
   "port": "T",
   "nom": "Acquisition de Cible Prioritaire",
   "quand": "La cible est à 12\" ou moins",
   "texte": "This unit's ranged attacks that target a unit within 12\" of this unit have +1S"
  }
 ],
 "Land Raider Crusader": [
  {
   "mot": "lethal",
   "port": "T",
   "nom": "Fureur de l'Esprit de la Machine",
   "quand": "La cible est à 12\" ou moins",
   "texte": "This unit's ranged attacks that target a unit within 12\" of this unit have Lethal Hits"
  }
 ],
 "Land Raider Redeemer": [
  {
   "mot": "dev",
   "port": "T",
   "nom": "Courroux de l'Esprit de la Machine",
   "quand": "La cible est à 12\" ou moins, et n'est ni MONSTRE ni VÉHICULE",
   "texte": "This unit’s ranged attacks that target a unit within 12\" of this unit have [Devastating Wounds: non-Monster/vehicle]"
  }
 ],
 "Repulsor Executioner": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "T",
   "nom": "Exécuteur",
   "quand": "La cible n'est pas sous la moitié de son effectif",
   "texte": "This unit's ranged attacks that target a unit not below half-strength have +1 to hit rolls."
  }
 ],
 "Invader ATVs": [
  {
   "champ": "wndMod",
   "val": 1,
   "port": "T",
   "nom": "Reconnaissance Agressive",
   "quand": "Aucune autre unité ennemie n'est à 6\" de la cible",
   "texte": "In your Shooting phase, this unit's ranged attacks that target an enemy unit that is not within 6\" of any other enemy units have +1 to wound rolls."
  }
 ],
 "Captain": [
  {
   "champ": "atkMod",
   "val": 3,
   "port": "C",
   "nom": "Heure de Gloire",
   "quand": "L'aptitude est déclenchée — une fois par bataille",
   "texte": "(Once per battle, per unit): In the Fight phase, when this unit is selected to fight, you can use this ability. If you do, this model's melee attacks have: ▪ +3 A ▪ [DEVASTATING WOUNDS]."
  },
  {
   "mot": "dev",
   "port": "C",
   "nom": "Heure de Gloire — Blessures Dévastatrices",
   "quand": "L'aptitude est déclenchée — une fois par bataille",
   "texte": "If you do, this model's melee attacks have: ▪ +3 A ▪ [DEVASTATING WOUNDS]."
  }
 ],
 "Centurion Devastator Squad": [
  {
   "champ": "rrH",
   "val": "failed",
   "port": "T",
   "nom": "Protocoles Décimateurs — objectif",
   "quand": "La cible est à portée d'un objectif",
   "texte": "If the target of that attack is an enemy unit within range of an objective marker, you can re-roll the Hit roll instead."
  }
 ]
};
const APTIS_CIBLE = {
 "Predator Destructor": [
  {
   "champ": "apMod",
   "val": 1,
   "port": "T",
   "nom": "Destructeur",
   "texte": "Each time this model makes a ranged attack that targets an Infantry unit, improve the Armour Penetration characteristic of that attack by 1.",
   "vs": [
    "inf"
   ]
  }
 ],
 "Stormhawk Interceptor": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "T",
   "nom": "Intercepteur",
   "texte": "Each time this model makes a ranged attack that targets a unit that can Fly, add 1 to the Hit roll",
   "vs": [
    "vol"
   ]
  }
 ],
 "Stormtalon Gunship": [
  {
   "champ": "hitMod",
   "val": 1,
   "port": "T",
   "nom": "Mitraillage",
   "texte": "Each time this model makes a ranged attack that targets a unit that cannot Fly, add 1 to the Hit roll.",
   "sauf": [
    "vol"
   ]
  }
 ],
 "Storm Speeder Thunderstrike": [
  {
   "champ": "wndMod",
   "val": 1,
   "port": "T",
   "nom": "Thunderstrike",
   "texte": "This unit's ranged attacks that target a Monster/Vehicle unit have +1 to wound rolls.",
   "vs": [
    "mon",
    "veh"
   ]
  }
 ],
 "Gladiator Reaper": [
  {
   "champ": "apMod",
   "val": 1,
   "port": "T",
   "nom": "Moisson Comptée",
   "texte": "This unit's ranged attacks that target a unit (excluding Monster/Vehicle units) have +1 AP.",
   "sauf": [
    "mon",
    "veh"
   ]
  }
 ],
 "Centurion Assault Squad": [
  {
   "mot": "sust:2",
   "port": "C",
   "nom": "Protocoles Annihilateurs",
   "texte": "Melee weapons equipped by models in this unit have the [SUSTAINED HITS 2] ability when targeting Monster, Vehicle or Fortification units",
   "vs": [
    "mon",
    "veh"
   ]
  }
 ],
 "Predator Annihilator": [
  {
   "port": "T",
   "champ": "rrD",
   "val": "tous",
   "vs": [
    "mon",
    "veh"
   ],
   "nom": "Annihilateur",
   "texte": "Each time a ranged attack made by this model is allocated to a Monster or Vehicle model, you can re-roll the Damage roll."
  }
 ]
};
const AURAS_ARMEE = [
 {
  "source": "Chaplain",
  "kw": [
   "Chaplain"
  ],
  "nom": "Litanie de Haine (Meneur)",
  "quand": "L'unité est menée par Chaplain, et elle a chargé ce tour ([LANCE] : +1 pour blesser)",
  "texte": "This unit's melee attacks have [LANCE]",
  "champ": "wndMod",
  "val": 1,
  "port": "C"
 },
 {
  "source": "Chaplain in Terminator Armour",
  "kw": [
   "Chaplain in Terminator Armour"
  ],
  "nom": "Litanie de Haine (Meneur)",
  "quand": "L'unité est menée par Chaplain in Terminator Armour, et elle a chargé ce tour ([LANCE] : +1 pour blesser)",
  "texte": "This unit's melee attacks have [LANCE]",
  "champ": "wndMod",
  "val": 1,
  "port": "C"
 },
 {
  "source": "Chaplain on Bike",
  "kw": [
   "Chaplain on Bike"
  ],
  "nom": "Litanie de Haine (Meneur)",
  "quand": "L'unité est menée par Chaplain on Bike, et elle a chargé ce tour ([LANCE] : +1 pour blesser)",
  "texte": "This unit's melee attacks have [LANCE]",
  "champ": "wndMod",
  "val": 1,
  "port": "C"
 },
 {
  "source": "Chaplain with Jump Pack",
  "kw": [
   "Chaplain with Jump Pack"
  ],
  "nom": "Litanie de Haine (Meneur)",
  "quand": "L'unité est menée par Chaplain with Jump Pack, et elle a chargé ce tour ([LANCE] : +1 pour blesser)",
  "texte": "This unit's melee attacks have [LANCE]",
  "champ": "wndMod",
  "val": 1,
  "port": "C"
 },
 {
  "source": "Chaplain on Bike",
  "kw": [
   "Chaplain on Bike"
  ],
  "nom": "Catéchisme du Feu (Meneur)",
  "quand": "L'unité est menée par Chaplain on Bike, et la cible est celle qu'il a désignée",
  "texte": "In your Shooting phase, when this unit is selected to shoot, you can select one visible enemy unit. This unit's ranged attacks that target that unit have [DEVASTATING WOUNDS].",
  "mot": "dev",
  "port": "T"
 },
 {
  "source": "Chaplain with Jump Pack",
  "kw": [
   "Chaplain with Jump Pack"
  ],
  "nom": "Exhortation de Rage (Meneur)",
  "quand": "L'unité est menée par Chaplain with Jump Pack, et elle est à la moitié de son effectif ou moins",
  "texte": "While this unit is at or below half-strength, this unit's melee attacks can re-roll wound rolls.",
  "champ": "rrW",
  "val": "failed",
  "port": "C"
 },
 {
  "source": "Lieutenant",
  "kw": [
   "Lieutenant"
  ],
  "nom": "Précision Tactique (Meneur)",
  "quand": "L'unité est menée par Lieutenant, et la cible n'est ni MONSTRE ni VÉHICULE",
  "texte": "This unit's attacks have [LETHAL HITS: non-MONSTER/VEHICLE].",
  "mot": "lethal"
 },
 {
  "source": "Lieutenant in Phobos Armour",
  "kw": [
   "Lieutenant in Phobos Armour"
  ],
  "nom": "Précision Tactique (Meneur)",
  "quand": "L'unité est menée par Lieutenant in Phobos Armour, et la cible n'est ni MONSTRE ni VÉHICULE",
  "texte": "This unit's attacks have [LETHAL HITS: non-MONSTER/VEHICLE].",
  "mot": "lethal"
 },
 {
  "source": "Apothecary Biologis",
  "kw": [
   "Apothecary Biologis"
  ],
  "nom": "Ciblage Vivispectral (Meneur)",
  "quand": "L'unité est menée par Apothecary Biologis, et la cible n'est pas un VÉHICULE",
  "texte": "This unit's attacks have [LETHAL HITS: non-VEHICLE].",
  "mot": "lethal"
 },
 {
  "source": "Librarian in Terminator Armour",
  "kw": [
   "Librarian in Terminator Armour"
  ],
  "nom": "Puissance des Héros (Meneur)",
  "quand": "L'unité est menée par Librarian in Terminator Armour, et le test psychique est fait",
  "texte": "In the Fight phase, if this unit is not battle-shocked, you can make a psychic roll for this unit by rolling one D6. If you do: ▪ On a 1, this unit is battle-shocked. ▪ This unit's melee attacks have +2 S.",
  "champ": "strMod",
  "val": 2,
  "port": "C"
 },
 {
  "source": "Bladeguard Ancient",
  "kw": [
   "Bladeguard Ancient"
  ],
  "nom": "Hauts Faits de Légende (Meneur)",
  "quand": "L'unité est menée par Bladeguard Ancient, et elle est à portée d'un objectif",
  "texte": "While this unit is within range of an objective, this unit's melee attacks have +1 A.",
  "champ": "atkMod",
  "val": 1,
  "port": "C"
 },
 {
  "source": "Incursor Squad",
  "kw": [],
  "champ": "rrH",
  "val": "ones",
  "port": "T",
  "nom": "Auspex Divinator (Aura)",
  "quand": "La cible a été scannée par les Incursors ce tour (à 18\" d'eux)",
  "texte": "While a unit is scanned, ranged attacks that target that unit can re-roll hit rolls of 1."
 },
 {
  "source": "Infernus Squad",
  "kw": [],
  "mot": "ignoresCover",
  "port": "T",
  "nom": "Débusqués",
  "quand": "La cible a été touchée par l'Escouade Infernus ce tour",
  "texte": "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Friendly ADEPTUS ASTARTES units' ranged attacks that target that enemy unit have [IGNORES COVER]."
 },
 {
  "source": "Storm Speeder Hailstrike",
  "kw": [],
  "mot": "ignoresCover",
  "port": "T",
  "nom": "Hailstrike",
  "quand": "La cible a été touchée par le Storm Speeder Hailstrike ce tour",
  "texte": "In your Shooting phase, when this unit has shot, select one enemy unit hit by those attacks. Friendly Adeptus Astartes units' ranged attacks that target that enemy unit have [Ignores Cover]."
 },
 {
  "source": "Storm Speeder Thunderstrike",
  "kw": [],
  "champ": "apMod",
  "val": 1,
  "port": "T",
  "nom": "Défenses Brisées",
  "quand": "La cible, MONSTRE ou VÉHICULE, a été touchée par le Storm Speeder Thunderstrike ce tour",
  "texte": "In your Shooting phase, when this unit has shot, select one enemy Monster/Vehicle unit hit by those attacks. Friendly Adeptus Astartes units' ranged attacks that target that enemy unit have +1 AP."
 },
 {
  "source": "Librarian in Phobos Armour",
  "kw": [],
  "mot": "ignoresCover",
  "port": "T",
  "nom": "Vue de l'Âme",
  "quand": "Le Lexicanum a réussi son test psychique sur la cible",
  "texte": "Select one visible enemy unit. Ranged attacks that target that enemy unit have [IGNORES COVER]."
 },
 {
  "source": "Razorback",
  "kw": [],
  "champ": "rrW",
  "val": "failed",
  "nom": "Appui-feu",
  "quand": "L'unité a débarqué de ce Razorback ce tour, et la cible a été touchée par lui",
  "texte": "In your Shooting phase, after this model has shot, select one enemy unit it scored one or more hits against this phase. Until the end of the phase, each time a friendly model that disembarked from this Transport this turn makes an attack that targets that enemy unit, you can re-roll the Wound roll."
 },
 {
  "source": "Relic Razorback",
  "kw": [],
  "champ": "rrW",
  "val": "failed",
  "nom": "Appui-feu",
  "quand": "L'unité a débarqué de ce Razorback ce tour, et la cible a été touchée par lui",
  "texte": "In your Shooting phase, after this model has shot, select one enemy unit it scored one or more hits against this phase. Until the end of the phase, each time a friendly model that disembarked from this Transport this turn makes an attack that targets that enemy unit, you can re-roll the Wound roll."
 },
 {
  "source": "Dreadnought",
  "kw": [
   "infantry"
  ],
  "champ": "rrH",
  "val": "ones",
  "nom": "Sagesse des Anciens (Aura)",
  "quand": "L'unité, INFANTERIE, est à 6\" du Dreadnought",
  "texte": "While a friendly Adeptus Astartes Infantry unit is within 6\" of this model, each time a model in that unit makes an attack, re-roll a Hit roll of 1."
 },
 {
  "source": "Venerable Dreadnought",
  "kw": [
   "infantry"
  ],
  "champ": "rrH",
  "val": "ones",
  "nom": "Sagesse des Anciens (Aura)",
  "quand": "L'unité, INFANTERIE, est à 6\" du Dreadnought",
  "texte": "While a friendly Adeptus Astartes Infantry unit is within 6\" of this model, each time a model in that unit makes an attack, re-roll a Hit roll of 1."
 },
 {
  "detach": "Ceramite Sentinels",
  "kw": [],
  "champ": "rrW",
  "val": "ones",
  "nom": "Défense Adaptative",
  "quand": "L'unité est dans une zone de terrain",
  "texte": "While a friendly ADEPTUS ASTARTES unit is within a terrain area, that unit’s attacks can re-roll wound rolls of 1."
 },
 {
  "detach": "Forgefather’s Seekers",
  "kw": [],
  "champ": "strMod",
  "val": 1,
  "port": "T",
  "nom": "La Quête de Vulkan",
  "quand": "La cible est à 12\" ou moins",
  "texte": "Friendly ADEPTUS ASTARTES units’ ranged attacks that target a unit within 12\", have +1 S."
 },
 {
  "detach": "Gauntlet Task Force",
  "kw": [],
  "mot": "sust",
  "port": "T",
  "nom": "Déploiement Combiné",
  "quand": "L'unité a débarqué ce tour, et la cible est assaillie (touchée par un TRANSPORT ami ce tour)",
  "texte": "While a unit is assailed, when an ADEPTUS ASTARTES unit that disembarked this turn targets that unit, those attacks have [Sustained Hits 1]."
 },
 {
  "detach": "Gravis Linebreaker Force",
  "kw": [
   "gravis"
  ],
  "champ": "hitMod",
  "val": 1,
  "port": "T",
  "nom": "Forteresse Ambulante",
  "quand": "L'unité, GRAVIS, a fait un mouvement normal ce tour",
  "texte": "In a turn a friendly Gravis unit made a normal move, that unit’s ranged attacks: ▪ Do not have [Heavy]. ▪ Have +1 to hit rolls."
 },
 {
  "detach": "Phobos Shock Force",
  "kw": [
   "phobos"
  ],
  "champ": "rrW",
  "val": "ones",
  "nom": "Embusqués de l'Avant-garde",
  "quand": "L'unité, PHOBOS, était cachée à la fin de ton mouvement",
  "texte": "At the end of your Movement phase, if a friendly Phobos unit is hidden, that unit’s attacks can re-roll wound rolls of 1 until the end of the turn."
 }
];
const OCTROIS_DETACH = {
 "Ironclad Champions": [
  {
   "champ": "rrH",
   "val": "ones",
   "qui": "unite",
   "kw": [
    "dreadnought"
   ],
   "nom": "Vengeance Endurante",
   "texte": "Friendly Adeptus Astartes Dreadnought units can re-roll hit rolls of 1."
  }
 ]
};
const STRAT_SIMU = [
 {
  "nom": "Gene-Wrought Might",
  "detach": "Assault Brethren",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[LANCE] : +1 pour blesser, l'unité devant avoir chargé ce tour",
  "effet": {
   "wndMod": 1
  }
 },
 {
  "nom": "Gene-Wrought Might — doctrine d'assaut",
  "detach": "Assault Brethren",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[LANCE] : +1 pour blesser, l'unité devant avoir chargé ce tour, et +1 en PA sous la doctrine d'assaut",
  "effet": {
   "wndMod": 1,
   "apMod": 1
  }
 },
 {
  "nom": "Courage and Honour!",
  "detach": "Blade of Ultramar",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[LANCE] : +1 pour blesser, l'unité devant avoir chargé ce tour",
  "effet": {
   "wndMod": 1
  }
 },
 {
  "nom": "Exemplary Vigilance",
  "detach": "Blade of Ultramar",
  "pc": 1,
  "ph": "T",
  "unites": [],
  "sauf": [],
  "aide": "[IGNORE LE COUVERT]",
  "effet": {
   "ignoresCover": true
  }
 },
 {
  "nom": "Augmented Targeting",
  "detach": "Ceramite Sentinels",
  "pc": 1,
  "ph": "TC",
  "unites": [],
  "sauf": [],
  "aide": "[TOUCHES FATALES]",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Augmented Targeting — Touches Soutenues",
  "detach": "Ceramite Sentinels",
  "pc": 1,
  "ph": "TC",
  "unites": [],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1] au lieu des Touches Fatales",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Augmented Targeting — retranchée",
  "detach": "Ceramite Sentinels",
  "pc": 1,
  "ph": "TC",
  "unites": [],
  "sauf": [],
  "aide": "[TOUCHES FATALES] et [TOUCHES SOUTENUES 1] — l'unité est retranchée",
  "effet": {
   "lethal": true,
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Priority Strike",
  "detach": "Ceramite Sentinels",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "infantry",
   "mounted"
  ],
  "sauf": [],
  "aide": "+1 pour blesser — contre un MONSTRE ou un VÉHICULE seulement",
  "effet": {
   "wndMod": 1
  }
 },
 {
  "nom": "Storm of Fire",
  "detach": "Devastator Brethren",
  "pc": 1,
  "ph": "T",
  "unites": [],
  "sauf": [],
  "aide": "[IGNORE LE COUVERT]",
  "effet": {
   "ignoresCover": true
  }
 },
 {
  "nom": "Storm of Fire — doctrine Devastator",
  "detach": "Devastator Brethren",
  "pc": 1,
  "ph": "T",
  "unites": [],
  "sauf": [],
  "aide": "[IGNORE LE COUVERT] et +1 en PA sous la doctrine Devastator",
  "effet": {
   "ignoresCover": true,
   "apMod": 1
  }
 },
 {
  "nom": "Crucible of Battle",
  "detach": "Forgefather’s Seekers",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "infantry"
  ],
  "sauf": [],
  "aide": "relance des 1 pour toucher et pour blesser — cible à 6\" ou moins",
  "effet": {
   "rrH": "ones",
   "rrW": "ones"
  }
 },
 {
  "nom": "Forged in Fire",
  "detach": "Forgefather’s Seekers",
  "pc": 1,
  "ph": "T",
  "unites": [],
  "sauf": [],
  "aide": "+1 attaque — les armes TORRENT seulement, l'unité étant engagée",
  "effet": {
   "atkMod": 1
  }
 },
 {
  "nom": "Immolation Protocols",
  "detach": "Forgefather’s Seekers",
  "pc": 1,
  "ph": "T",
  "unites": [
   "infantry"
  ],
  "sauf": [],
  "aide": "+1 en PA — les attaques [TORRENT] seulement",
  "effet": {
   "apMod": 1
  }
 },
 {
  "nom": "Might of Angels",
  "detach": "Gladius Task Force",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[LANCE] : +1 pour blesser, l'unité devant avoir chargé ce tour",
  "effet": {
   "wndMod": 1
  }
 },
 {
  "nom": "Storm of Devastation",
  "detach": "Gladius Task Force",
  "pc": 1,
  "ph": "T",
  "unites": [],
  "sauf": [],
  "aide": "[IGNORE LE COUVERT]",
  "effet": {
   "ignoresCover": true
  }
 },
 {
  "nom": "Annihilating Force",
  "detach": "Gravis Linebreaker Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "gravis"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES]",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Annihilating Force",
  "detach": "Gravis Siege Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "gravis"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES]",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Mercy Is Weakness",
  "detach": "Ironclad Champions",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "dreadnought"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES]",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Mercy Is Weakness — Touches Soutenues",
  "detach": "Ironclad Champions",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "dreadnought"
  ],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1] au lieu des Touches Fatales",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Headhunter Doctrine",
  "detach": "Ironstorm Spearhead",
  "pc": 1,
  "ph": "T",
  "unites": [
   "vehicle"
  ],
  "sauf": [
   "walker",
   "fly",
   "dedicated transport",
   "fortification"
  ],
  "aide": "[TOUCHES FATALES] — contre un MONSTRE ou un VÉHICULE seulement",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Might of the Machine Spirit",
  "detach": "Ironstorm Spearhead",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "vehicle"
  ],
  "sauf": [
   "walker",
   "fly",
   "dedicated transport",
   "fortification"
  ],
  "aide": "ignore les modificateurs de touche et de blessure, jusqu'à ta prochaine phase de Commandement",
  "effet": {
   "ignoreMalus": true
  }
 },
 {
  "nom": "Ancient Fury",
  "detach": "Medusa's Wrath",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "dreadnought"
  ],
  "sauf": [],
  "aide": "+1 pour toucher, jusqu'à ta prochaine phase de Commandement",
  "effet": {
   "hitMod": 1
  }
 },
 {
  "nom": "Methodical Brutality",
  "detach": "Medusa's Wrath",
  "pc": 1,
  "ph": "TC",
  "unites": [],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1]",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Methodical Brutality — VÉHICULE",
  "detach": "Medusa's Wrath",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "vehicle"
  ],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1] et +1 pour blesser — l'unité est un VÉHICULE",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1",
   "wndMod": 1
  }
 },
 {
  "nom": "Unbowed Conviction",
  "detach": "Medusa's Wrath",
  "pc": 1,
  "ph": "TC",
  "unites": [],
  "sauf": [],
  "aide": "ignore les modificateurs de touche et de blessure — l'unité est sous son effectif de départ",
  "effet": {
   "ignoreMalus": true
  }
 },
 {
  "nom": "Strike from the Shadows",
  "detach": "Phobos Shadow Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "phobos"
  ],
  "sauf": [],
  "aide": "+1 en Force et [TOUCHES FATALES] — l'unité est cachée",
  "effet": {
   "strMod": 1,
   "lethal": true
  }
 },
 {
  "nom": "Strike from the Shadows",
  "detach": "Phobos Shock Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "phobos"
  ],
  "sauf": [],
  "aide": "+1 en Force et [TOUCHES FATALES] — l'unité est cachée",
  "effet": {
   "strMod": 1,
   "lethal": true
  }
 },
 {
  "nom": "Murderous Fusillade",
  "detach": "Shadowmark Talon",
  "pc": 1,
  "ph": "T",
  "unites": [
   "infantry"
  ],
  "sauf": [],
  "aide": "+1 en CT et +1 en PA — l'unité est arrivée sur la table ce tour",
  "effet": {
   "hitMod": 1,
   "apMod": 1
  }
 },
 {
  "nom": "Spear Thrust and Sabre Swing",
  "detach": "Spearpoint Task Force",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[TOUCHES FATALES]",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Spear Thrust and Sabre Swing — Lance",
  "detach": "Spearpoint Task Force",
  "pc": 1,
  "ph": "C",
  "unites": [],
  "sauf": [],
  "aide": "[LANCE] : +1 pour blesser, l'unité devant avoir chargé ce tour, au lieu des Touches Fatales",
  "effet": {
   "wndMod": 1
  }
 },
 {
  "nom": "Spear Thrust and Sabre Swing — MONTÉ",
  "detach": "Spearpoint Task Force",
  "pc": 1,
  "ph": "C",
  "unites": [
   "mounted"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES] et [LANCE] — l'unité est MONTÉE, la Lance demandant une charge",
  "effet": {
   "lethal": true,
   "wndMod": 1
  }
 },
 {
  "nom": "Relentless Assault",
  "detach": "Tacticus Attack Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "tacticus"
  ],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1] — contre ni MONSTRE ni VÉHICULE",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Relentless Assault — MONSTRE ou VÉHICULE",
  "detach": "Tacticus Attack Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "tacticus"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES] — contre un MONSTRE ou un VÉHICULE",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Relentless Assault",
  "detach": "Tacticus Firestorm Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "tacticus"
  ],
  "sauf": [],
  "aide": "[TOUCHES SOUTENUES 1] — contre ni MONSTRE ni VÉHICULE",
  "effet": {
   "sustainedOn": true,
   "sustainedN": "1"
  }
 },
 {
  "nom": "Relentless Assault — MONSTRE ou VÉHICULE",
  "detach": "Tacticus Firestorm Force",
  "pc": 1,
  "ph": "TC",
  "unites": [
   "tacticus"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES] — contre un MONSTRE ou un VÉHICULE",
  "effet": {
   "lethal": true
  }
 },
 {
  "nom": "Point-Blank Brutality",
  "detach": "Tacticus Firestorm Force",
  "pc": 1,
  "ph": "T",
  "unites": [
   "tacticus"
  ],
  "sauf": [],
  "aide": "[IGNORE LE COUVERT] — l'unité est engagée, armes sans [EXPLOSION]",
  "effet": {
   "ignoresCover": true
  }
 },
 {
  "nom": "Merciless Veterans",
  "detach": "Terminator Storm Force",
  "pc": 1,
  "ph": "T",
  "unites": [
   "terminator"
  ],
  "sauf": [],
  "aide": "[TOUCHES FATALES] et [TOUCHES SOUTENUES 1]",
  "effet": {
   "lethal": true,
   "sustainedOn": true,
   "sustainedN": "1"
  }
 }
];

/* Vides, faute de câblage : voir l'en-tête. */
const ARMEMENT = {
 "Aggressor Squad" : {"f": [4], "s": [{"min": 1, "o": [[2, 3], [1, 0]], "nb": 1, "qui": "Aggressor Sergeant"}, {"min": 1, "o": [[3, 2], [1, 0]], "nb": -1, "qui": "Aggressors"}]},
 "Ancient" : {"f": [0, 3], "s": [{"min": 1, "o": [[4], [1, 2]]}]},
 "Ancient in Terminator Armour" : {"f": [], "s": [{"min": 0, "o": [[0], [1]]}]},
 "Assault Intercessor Squad" : {"f": [1, 4], "s": [{"min": 1, "o": [[1], [0], [3, 2]], "nb": 1, "qui": "Assault Intercessor Sergeant"}, {"min": 1, "o": [[4], [6], [5], [7]], "nb": 1, "qui": "Assault Intercessor Sergeant"}], "nf": {"1": -1, "4": -1}},
 "Assault Intercessors with Jump Packs" : {"f": [4], "s": [{"min": 1, "o": [[1], [0], [3, 2]], "nb": 1, "qui": "Assault Intercessor Sergeant with Jump Pack"}, {"min": 1, "o": [[4], [6], [5]], "nb": 1, "qui": "Assault Intercessor Sergeant with Jump Pack"}, {"min": 1, "o": [[1], [3, 2]], "qui": "Figurines", "omax": [0, 2], "onom": ["Assault Intercessors with Jump Pack", "Assault Intercessors with Jump Pack w/ Plasma Pistol"], "nb": -1}], "nf": {"4": -1}},
 "Astraeus" : {"f": [5, 8, 1, 2], "s": [{"min": 1, "o": [[3], [4]]}, {"min": 1, "o": [[0, 0], [6, 6, 7, 7]]}]},
 "Bladeguard Veteran Squad" : {"f": [0, 4], "s": [{"min": 1, "o": [[0], [1], [3, 2]], "nb": 1, "qui": "Bladeguard Veteran Sergeant"}], "nf": {"0": -1}},
 "Brutalis Dreadnought" : {"f": [1], "s": [{"min": 1, "o": [[4, 0], [5]]}, {"min": 1, "o": [[2], [3]]}]},
 "Captain" : {"f": [], "s": [{"min": 1, "o": [[6, 0, 1], [5, 0, 1], [5, 0], [4, 3, 6], [4, 3, 5], [2, 6], [2, 5]]}]},
 "Captain in Gravis Armour" : {"f": [], "s": [{"min": 1, "o": [[1, 3], [0, 2, 5], [0, 2, 4], [0, 2, 6]]}]},
 "Captain in Terminator Armour" : {"f": [], "s": [{"min": 1, "o": [[0], [2, 3, 1]]}, {"min": 1, "o": [[5], [4]]}]},
 "Captain on Bike" : {"f": [6], "s": [{"min": 1, "o": [[0], [1], [11], [4], [12], [], [5], [2], [3], [8, 7], [13]], "onom": ["", "", "", "", "", "Relic Shield", "", "", "", "", ""]}, {"min": 1, "o": [[9], [10], [11], [12]]}, {"min": 0, "o": [[14]]}]},
 "Captain with Jump Pack" : {"f": [], "s": [{"min": 1, "o": [[1, 4], [1, 5], [1, 6], [0, 4], [0, 5], [0, 6], [3, 2, 4], [3, 2, 5], [3, 2, 6], [7], [4, 1]]}]},
 "Centurion Assault Squad" : {"f": [3], "s": [{"min": 1, "o": [[], [0]], "onom": ["Centurion Assault Launchers", ""], "nb": 1, "qui": "Assault Centurion Sergeant"}, {"min": 1, "o": [[1], [2]], "nb": 1, "qui": "Assault Centurion Sergeant"}, {"min": 1, "o": [[0], []], "onom": ["", "Centurion Assault Launchers"], "nb": -1, "qui": "Assault Centurion"}, {"min": 1, "o": [[1], [2]], "nb": -1, "qui": "Assault Centurion"}]},
 "Centurion Devastator Squad" : {"f": [5], "s": [{"min": 1, "o": [[0], [1]], "nb": 1, "qui": "Devastator Centurion Sergeant"}, {"min": 1, "o": [[2], [3], [4]], "nb": 1, "qui": "Devastator Centurion Sergeant"}, {"min": 1, "o": [[0], [1]], "nb": -1, "qui": "Devastator Centurion"}, {"min": 1, "o": [[2], [3], [4]], "nb": -1, "qui": "Devastator Centurion"}]},
 "Chaplain in Terminator Armour" : {"f": [1], "s": [{"min": 1, "o": [[0], []], "onom": ["", "Relic Shield"]}]},
 "Company Heroes" : {"f": [0, 1, 2, 3, 4], "s": [], "nf": {"0": 4, "1": 2, "2": 1, "3": 3, "4": 1}},
 "Desolation Squad" : {"f": [0, 1, 5], "s": [{"min": 1, "o": [[2], [3]], "nb": 4, "qui": "Desolation Marine"}, {"min": 1, "o": [[2], [3], [4]], "nb": 1, "qui": "Desolation Sergeant"}], "nf": {"0": 5, "1": 5, "5": 5}},
 "Dreadnought" : {"f": [], "s": [{"min": 1, "o": [[10, 3], [10, 1], [7, 8, 9]]}, {"min": 1, "o": [[0], [2], [4], [5, 6]]}]},
 "Eliminator Squad" : {"f": [1, 4], "s": [{"min": 1, "o": [[0], [2], [3]], "nb": 1, "qui": "Eliminator Sergeant"}, {"min": 1, "o": [[0], [3]], "nb": 2, "qui": "Eliminator"}], "nf": {"1": 3, "4": 3}},
 "Eradicator Squad with Heavy Bolters" : {"f": [0, 1, 2], "s": []},
 "Eradicator Squad with Melta Rifles" : {"f": [0, 1, 2, 5], "s": [{"min": 1, "o": [[2, 1], [3, 4]], "qui": "Figurines", "omax": [0, 1], "onom": ["Eradicator", "Eradicator with Multi-melta"], "nb": -1}], "nf": {"1": 1, "2": 1}},
 "Firestrike Servo-Turrets" : {"f": [2], "s": [{"min": 1, "o": [[1], [0]]}]},
 "Gladiator Valiant" : {"f": [2, 3, 1, 0], "s": [], "n": {"1": 2}},
 "Hammerfall Bunker" : {"f": [2, 3], "s": [{"min": 1, "o": [[0], [1]]}]},
 "Heavy Intercessor Squad" : {"f": [0, 1, 3], "s": [{"min": 1, "o": [[1], [2]], "qui": "Figurines", "omax": [0, 1], "onom": ["Heavy Intercessors", "Heavy Intercessor w/Heavy Bolter"], "nb": -1}], "nf": {"1": 1}},
 "Hellblaster Squad" : {"f": [0, 1, 2, 5], "s": [{"min": 1, "o": [[0], [4, 3]], "nb": 1, "qui": "Hellblaster Sergeant"}], "nf": {"0": -1}},
 "Impulsor" : {"f": [7], "s": [{"min": 0, "o": [[], [2], [4, 5, 6]], "onom": ["Orbital Comms Array", "", ""]}, {"min": 1, "o": [[0], [3]]}, {"min": 0, "o": [[1]]}]},
 "Inceptor Squad" : {"f": [3], "s": [{"min": 1, "o": [[0], [1, 2]], "nb": 1, "qui": "Inceptor Sergeant"}, {"min": 1, "o": [[0], [1, 2]], "nb": -1, "qui": "Inceptor"}]},
 "Incursor Squad" : {"f": [0, 1, 2], "s": []},
 "Infernus Squad" : {"f": [0, 1, 2], "s": []},
 "Infiltrator Squad" : {"f": [0, 1, 2], "s": []},
 "Intercessor Squad" : {"f": [0, 2, 3, 9], "s": [{"min": 1, "o": [[2, 3], [1], [11], [7, 6], [8], [12]], "nb": 1, "qui": "Intercessor Sergeant"}, {"min": 1, "o": [[9], [11], [8], [10], [12]], "nb": 1, "qui": "Intercessor Sergeant"}, {"min": 1, "o": [[], [5, 4]], "qui": "Figurines", "omax": [0, 2], "onom": ["Intercessor", "Intercessor w/ Grenade Launcher"], "nb": -1}], "nf": {"2": -1, "3": -1, "9": -1}},
 "Invader ATVs" : {"f": [4, 3, 0], "s": [{"min": 1, "o": [[2], [1]]}]},
 "Invictor Tactical Warsuit" : {"f": [5, 3, 0, 1], "s": [{"min": 1, "o": [[2], [4]]}]},
 "Land Raider" : {"f": [5, 4, 0], "s": [{"min": 0, "o": [[1]]}, {"min": 0, "o": [[2]]}, {"min": 0, "o": [[3]]}], "n": {"0": 2}},
 "Land Raider Crusader" : {"f": [1, 5, 4], "s": [{"min": 0, "o": [[0]]}, {"min": 0, "o": [[2]]}, {"min": 0, "o": [[3]]}], "n": {"1": 2}},
 "Land Raider Excelsior" : {"f": [8, 0, 1], "s": [{"min": 0, "o": [[5, 6, 7]]}, {"min": 0, "o": [[2]]}, {"min": 0, "o": [[3]]}, {"min": 0, "o": [[4]]}], "n": {"0": 2}},
 "Land Raider Redeemer" : {"f": [0, 5, 4], "s": [{"min": 0, "o": [[1]]}, {"min": 0, "o": [[2]]}, {"min": 0, "o": [[3]]}], "n": {"0": 2}},
 "Land Speeder" : {"f": [3, 4, 0], "s": [{"min": 1, "o": [[1], [2]]}]},
 "Lieutenant" : {"f": [1], "s": [{"min": 1, "o": [[0, 6, 2], [0, 6, 5, 4], [0, 6, 8], [0, 6, 9], [0, 8, 2], [0, 8, 5, 4], [0, 8, 8], [0, 8, 9], [0, 9, 2], [0, 9, 5, 4], [0, 9, 8], [0, 9, 9], [7, 8, 3], [7, 9, 3], [7, 6, 3]]}]},
 "Lieutenant in Phobos Armour" : {"f": [2], "s": [{"min": 1, "o": [[1], [0]]}]},
 "Outrider Squad" : {"f": [1, 4], "s": [{"min": 1, "o": [[4], [5], [6]], "nb": 1, "qui": "Outrider Sergeant"}, {"min": 1, "o": [[0], [3, 2]], "nb": 1, "qui": "Outrider Sergeant"}, {"min": 1, "o": [[0], [3, 2]], "qui": "Figurines", "omax": [0, 1], "onom": ["Outrider", "Outrider w/ Plasma Pistol"], "nb": -1}], "nf": {"4": -1}},
 "Predator Annihilator" : {"f": [3, 5], "s": [{"min": 0, "o": [[2, 2], [0, 0]]}, {"min": 0, "o": [[1]]}, {"min": 0, "o": [[4]]}]},
 "Predator Destructor" : {"f": [3, 5], "s": [{"min": 0, "o": [[2, 2], [0, 0]]}, {"min": 0, "o": [[1]]}, {"min": 0, "o": [[4]]}]},
 "Razorback" : {"f": [4], "s": [{"min": 1, "o": [[2], [3]]}, {"min": 0, "o": [[0]]}, {"min": 0, "o": [[1]]}]},
 "Redemptor Dreadnought" : {"f": [8], "s": [{"min": 1, "o": [[2], [6, 7]]}, {"min": 1, "o": [[1], [4]]}, {"min": 1, "o": [[5], [0]]}, {"min": 0, "o": [[3]]}]},
 "Reiver Squad" : {"f": [0, 1, 2], "s": []},
 "Relic Razorback" : {"f": [6], "s": [{"min": 1, "o": [[3], [4], [5], [1]]}, {"min": 0, "o": [[0]]}, {"min": 0, "o": [[2]]}]},
 "Repulsor" : {"f": [6, 2, 0], "s": [{"min": 1, "o": [[4], [5]]}, {"min": 1, "o": [[1], [3]]}]},
 "Repulsor Executioner" : {"f": [6, 2, 3, 0], "s": [{"min": 1, "o": [[4, 5], [1]]}]},
 "Rhino" : {"f": [2, 1], "s": [{"min": 0, "o": [[0]]}]},
 "Rhino Primaris" : {"f": [1, 2, 3], "s": [{"min": 0, "o": [[0]]}]},
 "Scout Bike Squad" : {"f": [4, 15], "s": [{"min": 1, "o": [[6], [11, 10]], "nb": 1, "qui": "Scout Biker Sergeant"}, {"min": 1, "o": [[17], [0], [7, 8, 9], [2], [1], [3], [13, 12], [5], [16], [18], [14]], "nb": 1, "qui": "Scout Biker Sergeant"}, {"min": 1, "o": [[11, 10], [6]], "qui": "Figurines", "onom": ["Scout Biker w/ Astartes Grenade Launcher", "Scout Biker w/ Twin Boltgun"], "nb": -1}]},
 "Scout Squad" : {"f": [0, 8], "s": [{"min": 1, "o": [[1], [3]], "nb": 1, "qui": "Scout Sergeant"}, {"min": 1, "o": [[8], [7]], "nb": 1, "qui": "Scout Sergeant"}, {"min": 1, "o": [[1], [3], [2], [5, 6], [4]], "qui": "Figurines", "omax": [0, 0, 1, 1, 1], "onom": ["Scouts w/ Boltgun", "Scouts w/ Shotgun", "Scout w/ Heavy Weapon : Heavy Bolter", "Scout w/ Heavy Weapon : Missile Launcher", "Scout w/ Sniper Rifle"], "nb": -1}], "nf": {"8": -1}},
 "Sternguard Veteran Squad" : {"f": [0, 3, 4, 5, 6], "s": [{"min": 0, "o": [[7], [9], [8]], "nb": 1, "qui": "Sternguard Veteran Sergeant"}, {"min": 1, "o": [[4, 5, 3], [1], [2]], "qui": "Figurines", "omax": [0, 1, 1], "onom": ["Sternguard Veteran w/ Artificer Firearm", "Sternguard Veteran w/ Special Weapon : Heavy Bolter", "Sternguard Veteran w/ Special Weapon : Pyrecannon"], "nb": -1}], "nf": {"3": 1, "4": 1, "5": 1, "6": -1}},
 "Stormhawk Interceptor" : {"f": [7, 3], "s": [{"min": 1, "o": [[1], [0]]}, {"min": 1, "o": [[2], [4], [5, 6]]}]},
 "Stormraven Gunship" : {"f": [1, 10], "s": [{"min": 0, "o": [[0, 0]]}, {"min": 1, "o": [[2], [6, 7], [4]]}, {"min": 1, "o": [[8, 9], [3], [5]]}], "n": {"1": 2}},
 "Stormtalon Gunship" : {"f": [6, 1], "s": [{"min": 1, "o": [[4, 5], [2], [3], [0]]}]},
 "Terminator Assault Squad" : {"f": [], "s": [{"min": 1, "o": [[1], [0]], "nb": 1, "qui": "Assault Terminator Sergeant"}, {"min": 1, "o": [[0], [1]], "qui": "Figurines", "onom": ["Assault Terminator w/ Thunder Hammer & Storm Shield", "Assault Terminator w/ Twin Lightning Claws"], "nb": -1}]},
 "Terminator Squad" : {"f": [2], "s": [{"min": 1, "o": [[5], [6], [8, 7]], "nb": 1, "qui": "Terminator Sergeant"}, {"min": 1, "o": [[5, 2], [2, 8, 7], [2, 3, 4, 5], [2, 3, 4, 8, 7], [1, 5], [1, 8, 7], [0, 5], [0, 8, 7]], "qui": "Figurines", "omax": [0, 0, 1, 1, 1, 1, 1, 1], "onom": ["Terminator w/ Power Fist", "Terminator w/ Chain Fist", "Terminator w/ Heavy Weapon : Storm bolter + Cyclone missile launcher + Power fist", "Terminator w/ Heavy Weapon : Storm bolter + Cyclone missile launcher + Chainfist", "Terminator w/ Heavy Weapon : Heavy Flamer + Power fist", "Terminator w/ Heavy Weapon : Heavy Flamer + Chainfist", "Terminator w/ Heavy Weapon : Assault Cannon + Power fist", "Terminator w/ Heavy Weapon : Assault Cannon + Chainfist"], "nb": -1}], "nf": {"2": 1}},
 "Thunderhawk Gunship" : {"f": [3], "s": [{"min": 1, "o": [[], [0]], "onom": ["Thunderhawk cluster bombs", ""]}, {"min": 1, "o": [[1], [2]]}], "n": {"3": 4}},
 "Vanguard Veteran Squad" : {"f": [6], "s": [{"min": 1, "o": [[0], [5, 4], [3], [2], [1], []], "onom": ["", "", "", "", "", "Storm Shield"], "nb": 1, "qui": "Vanguard Veteran Sergeant"}, {"min": 1, "o": [[0], [], [5, 4], [3], [2], [1]], "onom": ["", "Storm Shield", "", "", "", ""], "nb": -1, "qui": "Vanguard Veteran"}]},
 "Vanguard Veteran Squad with Jump Packs" : {"f": [3], "s": [{"min": 1, "o": [[0], [2, 1], []], "onom": ["", "", "Combat Shield"], "nb": 1, "qui": "Vanguard Veteran Sergeant with Jump Pack"}, {"min": 1, "o": [[5], [4], [6]], "nb": 1, "qui": "Vanguard Veteran Sergeant with Jump Pack"}, {"min": 1, "o": [[0], [], [2, 1]], "qui": "Figurines", "omax": [0, 0, 2], "onom": ["Vanguard Veteran with Jump Packs", "Vanguard Veteran wtih Jump Packs w/ Shield", "Vanguard Veteran with Jump Pack w/ Plasma Pistol"], "nb": -1}], "nf": {"3": -1}},
 "Venerable Dreadnought" : {"f": [11], "s": [{"min": 1, "o": [[12, 4], [12, 2], [9, 10]]}, {"min": 1, "o": [[0], [3], [7, 8], [5], [6], [1]]}]},
 "Vindicator" : {"f": [0, 3], "s": [{"min": 0, "o": [[1]]}, {"min": 0, "o": [[2]]}]},
 "Whirlwind" : {"f": [2, 3], "s": [{"min": 0, "o": [[0]]}, {"min": 0, "o": [[1]]}]}
};
const RETINUE = {};
const ENH_ANCIENS = {};
const GRPN = {};
const MOMENTS = {};
const MOMENTS_ARMEE = [];
const COMPO = {};
const ROLES_UNITE = {};
const AURAS_PERSO = {};

/* Options payantes du Munitorum (« Wargear options ») : voir outils/options.py */
const OPTIONS_PTS = {
 "Desolation Squad" : [["Vengor Launcher", 5, [[1, 2, 1]], []]],
 "Eliminator Squad" : [["Las Fusil", 5, [[0, 2, 1], [1, 1, 1]], []]],
 "Impulsor" : [["Orbital Comms Array", 10, [[0, 0, 1]], []], ["Bellicatus Missile Array", 5, [[0, 2, 1]], []], ["Ironhail Skytalon Array", 5, [[0, 1, 1]], []]],
 "Invader ATVs" : [["Multi-melta", 5, [[0, 1, 1]], []]],
 "Redemptor Dreadnought" : [["Macro plasma incinerator", 10, [[0, 1, 1]], []]],
 "Repulsor Executioner" : [["Heavy Laser Destroyer", 10, [[0, 1, 1]], []]],
 "Terminator Assault Squad" : [["Storm Shield", 10, [[1, 0, 1], [0, 1, 1]], []]],
 "Terminator Squad" : [["Cyclone Missile Launcher", 10, [[1, 2, 1], [1, 3, 1]], []], ["Chainfist", 5, [[0, 2, 1], [1, 1, 1], [1, 3, 1], [1, 5, 1], [1, 7, 1]], []]]
};

enregistreFaction({
  cle : "spacemarines",
  nom : "Space Marines",
  tables : {
    UNITS, ARMEMENT, WEAPONS, KW, STRAT_SIMU, APTIS_CIBLE,
    DETACHMENTS, ATTACH, RETINUE, ENHANCEMENTS, ENH_ANCIENS, SOCLES,
    GRPN, STRATS, MOMENTS, MOMENTS_ARMEE, CAT, COMPO, ROLES_UNITE,
    APTITUDES, TRANSPORTS, FACTION, OCTROIS_DETACH, APTIS_UNITE,
    APTIS_COND, AURAS_ARMEE, ABIMEES, AURAS_PERSO,
    OPTIONS_PTS
  }
});
})();
