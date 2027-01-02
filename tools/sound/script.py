# Everything the players say. script.py writes tools/sound/eleven.json (what ElevenLabs performs) and game/lines.json (the words on screen)
# A line is "how|words" or "how|words on screen|words as spoken", when the spoken ones need Japanese or Korean letters
import json,os
W=['chip','lobbo','nova','ace','hana','dasi']      # hana is Miko Rally, dasi is Kay Popp
def rows(s):
    L=[l.strip() for l in s.strip().split('\n') if l.strip()];assert len(L)%6==0,len(L);return [dict(zip(W,L[i:i+6])) for i in range(0,len(L),6)]
# ---------- the breaks: three lines a scene, in the order and from the seat that engine/src/bench.js gives. Any two players must make sense together
BENCH=dict(
banana='''happy|Dude. It's sunshine you can chew.
pleased|Mmm. Needs a little parmigiano.
confident|Potassium. For the high notes.
curious|Test banana number nine. Promising.
shy|Sorry, is my chewing too loud?
cheerful|Banana break! Four counts per bite!
focused|Shh. I'm reading about a seagull.
annoyed|Quiet. I am reading about my hair.
annoyed|Excuse me. I'm looking for my review.
polite|Please. I am at the science page.
politely|Excuse me... I'm on the last comic.
excited|Shh! My horoscope says I win!
breezy|And nobody slips on that. Probably.
smug|I leave the peel. As a tip.
breezy|Somebody will get that. I have people.
excited|Peel away! Stage one, separated.
flustered|Oh no! I'll pick that up. Sorry!
proud|Ta-da! Now that is choreography!''',
pasta='''happy|Carbs, bro. It's basically training.
delighted|Finally! A proper changeover.
determined|Ninety seconds. I can finish this.
amazed|The noodle-to-fork ratio is perfect.
giggling|Sorry... it's all one noodle!
excited|Carbs first, then cardio! So smart!
amazed|Whoa. You brought a whole table?
grave|No napkin? I will pray for your shirt.
warning|One drop on my outfit and we're done.
curious|Is that... regulation spaghetti?
impressed|Wow! Where is the kitchen?
shocked|You eat that, then you run? Crazy!
stuffed|I regret nothing. Ask me in a minute.
satisfied|Al dente. Like my second serve.
delighted|That deserves an encore. And bread.
excited|Fuel tank full. Ready for launch!
happy|So good! I forgot we were playing!
excited|Finished! Again! Who has more?''',
nap='''snoring, then mumbling asleep|Zzz... five more waves...|Hhhhnk... five more waves...
snoring, then mumbling asleep|Zzz... table for two...|Hhhhnk... table for two...
snoring, then mumbling asleep|Zzz... no autographs...|Hhhhnk... no autographs...
snoring, then mumbling asleep|Zzz... three... two... one...|Hhhhnk... three... two... one...
mumbling happily in her sleep|Zzz... good wall... nice wall...|Good wall... nice wall...
snoring, then mumbling asleep|Zzz... seven... eight... again...|Hhhhnk... seven... eight... again...
startled|Shark! Oh. Bench.
startled|My hair!
startled|I'm on! I'm on!
startled|Ignition! Oh. Hej.
startled|I'm up! Sorry!
startled|I'm awake, Coach!
groggy|Is it still summer?
groggy|Who turned on the sun?
groggy|Five more minutes.
groggy|Did we win already?
sleepy|Is it my serve?
groggy|I dreamed in counts.''',
gum='''chewing gum, proud|Check this out. Biggest bubble ever.
chewing gum, smug|Watch closely. This is pure elegance.
chewing gum, confident|Special effects budget? One gum.
chewing gum, serious|Bubble test sixty-three. Stand back.
chewing gum, shy|Um... I'm actually quite good at this!
chewing gum, cheerful|Bubble in five, six, seven, eight!
amazed|Duuude! You're flying!
amazed|Bellissimo! A lob, with shoes!
amazed|Okay, I need that for my tour!
amazed|Lift-off! How? I need to know how!
delighted|Wow! Please wave to the birds!
amazed|So high! Hold the pose! Smile!
dazed|Nailed it. Mostly.
dazed|I meant to do that.
proud|Thank you! Goodnight!
dazed|Good data. Bad knees.
cheerful|Oh! I'm back! Hello!
proud|Landing! Ten points!''',
duck='''relaxed|This is Steve. He's a lifeguard.
relaxed|The duck gets the good table.
relaxed|It's fine. The duck's on the list.
relaxed|Buoyancy check. The duck is go.
happy|My duck says hello!
relaxed|Foot spa! Duck is my manager!
confused|Bro. You have a duck?
offended|A bucket. At my tennis club.
offended|Why wasn't I offered a duck?
curious|Is the duck... calibrated?
polite|Hello, duck. Nice to meet you!
shocked|Wait, wait. We can have ducks?
fond|Zero rescues. Great attitude, though.
dry|He tips better than you.
dry|He sings better than my band.
wistful|He floats. I sink. We learn together.
admiring|He's so calm. I want to be like him!
teasing|He says your footwork is late.''',
juggle='''cheering|Yeah! Now do a coconut!
applauding|Bravo! Now do it with plates!
impressed|Okay, circus. I see you.
amazed|Five orbits! All stable!
amazed|Amazing! How many hands is that?
clapping along|On the beat! One, two, one, two!
breezy|Easy. You just don't think. Ever.
proud|I carried nine plates once. In the wind.
showy|Hold your applause. Okay, now clap.
nervous|It's only math. Fast, scary math.
nervous|Please don't clap yet! I get nervous!
puzzled|And one goes up... where did it go?
hurt, laughing|Ow. Totally worth it.
outraged|Ow! Not the hair!
outraged|Ow! Who did my lighting?
dazed|Ow. Found the fifth one.
dazed|Ow! Sorry, ball.
outraged|Ow! Off the beat!''',
cards='''thinking|Got any... sharks?
thinking|Hmm. The queen has nice hair.
thinking|Hmm. Which one's the star?
thinking|Calculating. Still calculating.
thinking|Hmm. I have only nice cards.
thinking|Hmm. Is eight good? I love eight.
joking|Hey! Eyes on your own ocean.
scolding|No, no. You look, you pay.
scolding|No peeking. Front row costs extra.
scolding|Peeking ruins the experiment!
politely|Um, those are my cards. Hello!
scolding|Ya! No peeking! I see you!|야! No peeking! I see you!
triumphant|Boom! Is that good? I forgot the rules.
smug|The house wins. I am the house.
triumphant|Read it and weep. Then clap.
triumphant|Checkmate! Wait. Wrong game.
apologetic, happy|I think I won! I'm so sorry!
gloating|Winner! Winner! Victory dance!''',
tea='''content|Hot leaf water. Nice.
unimpressed|It is fine. It is not espresso.
elegant|It's for the voice. The pinky's for me.
content|Temperature: exactly cozy.
content|Mmm! This is a very good cup.
bossy|Tea! Two sips, then hold!
unsure|Should I be holding my pinky out?
dignified|I slurp. It is a compliment.
judging|That slurp was in B flat.
serious|Louder slurp, better cooling.
earnest|Slurping is polite. I checked!
delighted|Mmm! My grandma approves!
happy|I feel so fancy. Wanna race?
wistful|Now, a biscuit. Somebody. Anybody.
calm|Okay. I'm calm. Where's my crown?
dreamy|I can see the future. It has cookies.
hopeful|Can we stay here? No? Okay!
intense|Relaxing is hard work! Again!''',
scarf='''worried|I don't know how to stop, dude.
focused|My aunt taught me. Do not move.
businesslike|It's merch. You're the model.
puzzled|Nine meters. Is that still a scarf?
sweet|I made it for you! It got long.
rhythmic|Knit, knit, purl, and turn!
overheated|Bro, it's ninety degrees out here.
suffering|Wool. In July. I am a baked ziti.
suffering|It's gorgeous. I'm melting.
overheated|My core temperature is... soup.
polite, overheated|It's lovely! I'm very warm. Very.
overheated|So hot! I am a dumpling!
cheerful|Almost done! Just, like, a mile left.
content|Now a matching one for the net.
bossy|Now do a little spin for me.
excited|Phase two: sleeves!
happy|Next, I'll make one for the wall!
determined|One more row! Okay, nine thousand!''',
birds='''gentle|Easy, little dudes. Snacks.
gracious|Prego, prego. Table for five.
cooing|Hi, babies. One at a time.
quietly excited|Observe. They like crumbs.
polite|Good afternoon, everyone!
bossy|Line up! Small to tall!
panicking quietly|Is it on me? Is it on me?
through gritted teeth|Not. The. Hair.
frozen|Nobody move. It's a hat.
frozen|It has landed. Help.
frozen, polite|Hello? Sorry. I'm a person.
panicking|Ah! Ah! Not rehearsed!
reassuring|Stay calm. I've saved bigger birds.
deadpan|Congratulations. You are now a statue.
teasing|That's the best you've ever looked.
fascinated|Fascinating. It thinks you're a tree.
delighted|It likes you! It's building a house!
laughing|Smile! That's a great hat!''',
fishing='''confused|Dude. That's a bucket.
dry|And the catch of the day is... a bucket.
bored|So this is what no fans looks like.
deadpan|There is no fish. I ran the numbers.
curious|Is there really a fish in there?
impatient|Hurry, hurry! We serve in thirty!
shouting, thrilled|I got one! It's huge!
shouting, thrilled|Dinner! Dinner is here!
shouting, thrilled|Yes! Somebody film this!
shouting, thrilled|Contact! We have contact!
shouting, thrilled|Oh! Hello! It's big!
shouting, thrilled|Pull, pull, pull! Yes!
amused|Bro, that's a shoe. Nice shoe.
disgusted|That boot, I would send back.
disgusted|Ew. It's not even designer.
deadpan|A boot. Size forty-four. Wet.
kind|Maybe somebody misses it!
excited|One shoe? Find the other one!''',
cone='''blissful|Three scoops. One for each sunburn.
blissful|Gelato. I do not say ice cream.
blissful|Triple scoop. I never go solo.
excited|Three stages. Strawberry on the bottom.
thrilled|Three! I've never had three before!
thrilled|One, two, three scoops! So happy!
horrified|Nooo! Wipeout!
horrified|No! No, no! My gelato!
horrified|My headliner!
horrified|Separation! Too early!
horrified|Oh no! I'm so, so sorry!
horrified|Aigo! My scoops!|아이고! My scoops!
chilly, calm|Free ice cream. I'm not mad.
furious, quiet|Strawberry. In. My. Hair.
chilly, proud|Cold. But I can pull it off.
shivering|Brain freeze. From outside.
kind, chilly|It's okay! It tastes nice!
shivering|So cold! Cold, cold, cold!''',
bee='''screaming, running|Bee! Bee! Not cool, bee!
screaming, running|Away! I am not a flower!
screaming, running|No autographs! No autographs!
screaming, running|It's locked on! It's locked on!
shouting, running|Sorry! Sorry! Sorry, Mister Bee!
screaming, running|Why is it faster than me?
calm|Be cool, man. It smells fear.
dry|Perhaps it is your cologne.
amused|Ooh, good stage presence.
interested|Keep running. I'm timing this.
cheerful|I think it only wants to play!
coaching|Good cardio! Knees up!
screaming, running|I've met nicer sharks!
screaming, running|Take the table! Take the whole club!
screaming, running|Security! Security!
screaming, running|Evade! Evade! Evaaade!
shouting, running|I don't have any honey! I'm sorry!
screaming, running|Timeout! Timeout! Bee, timeout!''',
selfie='''cheerful|Squad pic! Say seagull!
vain|Only my good side. I have two.
posing|Chin down, eyes up, and... star!
excited|Photo in three, two, one!
hopeful|May I take one? Is it okay?
cheerful|Everybody say kimchi!
sad|Aw, man. I blinked.
offended|Delete it. My eyes were closed.
shocked|I blinked? I don't blink!
disappointed|Error. My eyes were off.
disappointed|Oh... I blinked! Sorry!
annoyed|Ah! I blinked on eight!
laughing|Blinked again! It's a gift.
offended|Again! This phone is jealous.
offended|Okay, the phone is broken.
deadpan|Two tests. Two blinks.
giggling|Again! And I practiced!
annoyed|Again? One more! One more!''',
dance='''happy|I only know one move. This is it.
proud|At weddings, they pay me to stop.
showy|Follow me! Nobody can, but try!
proud|I call this one The Malfunction.
giggling|I learned this from my cat!
bossy|Copy me! No, no, the other left!
exhausted|My legs are, like, soup now.
exhausted|Stop the music. My knees went home.
exhausted, proud|I'm not tired. This is a look.
exhausted|Battery low. Battery very low.
happy|This is fun! Am I doing it right?
teasing|Tired? We only did it ninety times!''')
# ---------- the match. go hello, g and G swings, x star shot, w and l a point won and lost, h a laugh, p worn out, W and L the whole match
TALK=dict(
chip=dict(go=['excited|Alright, here we go! Surf\'s up!','sunny|Sun\'s out! Let\'s play!'],g=['short grunt|Hah!','short grunt|Hup!','short grunt|Hoo!','short grunt|Huh!','short grunt|Hyup!','short grunt|Hah!'],G=['huge effort yell|HAAH!','huge effort yell|HUH-yah!','huge effort yell|HOOO-yah!','huge effort yell|RAAAH!'],
 x=['building to a shout|Riiiiiptide!','shouting, thrilled|RIPTIDE, baby!'],w=['thrilled|Woo-hoo! Did you see that?','thrilled|Oh yeah! Beach rules!','proud|Saved it! Two hundred thirteen!','laughing|Ha! I had no plan!','happy|That\'s going on a postcard!','joyful shout|Yeeeew!'],l=['disappointed|Aw, man. Wipeout.','impressed|Good one, dude! Seriously!','sheepish|The sun was in my... everything.','unconvincing|I\'m fine! Totally fine!','hopeful|Next one\'s mine. Probably.','alarmed|Whoa, whoa... nope.'],
 h=['goofy laugh|Heh heh heh heh!','laughing hard|Ha ha ha, whoa!'],p=['out of breath|Whew! Okay... okay.','out of breath|Dude... so much running.'],W=['overjoyed|We won! I mean, I won! Group hug!','overjoyed|Best day ever! Let\'s go again!'],L=['warm|Good match, dude! You earned it!','cheerful|Lost at sea! See you tomorrow!'],
 falls=['startled|Whoa!','worried|Uh-oh.','falling, yelling|Wipeoooout!'],sulk=['sulking|Hmph. Bummer.','grumbling|Dumb ball. Dumb sun.','fake crying|Waaah! My wave!']),
lobbo=dict(go=['warm|Buonasera! I saved you the bad side.','charming|Ready? I made no plans after this.'],g=['short grunt|Hop!','short grunt|Ehh!','short grunt|Hah!','short grunt|Op-là!','short grunt|Ehi!','short grunt|Hup!'],G=['huge effort yell|Oooh-LAH!','huge effort yell|EHHH-ya!','huge effort yell|Hooo-PAH!','huge effort yell|Mmm-BAH!'],
 x=['singing, rising|Mooooonlob!','singing, rising|To the MOOOON!'],w=['delighted|Bellissimo! I mean me.','smug|Eccolo! Dessert is served.','breezy|Ah, so easy. So pretty.','smug|You may clap. I will wait.','proud|Not even a hair moved.','gracious|Grazie, grazie. No photos.'],l=['dramatic|Mamma mia. In my own club!','outraged|Impossible. The wind!','dignified|I let you have that one.','pleading|No, no, no, no, no!','suspicious|Somebody check that line.','heartbroken|Ahhh. My beautiful point.'],
 h=['slow belly laugh|Heh heh heh heh.','hearty laugh|Ohh-ho-ho-HO!'],p=['out of breath|Phew... mamma mia.','out of breath|I need a chair... and a fan.'],W=['satisfied|The kitchen is closed. Buonanotte!','smug|I win. Drinks are on somebody else.'],L=['dignified|You win. I will say I let you.','sulky, then proud|Fine. But my hair won.'],
 falls=['startled|Ehi!','worried|Oh no.','falling, yelling|Mamma miaaaa!'],sulk=['sulking|Hmph. Basta.','grumbling|Every time. Every single time.','fake crying|Waaah! My hair!']),
nova=dict(go=['to a stadium|Hello, everybody! You\'re welcome!','playful|Check, check. Is this on? It is now.'],g=['short grunt|Hah!','short grunt|Yah!','short grunt|Hey!','short grunt|Ah!','short grunt|Hup!','short grunt|Yeah!'],G=['huge effort yell|HEYYY-ah!','huge effort yell|YEAH-ah!','huge effort yell|Haaa-AH!','huge effort yell|WHOO!'],
 x=['singing, holding the note|Encoooore!','shouting to the crowd|One more time!'],w=['to the crowd|Thank you, goodnight!','thrilled|And the crowd goes wild!','singing|That\'s the hook, baby!','teasing|Again? Okay, encore!','vain|Did everybody get that?','cheering|Woo! Number one hit!'],l=['annoyed|Ugh! Seriously?','flat|Cut the music. Cut it.','breezy|That was the rehearsal.','confused|Who\'s booing? Oh. Me.','determined|Wrong key. Take two!','grudging|Rude. But good.'],
 h=['big stage laugh|Ah-ha-ha-HA!','giggling|Hee hee, oh my gosh.'],p=['out of breath|Whew! Water... water!','out of breath|This song is too long!'],W=['to a stadium|Thank you! I\'ll be here forever!','triumphant|Best show of the tour! Goodnight!'],L=['breezy|Okay. That was the opening act.','proud|You won. I was still the show.'],
 falls=['startled|Eek!','worried|Oh no, no.','falling, yelling|Not the faaaace!'],sulk=['sulking|Hmph! Whatever.','grumbling|I want a new racket. And a snack.','fake crying|Waaah! My show!']),
ace=dict(go=['excited|Systems good. Mostly good. Go!','excited|Okay! Nothing is on fire. Let\'s play!'],g=['short grunt|Hopp!','short grunt|Hah!','short grunt|Hej!','short grunt|Hup!','short grunt|Ta!','short grunt|Hoh!'],G=['huge effort yell|Hoooh-PAH!','huge effort yell|HEJ-yah!','huge effort yell|TAH!','huge effort yell|HAAAA!'],
 x=['strained, then shouting|Liiiift... OFF!','excited countdown|Three, two, ONE!'],w=['amazed|It worked? It worked!','triumphant|Yes! Science!','excited|Write that down! Write that down!','relieved|Direct hit! Nobody hurt!','thrilled|Ha! The math was right!','joyful|Ja! Perfect landing!'],l=['worried|Oj, oj, oj.','thoughtful|Interesting. Bad, but interesting.','sighs|Back to the notebook.','confused|That was not in the simulation.','upset|Nej, nej, nej!','sheepish|Small explosion. Very small.'],
 h=['high giggling|Hee hee hoo hoo!','giggling|Hehehe, whoops.'],p=['out of breath|Oj... I need more oxygen.','out of breath|Engines... overheating.'],W=['overjoyed|Mission complete! Nobody exploded!','overjoyed|It worked! All of it! Even me!'],L=['wistful|Mission failed. Beautifully.','bright|Excellent data. Terrible score.'],
 falls=['startled|Oj!','worried|Uh-oh. Tilting.','falling, yelling|Maydaaaay!'],sulk=['sulking|Hmph. Physics.','grumbling|Who designed this? Oh. Me.','fake crying|Waaah! My rocket!']),
hana=dict(go=['shy, happy|Um... hello! Let\'s have fun!|えっと... hello! Let\'s have fun!','nervous, cheerful|Please go easy! Or don\'t! Sorry!'],g=['short grunt|Ei!|えいっ!','short grunt|Yo!|よっ!','short grunt|Hai!|はいっ!','short grunt|Tou!|とうっ!','short grunt|Ya!|やっ!','short grunt|Sore!|それっ!'],G=['huge mighty shout|Haa!|はあっ!','huge mighty shout|Ei-yaa!|えいやあっ!','huge mighty shout|Sore!|それえっ!','huge mighty shout|Yaa!|やああっ!'],
 x=['playful, calling down a tunnel|Echo! Echo! Echo!','playful|Knock, knock!'],w=['overjoyed, then embarrassed|Yatta! Oh. Sorry!|やったー! Oh. Sorry!','thrilled|I did it! Did you see?','amazed|Wow! Was that me?','giggling|Hee hee! That was fun!','kind|Nice try! Really, really nice!','polite, proud|Two knocks. Thank you!'],l=['impressed|Oh! Good shot!','confused|Sorry! Wait, that was you!','cheerful|Ah, so close!','admiring|Wow, you\'re really good!','determined|Okay! I\'ll try harder!','puzzled|Oops! Where did it go?'],
 h=['giggling|Fufufu!|ふふふっ!','laughing brightly|Ha ha! That was silly!'],p=['cheerful|Phew! So fun!','impressed|You\'re so fast! Wow!'],W=['amazed, overjoyed|I won? I won! Thank you so much!','overjoyed|That was so fun! Let\'s play again!'],L=['sincere, happy|You were wonderful! Thank you!','laughing|I lost! But I had so much fun!'],
 falls=['startled|Wah!|わっ!','worried|Oh dear.','falling, yelling|Sorryyyyy!'],sulk=['pouting|Hmph. Sorry.','talking to her racket, kind|It\'s okay, racket. We\'ll try again.','fake crying|Waaah! So close!']),
dasi=dict(go=['bright|Five, six, seven, eight! Let\'s go!','teasing|Hello, hello! Try to keep up!'],g=['short grunt|Ha!|하!','short grunt|Yap!|얍!','short grunt|Hup!|헙!','short grunt|Eut!|읏!','short grunt|A!|아!','short grunt|Hey!'],G=['huge effort yell|Eu-cha!|으챠!','huge effort yell|I-yap!|이야압!','huge effort yell|Haat!|하아앗!','huge effort yell|Eu-sha!|으쌰!'],
 x=['shouting|From the TOP!','building to a shout|Five, six, seven, EIGHT!'],w=['thrilled|Assa! Too easy!|아싸! Too easy!','teasing|Daebak! Did you blink?|대박! Did you blink?','showy|And... pose!','proud|Right on the beat!','laughing|Ha! I rehearsed that one!','excited|One more time! I liked that!'],l=['groaning, then determined|Aigo! From the top!|아이고! From the top!','upset|No, no, no. I rehearsed this!','regrouping|Okay. Okay. Five, six...','arguing|That one doesn\'t count!','determined|Again! I said again!','annoyed|My foot was one count late!'],
 h=['bubbly laugh|Ahahaha!|아하하하하!','laughing too hard|Hee hee, wait, wait!'],p=['energetic|Hoo! Good cardio!','stubborn|More! I am not tired!'],W=['triumphant|Winner! Nine years of rehearsal!','thrilled|Assa! That\'s a wrap! Good work!|아싸! That\'s a wrap! Good work!'],L=['stubborn|You win. Tomorrow, five a.m. Again.','cheerful|Okay! Good show! Now, rematch!'],
 falls=['startled|Eomma!|엄마야!','worried|Uh-oh. Uh-oh!','falling, yelling|Aigoooo!|아이고오오오!'],sulk=['sulking|Hmph! Again.','grumbling|Left foot. It\'s always the left foot.','fake crying|Waaah! My count!']))
SLEEPY=['huge yawn|Yaaaawn.','confused|Huh?','thinking|Hmmmm.']
# ---------- how each rival greets each player at the start of a match: HI[rival][you]
HI=dict(
chip=dict(lobbo='pleading|Lobbo! No lobs today, okay? Please?',nova='thrilled|Nova! Big fan. Loud fan!',ace='curious|Ace! Did the rocket come down yet?',hana='warm|Miko! Don\'t say sorry. Not even once.',dasi='proud|Kay! I stretched and everything!'),
lobbo=dict(chip='sly|Chip! Come to the net. I insist.',nova='gracious|Nova! Your usual table. The sideline.',ace='worried|Ace! Please, nothing that explodes.',hana='charmed|Miko! So polite. I will lob you politely.',dasi='calm|Kay! Slow down. It is only tennis.'),
nova=dict(chip='amused|Chip! You wore the sunburn again.',lobbo='teasing|Lobbo! Love the hair. Mine\'s better.',ace='warning|Ace! Do not blow up my stage.',hana='cheerful|Miko! Louder, honey! Back row can\'t hear!',dasi='challenging|Kay! Cute routine. Watch mine.'),
ace=dict(chip='proud|Chip! I predicted you. You run forward.',lobbo='amazed|Lobbo! Your last lob is still in orbit!',nova='cheerful|Nova! I brought ear protection!',hana='curious|Miko! How are you so quiet?',dasi='excited|Kay! Five, six, seven, blast-off!'),
hana=dict(chip='caring|Hello, Chip! Did you wear sunscreen?',lobbo='polite, amazed|Hello, Lobbo! Your hair is so tall!',nova='starstruck|Hello, Nova! I know all your songs!',ace='caring|Hello, Ace! Is the rocket okay?',dasi='happy|Hello, Kay! I practiced, too! A little!'),
dasi=dict(chip='bossy|Chip! Wake up! It\'s already five a.m.!',lobbo='teasing|Lobbo! Nice hair! Now run!',nova='challenging|Nova! One encore? I do nine thousand!',ace='teasing|Ace! Your countdown is off the beat!',hana='friendly, fierce|Miko! Hwaiting! But I win, okay?|Miko! 화이팅! But I win, okay?'))
# ---------- for the social videos
AD=dict(
chip=['sunny|I\'m Chip Chargewell, and I am coming to the net!','curious|Where would you hit this ball?','grinning|Think you can beat me, dude? It\'s free!','warm|Win with your brain. Then dance about it!','big finish|Swing Theory Tennis!','thrilled|Now on the App Store!'],
lobbo=['charming|I am Lobbo Topspinelli. You may applaud.','sly|Tell me, where would you hit this ball?','teasing|You want to beat me? Please. It is free.','smooth|Win with your brain. Then dance about it.','grand|Swing Theory Tennis!','gracious|Now on the App Store. Prego!'],
nova=['to a stadium|I\'m Nova Encore! Yes, that Nova Encore!','playful|Okay, where do you hit this one?','daring|Think you can beat me? It\'s free. Cute.','confident|Win with your brain. Then dance about it!','singing|Swing Theory Tennis!','thrilled|Now on the App Store!'],
ace=['proud|I\'m Ace Launchpad. Rocket sixty-two is almost ready!','curious|Quick question. Where do you hit this ball?','excited|Can you beat me? It\'s free! For science!','excited|Win with your brain. Then dance about it!','countdown, big finish|Swing Theory Tennis!','thrilled|We have launched! On the App Store!'],
hana=['shy, happy|Hello! I\'m Miko Rally. Nice to meet you!','curious|Um, where would you hit this ball?','hopeful|Would you like to play me? It\'s free!','cheerful|Win with your brain! Then dance about it!','cheerful|Swing Theory Tennis!','thrilled|We\'re on the App Store! Wow!'],
dasi=['bright|I am Kay Popp! Remember the name! Two P\'s!','quick, teasing|Fast! Where do you hit this ball?','challenging|You want to beat me? It\'s free! Try!','energetic|Win with your brain! Then dance about it!','big finish|Swing Theory Tennis!','thrilled|Now on the App Store! Daebak!|Now on the App Store! 대박!'])
ACC={'dasi':'[Korean accent] '}                     # keeps her accent strong in English
def cut(s):
    p=s.split('|');assert len(p) in(2,3),s;return p[0],p[1],p[-1]
def say(w,s,plain=0):
    h,_,t=cut(s);return ('' if plain else ACC.get(w,'') if any('a'<=c.lower()<='z' for c in t) else '')+f'[{h}] {t}'
def build():
    R=os.path.dirname(os.path.abspath(__file__));V=json.load(open(R+'/eleven.json'));cap={};B={k:rows(v) for k,v in BENCH.items()}
    for w in W:
        T=TALK[w];L={k:[say(w,s,k in'gG') for s in T[k]] for k in T};L['sleepy']=[say(w,s,1) for s in SLEEPY]
        for v in W:
            if v!=w:L['hi_'+v]=[say(w,HI[w][v])]
        for k in B:L['b_'+k]=[say(w,r[w]) for r in B[k]]
        L['ad']=[say(w,s) for s in AD[w]];V[w]['lines']=L
    V.pop('all',None);json.dump(V,open(R+'/eleven.json','w'),ensure_ascii=False,indent=1)
    cap={k:[[cut(r[w])[1] for w in W] for r in B[k]] for k in B};json.dump(cap,open(os.path.dirname(os.path.dirname(R))+'/game/lines.json','w'),ensure_ascii=False,separators=(',',':'))
    return V,B
if __name__=='__main__':
    V,B=build();n=lambda k0:sum(len(t) for w in W for k,x in V[w]['lines'].items() if k.startswith(k0) for t in x);tot=0
    print('clips',sum(len(x) for w in W for x in V[w]['lines'].values()),'| breaks',n('b_'),'hello',n('hi_'),'marketing',n('ad'),'| everything',sum(len(t) for w in W for x in V[w]['lines'].values() for t in x),'credits')
    print('scenes',{k:len(v) for k,v in B.items()})
    LIM=dict(banana=(2.2,2.55,2.5),pasta=(2.5,2.6,2.6),nap=(3.6,1.4,1.5),gum=(3.6,3.3,1.7),duck=(2.4,2.2,2.7),juggle=(2.3,3.2,1.8),cards=(2.1,2.6,2.9),tea=(2.5,2.3,2.7),scarf=(2.5,2.7,2.7),birds=(2.0,2.0,3.5),fishing=(3.7,1.9,2.3),cone=(3.8,1.9,2.1),bee=(2.8,2.5,2.7),selfie=(2.4,3.1,2.0),dance=(4.0,3.5))
    for k in B:
        for i,r in enumerate(B[k]):
            for w in W:
                t=cut(r[w])[1]
                if len(t)/LIM[k][i]>17.5:print('  tight',k,i,w,len(t),t)
