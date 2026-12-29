// All quiz content for Nytårsjagten 2026. Every 2026 fact is sourced in docs/SOURCES.md.
// Text shape: { da, en }. `correct` is the index (0-3) of the right option.

export const POSTS = [
  {
    id: 1,
    letter: "T",
    name: { da: "Nedtællingen begynder ved søen", en: "The countdown begins by the lake" },
    place: {
      da: "Følg grusvejen Ellevej ned mod Bølling Sø. Stop på land, hvor træbroen begynder.",
      en: "Follow the gravel road Ellevej down towards the lake, Bølling Sø. Stop on land, where the wooden pier begins.",
    },
    intro: {
      da: "Velkommen til årets sidste eventyr, med hele søen foran jer! Børn holder en voksen i hånden på broen, og ingen går ud på isen, heller ikke selv om den ser tyk ud.",
      en: "Welcome to the last adventure of the year, with the whole lake in front of you! Children hold a grown-up's hand on the pier, and nobody steps onto the ice, even if it looks thick.",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "Maskotterne ved vinter-OL i Italien hed Tina og Milo. Hvilket dyr var de?",
          en: "The mascots at the Winter Olympics in Italy were called Tina and Milo. What animal were they?",
        },
        options: [
          { da: "Pingviner", en: "Penguins" },
          { da: "Isbjørne", en: "Polar bears" },
          { da: "Lækatte (hermeliner)", en: "Stoats" },
          { da: "Elge på rulleskøjter", en: "Moose on roller skates" },
        ],
        correct: 2,
        fact: {
          da: "Navnene kommer fra værtsbyerne: Tina fra Cortina og Milo fra Milano.",
          en: "Their names come from the host cities: Tina from Cortina and Milo from Milano.",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "Danmarks håndboldherrer blev europamestre i 2026. Hvem slog de i finalen?",
          en: "Denmark's men became European handball champions in 2026. Who did they beat in the final?",
        },
        options: [
          { da: "Tyskland", en: "Germany" },
          { da: "Kroatien", en: "Croatia" },
          { da: "Frankrig", en: "France" },
          { da: "Sverige", en: "Sweden" },
        ],
        correct: 0,
        fact: {
          da: "Danmark vandt 34-27 i Herning, og det var det første EM-guld i 14 år.",
          en: "Denmark won 34-27 in Herning, their first European title in 14 years.",
        },
      },
      {
        type: "dare",
        title: { da: "Tæl ned ud over søen", en: "Count down across the lake" },
        text: {
          da: "Bliv på land, hvor broen begynder. Stå helt stille side om side med hinanden i hånden, og kig ud over søen. Tæl så ned i kor.\nDansk: ti, ni, otte, syv, seks, fem, fire, tre, to, en!\nEngelsk: ten, nine, eight, seven, six, five, four, three, two, one!\nItaliensk: dieci, nove, otto, sette, sei, cinque, quattro, tre, due, uno!\nSlut af med et kæmpe hurra ud over vandet, og lyt efter, om søen svarer.",
          en: "Stay on land, where the pier begins. Stand quite still, side by side and hand in hand, and look out over the lake. Then count down together.\nDanish: ti, ni, otte, syv, seks, fem, fire, tre, to, en!\nEnglish: ten, nine, eight, seven, six, five, four, three, two, one!\nItalian: dieci, nove, otto, sette, sei, cinque, quattro, tre, due, uno!\nFinish with one giant cheer across the water, and listen to hear if the lake answers.",
        },
        seconds: 20,
      },
      {
        type: "game",
        game: "stopclock",
        title: { da: "Ti sekunder i hovedet", en: "Ten seconds in your head" },
        text: {
          da: "Bliv stående, og tæl uden ur. Tryk stop, når I tror, der er gået præcis ti sekunder.",
          en: "Stay where you are and count without a clock. Press stop when you think exactly ten seconds have passed.",
        },
        config: { target: 10, tolerance: 1.0, rounds: 1 },
      },
    ],
  },
  {
    id: 2,
    letter: "I",
    name: { da: "Årets ord", en: "Word of the year" },
    place: {
      da: "Gå til den grønne plæne i landsbyen, og find bordet med bænkene.",
      en: "Walk to the village green and find the picnic table.",
    },
    intro: {
      da: "Et helt år er fyldt med ord, sange og historier. Hvor godt har I lyttet efter?",
      en: "A whole year is full of words, songs and stories. How well have you been listening?",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "I filmen Toy Story 5 får legetøjet en ny rival på børneværelset. Hvad er det?",
          en: "In the film Toy Story 5, the toys get a new rival in the bedroom. What is it?",
        },
        options: [
          { da: "En sulten robotstøvsuger", en: "A hungry robot vacuum cleaner" },
          { da: "En tablet", en: "A tablet" },
          { da: "En kat med briller", en: "A cat with glasses" },
          { da: "En sur sok", en: "A grumpy sock" },
        ],
        correct: 1,
        fact: {
          da: "Tabletten hedder Lilypad og ligner en frø.",
          en: "The tablet is called Lilypad, and it looks like a frog.",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "Hvilket ord blev kåret til årets ord i Danmark i 2026?",
          en: "Which word was chosen as Denmark's Word of the Year 2026?",
        },
        options: [
          { da: "Staldblind", en: "Staldblind (blind to the mess in your own barn)" },
          { da: "Problemulv", en: "Problemulv (problem wolf)" },
          { da: "Datalæk", en: "Datalæk (data leak)" },
          { da: "Menneskeskabt", en: "Menneskeskabt (made by humans)" },
        ],
        correct: 3,
        fact: {
          da: "Når computere kan skrive og tegne, er det rart at kunne sige, at noget er lavet af et menneske.",
          en: "Now that computers can write and draw, it is nice to be able to say that a person made something.",
        },
      },
      {
        type: "quiz",
        audience: "all",
        question: {
          da: "Sangen \"Bangaranga\" vandt Eurovision i 2026. Hvilket land kom den fra?",
          en: "The song \"Bangaranga\" won Eurovision in 2026. Which country was it from?",
        },
        options: [
          { da: "Bulgarien", en: "Bulgaria" },
          { da: "Finland", en: "Finland" },
          { da: "Italien", en: "Italy" },
          { da: "Rumænien", en: "Romania" },
        ],
        correct: 0,
        fact: {
          da: "Det var Bulgariens første sejr nogensinde. Italien blev nummer fem, og Danmark blev nummer syv.",
          en: "It was Bulgaria's first win ever. Italy came fifth, and Denmark came seventh.",
        },
      },
      {
        type: "game",
        game: "hangman",
        title: { da: "Gæt ordet", en: "Guess the word" },
        text: {
          da: "Gæt ét bogstav ad gangen. Skiftes til at vælge, og hjælp hinanden.",
          en: "Guess one letter at a time. Take turns choosing, and help each other.",
        },
        config: {
          maxWrong: 7,
          words: {
            da: [
              { word: "FYRVÆRKERI", hint: "Det lyser himlen op og siger brag ved midnat." },
              { word: "KRANSEKAGE", hint: "Sød nytårsspise med marcipan og hvid glasur." },
              { word: "NEDTÆLLING", hint: "Ti, ni, otte, syv ... hvad er vi i gang med?" },
              { word: "KONFETTI", hint: "Små farvede stykker papir, der sidder i håret hele januar." },
              { word: "HÅNDBOLD", hint: "I denne sport blev Danmarks herrer europamestre i 2026." },
              { word: "ASTRONAUT", hint: "Et job, hvor man svæver på arbejde. Fire af dem fløj rundt om Månen i 2026." },
              { word: "NYTÅRSTALE", hint: "Kongen holder den klokken 18 den 31. december." },
              { word: "CHAMPAGNE", hint: "De voksnes bobler, når klokken slår tolv." },
              { word: "MÅNEREJSE", hint: "Den længste udflugt, nogen var på i 2026." },
              { word: "RAKET", hint: "Den suser til vejrs, både nytårsaften og ude i rummet." },
            ],
            en: [
              { word: "FIREWORKS", hint: "They light up the sky and go bang at midnight." },
              { word: "COUNTDOWN", hint: "Ten, nine, eight, seven ... what are we doing?" },
              { word: "MIDNIGHT", hint: "The moment when the old year becomes the new one." },
              { word: "CONFETTI", hint: "Tiny bits of coloured paper that stay in your hair all January." },
              { word: "ECLIPSE", hint: "In 2026 the Moon slid in front of the Sun. What is that called?" },
              { word: "ASTRONAUT", hint: "Someone who floats at work. Four of them flew around the Moon in 2026." },
              { word: "CHAMPAGNE", hint: "Bubbles for the grown-ups when the clock strikes twelve." },
              { word: "SPARKLER", hint: "A little stick you hold in your hand while it throws out tiny stars." },
              { word: "OLYMPICS", hint: "Italy hosted the winter edition of this big sports event in 2026." },
              { word: "RESOLUTION", hint: "A promise you make on 1 January and forget by the 14th." },
            ],
          },
        },
      },
    ],
  },
  {
    id: 3,
    letter: "V",
    name: { da: "Fyrværkeri-dirigenten", en: "The fireworks conductor" },
    place: {
      da: "Find indgangen til skoven, hvor stien går ind mellem træerne.",
      en: "Find the entrance to the forest, where the path leads in among the trees.",
    },
    intro: {
      da: "Skoven er jeres koncertsal i aften. Gør jer klar til lys, lyd og fuld fart på.",
      en: "Tonight the forest is your concert hall. Get ready for lights, sounds and a fast finish.",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "Sangen \"Golden\" vandt en Oscar i 2026. Hvilken film er den fra?",
          en: "The song \"Golden\" won an Oscar in 2026. Which film is it from?",
        },
        options: [
          { da: "Minions", en: "Minions" },
          { da: "Frost 2", en: "Frozen 2" },
          { da: "Paddington i Peru", en: "Paddington in Peru" },
          { da: "KPop Demon Hunters", en: "KPop Demon Hunters" },
        ],
        correct: 3,
        fact: {
          da: "Det var den første K-pop-sang, der vandt en Oscar. Syng den endelig, hvis I kan den!",
          en: "It was the first K-pop song ever to win an Oscar. Go on, sing it if you know it!",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "Formel 1 fik i 2026 sin yngste verdensmester nogensinde. Hvem?",
          en: "In 2026 Formula 1 got its youngest world champion ever. Who?",
        },
        options: [
          { da: "Oscar Piastri", en: "Oscar Piastri" },
          { da: "Kimi Antonelli", en: "Kimi Antonelli" },
          { da: "Max Verstappen", en: "Max Verstappen" },
          { da: "Lando Norris", en: "Lando Norris" },
        ],
        correct: 1,
        fact: {
          da: "Han var kun 20 år og blev den første italienske verdensmester siden 1953.",
          en: "He was only 20, and he became the first Italian champion since 1953.",
        },
      },
      {
        type: "dare",
        title: { da: "Menneskeligt fyrværkeri", en: "Human fireworks" },
        text: {
          da: "Bliv stående, hvor I er, med lidt luft imellem jer. Gå ned i knæ, og hvæs som en lunte: \"Tsssss!\" Rejs jer langsomt med et langt \"Fiuuuuu!\" Stræk armene op, og råb \"BANG!\" Lad til sidst fingrene drysse ned som gnister. Tag det tre gange, og gør det vildere hver gang.",
          en: "Stay where you are, with a little space between you. Bend your knees and hiss like a fuse: \"Tssssss!\" Rise slowly with a long \"Wheeeee!\" Stretch your arms up and shout \"BANG!\" Then let your fingers drift down like sparks. Do it three times, wilder each time.",
        },
        seconds: 20,
      },
      {
        type: "game",
        game: "simon",
        title: { da: "Dirigér fyrværkeriet", en: "Conduct the fireworks" },
        text: {
          da: "Se og lyt efter rækkefølgen. Gentag den bagefter, og husk på den sammen.",
          en: "Watch and listen to the pattern. Then repeat it, and remember it together.",
        },
        config: { lengths: [3, 4, 5] },
      },
    ],
  },
  {
    id: 4,
    letter: "O",
    name: { da: "Årets kodelås", en: "The code lock of the year" },
    place: {
      da: "Følg stien til lysningen i skoven, og stop dér, hvor den slår et sving.",
      en: "Follow the path to the forest clearing and stop where it bends.",
    },
    intro: {
      da: "Året har gemt sig bag en lås med fire tal. Både børn og voksne skal bruges for at få den op.",
      en: "The year is hiding behind a lock with four numbers. It takes both children and grown-ups to open it.",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "Under et skiløb ved vinter-OL kom en uventet deltager løbende over målstregen. Hvem var det?",
          en: "During a ski race at the Winter Olympics, a surprise guest ran across the finish line. Who was it?",
        },
        options: [
          { da: "En hund", en: "A dog" },
          { da: "En ged", en: "A goat" },
          { da: "Et rensdyr", en: "A reindeer" },
          { da: "En pizzabager", en: "A pizza chef" },
        ],
        correct: 0,
        fact: {
          da: "Hunden hed Nazgul, og målkameraet nåede at tage et flot billede af den.",
          en: "The dog was called Nazgul, and the finish-line camera even took its picture.",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "I 2026 åbnede en ny, stor bro mellem Sjælland og Falster. Hvad hedder den officielt?",
          en: "In 2026 a big new bridge opened between the Danish islands of Zealand and Falster. What is its official name?",
        },
        options: [
          { da: "Kong Frederik X's Bro", en: "King Frederik X's Bridge" },
          { da: "Sydhavsbroen", en: "The South Sea Bridge" },
          { da: "Dronning Margrethe II's Bro", en: "Queen Margrethe II's Bridge" },
          { da: "Femernbroen", en: "The Fehmarn Bridge" },
        ],
        correct: 2,
        fact: {
          da: "De fleste kalder den bare Storstrømsbroen, ligesom den gamle bro, den afløser.",
          en: "Most people simply call it the Storstrøm Bridge, just like the old one it replaces.",
        },
      },
      {
        type: "quiz",
        audience: "all",
        question: {
          da: "Danmark fik ny varmerekord i 2026. Hvor varmt blev der?",
          en: "Denmark set a new heat record in 2026. How hot did it get?",
        },
        options: [
          { da: "35 grader", en: "35 °C" },
          { da: "37 grader", en: "37 °C" },
          { da: "39 grader", en: "39 °C" },
          { da: "41 grader", en: "41 °C" },
        ],
        correct: 1,
        fact: {
          da: "Den gamle rekord på 36,4 grader havde holdt siden 1975. Tænk på det, hvis I fryser nu!",
          en: "The old record of 36.4 °C had stood since 1975. Think of that if you are cold right now!",
        },
      },
      {
        type: "game",
        game: "codelock",
        title: { da: "Knæk koden", en: "Crack the code" },
        text: {
          da: "Hvert spørgsmål giver ét tal. Sæt de fire tal i rækkefølge, og åbn låsen.",
          en: "Each question gives you one number. Put the four numbers in order and open the lock.",
        },
        config: {
          clues: [
            {
              audience: "kids",
              text: { da: "Hvor mange ben har en edderkop?", en: "How many legs does a spider have?" },
              answer: 8,
            },
            {
              audience: "adults",
              text: {
                da: "Hvor mange lande var sammen om at være vært for fodbold-VM for mænd i 2026?",
                en: "How many countries hosted the men's football World Cup together in 2026?",
              },
              answer: 3,
            },
            {
              audience: "kids",
              text: {
                da: "Ved midnat får vi et nyt årstal. Hvad er det sidste ciffer i det?",
                en: "At midnight we get a new year. What is the last digit of its number?",
              },
              answer: 7,
            },
            {
              audience: "adults",
              text: {
                da: "Hvor mange guldmedaljer vandt den norske langrendsløber Johannes Klæbo ved vinter-OL i 2026?",
                en: "How many gold medals did the Norwegian cross-country skier Johannes Klæbo win at the 2026 Winter Olympics?",
              },
              answer: 6,
            },
          ],
          hint: {
            da: "Edderkoppen har fire ben på hver side. VM blev spillet i hele Nordamerika, fra Canada i nord til Mexico i syd. Klæbo vandt alle sine løb, og tallet er ét mindre end det nye års sidste ciffer.",
            en: "The spider has four legs on each side. The World Cup was played across North America, from Canada in the north to Mexico in the south. Klæbo won every race he entered, and the number is one less than the last digit of the new year.",
          },
        },
      },
    ],
  },
  {
    id: 5,
    letter: "L",
    name: { da: "Hold sammen", en: "Hold together" },
    place: {
      da: "Gå ad skovvejen til det sted, hvor I er dybest inde i skoven.",
      en: "Take the forest track to the spot where you are deepest in the forest.",
    },
    intro: {
      da: "Længere væk fra stuen kommer I ikke i aften. Her gælder det om at være et hold.",
      en: "This is as far from the cosy living room as you will get tonight. Out here, you are a team.",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "Astronauter fløj rundt om Månen i 2026. Hvad gik i stykker på rumskibet, kort efter at de var lettet?",
          en: "Astronauts flew around the Moon in 2026. What broke on the spaceship soon after they took off?",
        },
        options: [
          { da: "Dørklokken", en: "The doorbell" },
          { da: "Pizzaovnen", en: "The pizza oven" },
          { da: "Toilettet", en: "The toilet" },
          { da: "Karaokemaskinen", en: "The karaoke machine" },
        ],
        correct: 2,
        fact: {
          da: "Heldigvis fik de det til at virke igen efter nogle timer. Puha!",
          en: "Luckily, they got it working again after a few hours. Phew!",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "Besætningen på Artemis II kom længere væk fra Jorden end nogen før dem. Hvilken rumfærd havde den gamle rekord?",
          en: "The Artemis II crew travelled farther from Earth than anyone before them. Which mission held the old record?",
        },
        options: [
          { da: "Apollo 8, den første tur rundt om Månen", en: "Apollo 8, the first trip around the Moon" },
          { da: "Apollo 11, den første månelanding", en: "Apollo 11, the first Moon landing" },
          { da: "Apollo 17, den sidste månelanding", en: "Apollo 17, the last Moon landing" },
          { da: "Apollo 13, turen hvor alt gik galt", en: "Apollo 13, the one where everything went wrong" },
        ],
        correct: 3,
        fact: {
          da: "Artemis II nåede cirka 406.770 kilometer væk. Det svarer til ti gange rundt om Jorden.",
          en: "Artemis II got about 406,770 kilometres away. That is like going around the Earth ten times.",
        },
      },
      {
        type: "dare",
        title: { da: "Skovens stilleste øjeblik", en: "The quietest moment in the forest" },
        text: {
          da: "Stil jer tæt sammen, og vær helt stille, mens I langsomt tæller til ti inde i hovedet. Hvad kan I høre? Bagefter siger alle på skift én god ting, de vil huske fra 2026. Slut af med en fælles high five.",
          en: "Stand close together and stay completely silent while you slowly count to ten in your head. What can you hear? Then take turns naming one good thing you will remember from 2026. Finish with a group high five.",
        },
        seconds: 60,
      },
      {
        type: "game",
        game: "holdtogether",
        title: { da: "Alle hænder på", en: "All hands on" },
        text: {
          da: "Tag handskerne af et øjeblik, og hold hver jeres felt nede på samme tid. Slip ikke, før tiden er gået!",
          en: "Take your gloves off for a moment, and each hold down a pad at the same time. Don't let go until time is up!",
        },
        config: { pads: 4, seconds: 10, rounds: 3 },
      },
    ],
  },
  {
    id: 6,
    letter: "I",
    name: { da: "Året på en snor", en: "The year on a string" },
    place: {
      da: "Gå til skovbrynet, hvor træerne slipper op, og himlen bliver stor igen.",
      en: "Walk to the forest edge, where the trees end and the sky opens up again.",
    },
    intro: {
      da: "I er ude af skoven, og det er 2026 også næsten. Nu skal året hænges op i den rigtige rækkefølge.",
      en: "You are out of the woods, and 2026 nearly is too. Now hang the year up in the right order.",
    },
    stages: [
      {
        type: "quiz",
        audience: "kids",
        question: {
          da: "Abeungen Punch fra en zoo i Japan blev kendt i hele verden. Hvad slæbte han rundt på?",
          en: "Punch, a baby monkey from a zoo in Japan, became famous all over the world. What did he carry around?",
        },
        options: [
          { da: "En badeand", en: "A rubber duck" },
          { da: "En orangutang af plys", en: "A cuddly toy orangutan" },
          { da: "En lyserød paraply", en: "A pink umbrella" },
          { da: "En kæmpestor banan", en: "A gigantic banana" },
        ],
        correct: 1,
        fact: {
          da: "Bamsen kom fra IKEA og blev udsolgt flere steder i verden.",
          en: "The toy came from IKEA, and it sold out in several countries.",
        },
      },
      {
        type: "quiz",
        audience: "adults",
        question: {
          da: "Verdens højeste kirke fik i 2026 sat toppen på sit højeste tårn. Hvilken kirke er det?",
          en: "In 2026 the world's tallest church got the final piece on top of its highest tower. Which church is it?",
        },
        options: [
          { da: "Sagrada Família i Barcelona", en: "Sagrada Família in Barcelona" },
          { da: "Domkirken i Milano", en: "Milan Cathedral" },
          { da: "Peterskirken i Rom", en: "St Peter's Basilica in Rome" },
          { da: "Domkirken i Köln", en: "Cologne Cathedral" },
        ],
        correct: 0,
        fact: {
          da: "Tårnet er 172,5 meter højt, og byggeriet af kirken begyndte helt tilbage i 1882.",
          en: "The tower is 172.5 metres tall, and work on the church began all the way back in 1882.",
        },
      },
      {
        type: "quiz",
        audience: "all",
        question: {
          da: "Jonas Vingegaard vandt cykelløbet Giro d'Italia i 2026. Hvilken farve har vinderens trøje?",
          en: "Jonas Vingegaard won the Giro d'Italia bike race in 2026. What colour is the winner's jersey?",
        },
        options: [
          { da: "Gul", en: "Yellow" },
          { da: "Grøn", en: "Green" },
          { da: "Hvid med røde prikker", en: "White with red dots" },
          { da: "Lyserød", en: "Pink" },
        ],
        correct: 3,
        fact: {
          da: "Med sejren blev han kun den ottende rytter i historien, der har vundet alle tre store etapeløb.",
          en: "The win made him only the eighth man in history to win all three of cycling's Grand Tours.",
        },
      },
      {
        type: "game",
        game: "timeline",
        title: { da: "Hæng året op", en: "Hang up the year" },
        text: {
          da: "Hvad skete først, og hvad skete sidst? Sæt de fem begivenheder i rækkefølge.",
          en: "What happened first, and what happened last? Put the five events in order.",
        },
        config: {
          events: [
            {
              text: {
                da: "Danmarks håndboldherrer vinder EM-guld på hjemmebane",
                en: "Denmark's men win European handball gold on home ground",
              },
              date: "2026-02-01",
              when: { da: "1. februar", en: "1 February" },
            },
            {
              text: {
                da: "Astronauterne på Artemis II letter mod Månen",
                en: "The Artemis II astronauts lift off for the Moon",
              },
              date: "2026-04-01",
              when: { da: "1. april", en: "1 April" },
            },
            {
              text: {
                da: "Danmark får den varmeste dag, der nogensinde er målt i landet",
                en: "Denmark has the hottest day ever measured in the country",
              },
              date: "2026-06-27",
              when: { da: "27. juni", en: "27 June" },
            },
            {
              text: {
                da: "Vi kigger på solformørkelse med specielle briller",
                en: "We watch the solar eclipse through special glasses",
              },
              date: "2026-08-12",
              when: { da: "12. august", en: "12 August" },
            },
            {
              text: {
                da: "Computerspillet GTA VI udkommer efter 13 års ventetid",
                en: "The video game GTA VI comes out after a 13-year wait",
              },
              date: "2026-11-19",
              when: { da: "19. november", en: "19 November" },
            },
          ],
        },
      },
    ],
  },
];

// Swapped in after two wrong answers.
export const RESERVE = {
  kids: [
    {
      type: "quiz",
      audience: "kids",
      question: {
        da: "Hvilket land blev verdensmester i fodbold for mænd i 2026?",
        en: "Which country won the men's football World Cup in 2026?",
      },
      options: [
        { da: "Argentina", en: "Argentina" },
        { da: "England", en: "England" },
        { da: "Spanien", en: "Spain" },
        { da: "Norge", en: "Norway" },
      ],
      correct: 2,
      fact: {
        da: "Spanien vandt finalen 1-0 over Argentina efter forlænget spilletid.",
        en: "Spain beat Argentina 1-0 in the final after extra time.",
      },
    },
    {
      type: "quiz",
      audience: "kids",
      question: {
        da: "Pokémon holdt stor fødselsdag i 2026. Hvor mange år fyldte Pokémon?",
        en: "Pokémon had a big birthday in 2026. How old did Pokémon turn?",
      },
      options: [
        { da: "30 år", en: "30" },
        { da: "50 år", en: "50" },
        { da: "75 år", en: "75" },
        { da: "100 år", en: "100" },
      ],
      correct: 0,
      fact: {
        da: "De første Pokémon-spil udkom i Japan i 1996, og de hed Red og Green.",
        en: "The first Pokémon games came out in Japan in 1996. They were called Red and Green.",
      },
    },
    {
      type: "quiz",
      audience: "kids",
      question: {
        da: "I november 2026 blev en elefantunge født i København Zoo. Hvor meget vejede den?",
        en: "In November 2026 a baby elephant was born at Copenhagen Zoo. How heavy was it?",
      },
      options: [
        { da: "Som en hamster", en: "As heavy as a hamster" },
        { da: "Som en kat", en: "As heavy as a cat" },
        { da: "Som en fyldt skoletaske", en: "As heavy as a full school bag" },
        { da: "Som en stor, voksen mand", en: "As heavy as a big, grown man" },
      ],
      correct: 3,
      fact: {
        da: "Den lille ny vejede næsten 100 kilo. Prøv lige at bære dén i seng!",
        en: "The little one weighed nearly 100 kilos. Try carrying that to bed!",
      },
    },
    {
      type: "quiz",
      audience: "kids",
      question: {
        da: "Hvem er med i The Super Mario Galaxy Movie fra 2026?",
        en: "Who appears in The Super Mario Galaxy Movie from 2026?",
      },
      options: [
        { da: "Pikachu", en: "Pikachu" },
        { da: "Yoshi", en: "Yoshi" },
        { da: "Shrek", en: "Shrek" },
        { da: "Peter Plys", en: "Winnie-the-Pooh" },
      ],
      correct: 1,
      fact: {
        da: "I filmen skal Mario og vennerne redde prinsesse Rosalina fra Bowser Jr.",
        en: "In the film, Mario and his friends must rescue Princess Rosalina from Bowser Jr.",
      },
    },
  ],
  adults: [
    {
      type: "quiz",
      audience: "adults",
      question: {
        da: "I 2026 vandt Danmark sin første medalje ved vinter-OL i 28 år. I hvilken sport?",
        en: "In 2026 Denmark won its first Winter Olympic medal in 28 years. In which sport?",
      },
      options: [
        { da: "Curling", en: "Curling" },
        { da: "Hurtigløb på skøjter", en: "Speed skating" },
        { da: "Skiskydning", en: "Biathlon" },
        { da: "Ishockey", en: "Ice hockey" },
      ],
      correct: 1,
      fact: {
        da: "Viktor Hald Thorup vandt sølv i massestart, og italieneren Andrea Giovannini tog bronze.",
        en: "Viktor Hald Thorup won silver in the mass start, and Italy's Andrea Giovannini took bronze.",
      },
    },
    {
      type: "quiz",
      audience: "adults",
      question: {
        da: "Hvilken klub blev i 2026 dansk mester i fodbold for herrer for første gang i 40 år?",
        en: "Which club won the Danish men's football league in 2026 for the first time in 40 years?",
      },
      options: [
        { da: "Brøndby", en: "Brøndby" },
        { da: "FC Midtjylland", en: "FC Midtjylland" },
        { da: "OB fra Odense", en: "OB from Odense" },
        { da: "AGF fra Aarhus", en: "AGF from Aarhus" },
      ],
      correct: 3,
      fact: {
        da: "AGF's forrige mesterskab var i 1986, så festen i Aarhus var ventet længe.",
        en: "AGF's last title was in 1986, so the party in Aarhus was long overdue.",
      },
    },
    {
      type: "quiz",
      audience: "adults",
      question: {
        da: "Prinsesse Isabella blev student i 2026. Hvem satte studenterhuen på hendes hoved?",
        en: "Denmark's Princess Isabella finished school in 2026. Who placed the traditional graduation cap on her head?",
      },
      options: [
        { da: "Kong Frederik", en: "King Frederik" },
        { da: "Dronning Margrethe", en: "Queen Margrethe" },
        { da: "Kronprins Christian", en: "Crown Prince Christian" },
        { da: "Dronning Mary", en: "Queen Mary" },
      ],
      correct: 2,
      fact: {
        da: "Det var altså storebror, der fik æren.",
        en: "So the honour went to her big brother.",
      },
    },
    {
      type: "quiz",
      audience: "adults",
      question: {
        da: "Hvem blev streamet allermest på Spotify på verdensplan i 2026?",
        en: "Who was the most streamed artist in the world on Spotify in 2026?",
      },
      options: [
        { da: "Bad Bunny", en: "Bad Bunny" },
        { da: "Taylor Swift", en: "Taylor Swift" },
        { da: "Drake", en: "Drake" },
        { da: "The Weeknd", en: "The Weeknd" },
      ],
      correct: 0,
      fact: {
        da: "Det var femte gang, han lå øverst, og det har ingen andre prøvet.",
        en: "It was his fifth time at the top, and nobody else has ever managed that.",
      },
    },
  ],
};

export const FINALE = {
  intro: {
    da: "I har samlet alle seks bogstaver! Byt rundt på dem, og find ordet, der åbner skatten. Det er det samme ord på dansk, engelsk og italiensk.",
    en: "You have collected all six letters! Move them around and find the word that opens the treasure. It is the same word in Danish, English and Italian.",
  },
  found: {
    da: "TIVOLI! I klarede det sammen, både store og små. Nu mangler I kun at finde skatten, og den er lige i nærheden.",
    en: "TIVOLI! You did it together, big and small. Now all that is left is to find the treasure, and it is very close by.",
  },
  toast: {
    da: "Skål for 2026, for skoven, for grinene og for hinanden. Godt nytår, happy New Year og buon anno!",
    en: "Here's to 2026, to the forest, to the laughs and to each other. Happy New Year, godt nytår and buon anno!",
  },
};
