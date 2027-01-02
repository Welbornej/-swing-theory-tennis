# writes eleven.json: who each player is and a sample speech for choosing the voice. What they say in the game is in script.py
import json,os
CLEAN=' Performed with big cartoon energy, like a lead in an animated family film. Clean, dry studio recording, no music, no background noise.'
MIKO='A Japanese woman in her mid twenties speaking English with a light, natural Japanese accent. Wholesome, innocent, fun and friendly. Clean, clear, fully voiced tone with bright, crisp speech at a normal talking volume. Never breathy, whispery or sultry. '
KAY='A Korean woman in her mid twenties from Seoul who speaks English as a second language with a strong, unmistakable Korean accent: Korean rhythm, every syllable given equal weight, Korean vowels and consonants in every English word. A tireless, good-hearted K-pop performer. '
W={
'chip':('A man in his late twenties, American, a California surfer and lifeguard. Bright, sunny tenor with a little rasp and a grin in every word. Lazy beach drawl, long stretched vowels, and sentences that float up at the end. Endlessly optimistic, goofy and friendly, and loud in a good way.',
 "[excited] Yeeew! Aaalright, here we go! [laughs] Dude, I totally had that one. [effort grunt] Hah! [shouts] Riiiptide! [disappointed] Aww, maaan. Wipeout. [cheerful] It's all good, though. I'm coming to the net anyway."),
'lobbo':('A man of about fifty, Italian. Low, warm, round baritone with a rich and musical Italian accent and softly rolled r sounds. Unhurried, charming and theatrical, a natural host who flirts with the whole room and is very proud of his hair. Smooth comic timing, affectionate and never mocking.',
 "[warmly] Ahhh, buonasera! Prego, prego. [effort grunt] Op-la! [chuckles] Ohh, bellissimo. [dramatic] Mamma mia, my hair! [singing] To the moooon! [satisfied] You see? No hurry. The ball, she always comes back to Lobbo."),
'nova':('A woman in her mid twenties, American, a pop star on a stadium tour. Bright, glossy and powerful voice with crisp consonants and a half-sung delivery. Confident, glamorous, playful and a little bit of a diva. She always sounds like the spotlight just found her.',
 "[projecting] Hellooo, everybody! One, two... check, check! [effort grunt] Hah! [singing] Encooore! [laughs] Oh my gosh, thank you, goodnight! [annoyed] Ugh, seriously? Cut the music. [playful] Okay, okay. One more time, from the cheap seats."),
'ace':('A man in his early twenties, Swedish. Light, soft, slightly high tenor with a gentle sing-song Swedish accent. Careful and precise, then suddenly overjoyed. A wide-eyed young inventor who finds everything wonderful, including his own failures. Sweet, curious and a little breathless.',
 "[whispers] Tre, två, ett... [excited] hej! Okay, okay, systems good. [effort grunt] Hopp! [shouts] Lift-off! [amazed] It worked? It worked! [giggles] Oj, oj, oj... something is on fire. [thoughtful] Hmm. Interesting. Back to the notebook."),
# Joshua, Jan 2: Miko "more innocent and fun, respectful and shy", not breathy. Kay "more korean accent". Three different people each, not three takes of one
'hana':([MIKO+x for x in(
  'Small, sweet, clear voice. Careful and respectful, with little polite pauses, then honest delight when something goes well. Shy the way a new student is on the first day.',
  'Cheerful, bouncy voice, a little higher and quicker. Giggles easily, gets flustered, apologizes a lot and is clearly having the best day of her life. Playful and silly.',
  'Slightly lower, plain and crisp voice. Very earnest, very polite and completely serious, which makes her funny by accident. Calm and steady, with a sudden proud smile.')],
 "[shy, polite] えっと... hello! I'm Miko Rally. Nice to meet you! [sudden mighty shout] えいっ! [flustered] Oh! Sorry! Are you okay? [giggles] ふふっ! [cheerful] That was fun. One more game, please?"),
'dasi':([KAY+x for x in(
  'High, bright, bouncy voice with a huge smile in it. Bubbly and sparkling, the one who greets every fan by name.',
  'Lower, warm, rich voice. The confident leader of the group: cool, steady and a little bossy, like a favorite big sister.',
  'Crisp, punchy, slightly nasal voice, very fast. Cheeky and mischievous, the comedian of the group, always about to laugh.')],
 "[bright] Hello, hello! I am Kay Popp! [counting the beat] Five, six, seven, eight! [effort grunt] 으쌰! [thrilled] 아싸! 대박! [groans] 아이고... [determined] One more time. I practice this nine thousand times!")}
NAME=dict(chip='Chip Chargewell',lobbo='Lobbo Topspinelli',nova='Nova Encore',ace='Ace Launchpad',hana='Miko Rally',dasi='Kay Popp')
R=os.path.dirname(os.path.abspath(__file__))
J={w:dict(name=NAME[w],voices=[x+CLEAN for x in(v if isinstance(v,list) else [v])],sample=s,lines={}) for w,(v,s) in W.items()}
for w in J:assert all(20<=len(x)<=1000 for x in J[w]['voices']) and 100<=len(J[w]['sample'])<=1000,w
json.dump(J,open(R+'/eleven.json','w'),ensure_ascii=False,indent=1);import script;script.build()      # the lines themselves are in script.py
