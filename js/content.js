// ─────────────────────────────────────────────────────────────
//  ALL TEXT SHE WILL READ LIVES IN THIS FILE.
//  Fill in the empty "" slots. Any slot left empty falls back to
//  the soft default line in CONTENT_DEFAULTS at the bottom (or is
//  simply hidden if it has no default), so nothing ever breaks.
// ─────────────────────────────────────────────────────────────
window.CONTENT = {
  name: "Salma",                              // her name: shown as "Salma..." before "Happy Birthday"

  s0: { line: "" },                           // under "Hello!"
  s1: { text: "", caption: "" },              // Mimas APOD text, and the caption on the back of the picture
  s2: { text1: "", text2: "", text3: "" },    // one star / full sky / (optional) hidden-by-the-Sun line

  // The 8 Teapot stars, in tour order. Names are filled in; fact and message are yours.
  stars: [
    { id: "alnasl",       name: "Alnasl",                     fact: "",
      message: "This star is the tip of the archer's arrow. It reminds me of you: always aiming at something, always trying your best. I don't know exactly where you're going, but I've seen how hard you try, and I believe you'll get there.\n\nI hope you know that you don't have to prove your worth to deserve a place beside others. You deserve to be appreciated, not just for what you accomplish, but simply for who you are.\n\nAnd whatever the outcome may be, I hope you never forget that the result has never been what makes you special. It's you." },
    { id: "kausMedia",    name: "Kaus Media",                 fact: "",
      message: "The light from this star left it 350 years ago, and somehow, it still made its way here.\n\nIt reminds me of you. I admire the way you notice little things that others often overlook, the details that most people simply pass by. There's something beautiful about the way you see the world.\n\nSome lights don't need to be close to be seen." },
    { id: "kausBorealis", name: "Kaus Borealis",              fact: "",
      message: "This is the closest of the eight stars, the one nearest to us.\n\nIt reminds me of the little things about you that I get to see up close. I find it cute how random you can be sometimes, especially when you say or do something completely unexpected with that innocent, serious expression of yours. I hope you never lose that side of yourself.\n\nSome of my favourite things about you are the smallest ones." },
    { id: "phi",          name: "Phi Sagittarii",             fact: "",
      message: "Phi Sagittarii is a calm blue-white star, quietly shining about 240 light-years away.\n\nIt reminds me of the gentler side of you. There's something about the way you carry yourself, something quiet that doesn't need much attention to be appreciated.\n\nI find it lovely to see you in those moments when you're not trying to impress anyone, when you're simply being yourself. There's a certain charm in that, something I hope you never feel the need to change.\n\nSome things are beautiful precisely because they don't ask to be noticed." },
    { id: "nunki",        name: "Nunki",                      fact: "",
      message: "Nunki has one of the oldest star names still in use. People have been calling it by this name for thousands of years, and it has never stopped shining.\n\nIt reminds me of something about you that has always been true, for as long as I've known you: you always try your best, but you're also honest about what you can and cannot do. You never have to pretend to be capable of everything. I admire that sincerity in you.\n\nThings around you change, but that part of you never does.\n\nSome things don't need to change to stay beautiful." },
    { id: "tau",          name: "Tau Sagittarii",             fact: "",
      message: "Tau Sagittarii is a warm orange star, resting at the outer corner of the handle, the part you'd hold on to.\n\nIt reminds me of how friendly you are with people. I love how naturally you make room for others and make them feel they belong. There's something lovely in the way you are with those around you, and I hope you never lose that part of yourself.\n\nSome warmth reaches further than the one giving it will ever know." },
    { id: "ascella",      name: "Ascella",                    fact: "",
      message: "Ascella is a star in the handle of Sagittarius, shining quietly among its companions.\n\nIt reminds me of what I love about being around you. I tend to see things through reasons, possibilities, and what makes sense. But you seem to notice something different: how people feel, what they might be going through, and the things that aren't always easy to explain.\n\nI think there's something lovely about seeing the world through a different pair of eyes. Perhaps that's why even our little interactions mean something to me.\n\nSometimes, someone doesn't have to see the world the way you do to make you see it differently." },
    { id: "epsilon",      name: "Kaus Australis (Epsilon)",   fact: "",
      message: "Kaus Australis, also known as Epsilon Sagittarii, is the brightest star in Sagittarius. I'm not surprised it's your favorite, because you're the brightest too.\n\nSometimes I wonder if you realize how much you shine. I hope you never feel you have to prove it, or try harder just to be noticed.\n\nYou don't have to outshine anyone, at least not in my eyes. I've always thought there's something wonderful about you, even in the simplest moments, when you're just being yourself.\n\nHaha, maybe I'm a little biased, since I've fallen for you.\n\nBut I hope you learn to see yourself with a little more kindness, because there's already so much to love about you.\n\nSome stars don't need to prove they're the brightest. They simply are." }
  ],
  s3: { epsilonLine: "Remember the first star you saw? It was this one. It's yours.", zoomLine: "" },
  hiddenStar: { message: "You found it. This one isn't on any map, and it isn't part of the Teapot. I put it here just for the curious ones.\n\nOf course it was you who found it. You always notice what others miss." },

  // One planet per memory (3–5). Put the photos in assets/images/memories/.
  memories: [
    { title: "", story: "Haha, I hope I get to fill this section someday.", photo: "assets/images/memories/memory-1.jpg" },
    { title: "", story: "Haha, I hope I get to fill this section someday.", photo: "assets/images/memories/memory-2.jpg" },
    { title: "", story: "Haha, I hope I get to fill this section someday.", photo: "assets/images/memories/memory-3.jpg" }
  ],

  s5: { text: "", sgrLine: "" },

  apodBirth: {
    image: "assets/images/apod/2004-12-02.jpg",
    title: "Mimas, Rings, and Shadows",
    credit: "Cassini Imaging Team, SSI, JPL, ESA, NASA",
    date: "2004-12-02"
  },
  apodToday: { image: "assets/images/apod/2026-12-02.jpg", title: "The Curious Case of Abell 35", credit: "Aldo Zanetti", caption: "" },
  unlockAt: "2026-12-02T12:00:00+07:00",

  s6: { lockedText: "", text: "", birthdayLine: "" },
  s7: { letter: "I made you a sky because I couldn't find a gift big enough.\nEvery star in it was chosen with you in mind.\nHappy 22nd, Salma. I hope this year is gentle with you, and full of things that make you smile.\nNow, close your eyes and make a wish.", signature: "Garda", afterWish: "",
    envelopeLetter: "Salma, I hope you'll always be happy.\n\nI love your smile, our conversations, and every moment I get to spend with you. Even in the same time, the same place, and the same mind, we might still feel things differently. And that's okayy.\n\nSomeone once told me that being loved without having to earn it is the best feeling. My family gave me that. It feels like a vessel that's always full, no matter how much is poured out.\n\nAnd it's always been full in me. That's why I can try something, fail, and still be okay. I've never really felt insecure or low. I've always seen the world as something beautiful. I have that capacity.\n\nI want you to feel it too: the feeling of being loved without having to try. I know your family already gives you that. But don't you think it would be even better with more people around you who do that?\n\nAt the same time, I don't want this to feel like too much. I know you never asked for it.\n\nThere may come a time when you push me away, only because you don't want to hurt me more by letting me keep hoping. If that happens, I'll know it came from kindness. And that's exactly why I love you.\n\nNo, Salma, I'm not trying to make you fall for me. It's enough for me to have fallen for you.\n\nAnd if you truly feel that I'm being annoying, that's okay. That will be the moment I <u>stop</u>. Even if I don't want to, your comfort matters more to me. It always comes first. So if you're reading this, I want you to understand that. If you ever need help with something you think I can do, I will be there. And please, tell me if I'm ever wrong.\n\nOh, and there's a quote I once heard from someone else. She said: \"People come and go, and when they leave, it usually means their lesson in your life is complete.\" I hope that if one day it's my turn, or yours, it will be because of something good.\n\nI don't know what the future holds. I wrote this right after the final exams of our sixth semester.\n\nI know that being seen is one of the best feelings for you, so I'll make sure you feel it. Do you remember that night at 10 PM, after we studied (lain hati), when you said you wanted an \"achievement\"? That made me want to be a winner with you. And we were, haha.\n\nIf you ever forget something about yourself, I'll remember it for you. And if I ever forget, then call me a liar.\n\nWhen I saw you smile as you took the paper flower I made, I got chills. Those three hours of work felt worth it. The way you smiled, the way you wanted to know how I made it, it was beautiful. I think the best part wasn't that I could make a flower. It was that I could make you smile. That's when I decided to make this. It took me about a month.\n\nAnd I know why your account was once named \"Epsilon Sagittarii.\" It's the brightest star of your zodiac. I think it fits you perfectly, because you're a star in the dark. Not just any star, but the brightest.\n\nSo, Salma, I hope you feel happy on your 22nd birthday, December 2, 2004. Haha, the same \"02\" as mine.\n\nI hope you'll always be surrounded by kind people, bright smiles, and everything that makes you feel at ease.\n\nRemember, you'll always be someone's brightest star.",       // the letter inside the envelope (bottom-right after the wish). \n = new line, \n\n = new paragraph
    envelopeSignature: "Garda" },  // shown bottom-right on the paper. afterWish: shown after the shooting stars
  s8: { text: "", message: "Here's a flower for you, Salma. I hope you love it.\n\nThank you for ever existing in this world." },   // Scene 8, the Rosette. message: your last words at the very end, above "Send a star back"

  // continueRule: "free" (scroll on any time), "all" (open all 8 first), or a number like 3
  extras: { show22Stars: true, whatsappNumber: "6281294826907", whatsappMessage: "", continueRule: "free", passcode: "021204",
    notifyTopic: "sky-f2bd2aa4e50c" },  // ntfy.sh channel: you get a phone notification when she ticks "I've read it". Empty = off

  // The guide in the bottom-right corner: what she can do at each moment. Change freely.
  guide: {
    gate: "Type the six numbers to open your sky.",
    hello: "Tap Open when it appears.",
    start: "Scroll down slowly.",
    s1: "Tap the picture to turn it over, then keep scrolling.",
    s2: "Keep scrolling and watch the sky fill.",
    s3a: "Scroll to visit each star.",
    s3b: "Keep scrolling. Watch the stars join up.",
    s3c: "Tap any star to read its message. Scroll on when you're ready.",
    card: "Tap another one, or tap empty space to close.",
    s4: "Tap a planet to open a memory.",
    s5: "Keep scrolling into the heart of the galaxy. Tap Sagittarius A*.",
    s6: "Keep scrolling slowly.",
    s7: "Read, then tap Make a wish.",
    wished: "A letter arrived. Tap it to open.",
    letter: "Take your time. Tap Back to the sky when you're done.",
    read: "Keep scrolling. There's one more thing.",
    s8: "Tap Send a star back to tell me.",
  },

  // Small interface words (buttons, counters, credits). Change freely.
  ui: {
    open: "Open, Salma... read bottom right",
    loading: "The sky is loading",
    flipHint: "Tap the picture to turn it over",
    apodDate: "Astronomy Picture of the Day, 2 December 2004",
    starsCounter: "Stars",
    soundOn: "Sound on",
    soundOff: "Sound off",
    restart: "Restart",
    readIt: "I've read it",
    noWebgl: "This browser can't draw the 3D sky, so you're seeing a simpler one.",
    lightYears: "light-years from Earth",
    continueHint: "Open {n} stars to go on.",   // shown only if extras.continueRule asks for it
    openedCounter: "Stars opened",
    hiddenStar: "A faint star",
    sgrLabel: "Sagittarius A*",
    apodTodayDate: "Astronomy Picture of the Day, 2 December 2026",
    flipThenNow: "Tap to see the sky on the day you were born",
    arriving: "Today's sky is arriving any minute.",
    happyBirthday: "Happy Birthday",
    makeWish: "Make a wish",
    sendStarBack: "Send a star back",
    close: "Close",
    backToSky: "Back to the sky",
    gateTitle: "Enter the code",
    gateHint: "Six numbers. You know them.",
    catalogueCredit: "Star positions from the HYG Database by David Nash (astronexus), CC BY-SA 4.0.",
  }
};

// Soft default lines, shown only while the matching slot above is empty.
// These are the ideas from PLAN.md; replace the slots above with your own words.
window.CONTENT_DEFAULTS = {
  s1: {
    text: "On 2 December 2004, NASA chose this picture of the universe. I like to think the sky was showing off because you arrived.",
    caption: "Among all these stars, the one we look at longest is the smallest: a moon named Mimas. Even the smallest thing can be the center of the picture. You are that, to me. Photographed by Cassini, the day you were born. "
  },
  s2: { text1: "It started with one star.", text2: "Then the whole sky followed." },
  // Tour facts are Claude's drafts from the real star data. Messages are placeholders that
  // remind you of each star's theme: replace every one in `stars` above before sending.
  stars: [
    // 1. Alnasl
    { fact: "Its name means “the point”: the tip of the archer's arrow, aimed at Antares, the heart of the Scorpion.",
      message: "(Write this star's message in content.js. Theme: her ambition and goals.)" },
    // 2. Kaus Media
    { fact: "“The middle of the bow.” A deep orange giant, and the farthest of the eight. The light you see left it about 350 years ago.In this star lives a guided gaze, its iris shaped to see what others miss.",
      message: "(Write this star's message in content.js. Theme: something I admire from a distance.)" },
    // 3. Kaus Borealis
    { fact: "“The northern part of the bow.” The closest of the eight, sitting at the tip of the Teapot's lid.",
      message: "(Write this star's message in content.js. Theme: something small and close I notice about her.)" },
    // 4. Phi Sagittarii
    { fact: "A calm blue-white giant, quietly holding the place where the handle meets the body.",
      message: "(Write this star's message in content.js. Theme: something gentle or quiet about her.)" },
    // 5. Nunki
    { fact: "One of the oldest star names still in use, and the second-brightest star in Sagittarius.",
      message: "(Write this star's message in content.js. Theme: something that has always been true about her.)" },
    // 6. Tau Sagittarii
    { fact: "A warm orange giant at the outer corner of the handle.",
      message: "(Write this star's message in content.js. Theme: her warmth toward other people.)" },
    // 7. Ascella
    { fact: "Not one star but two, circling each other, never apart.",
      message: "(Write this star's message in content.js. Theme: something I love about being around her.)" },
    // 8. Kaus Australis (Epsilon)
    { fact: "The brightest star in Sagittarius. It spins so fast it's flattened, and a small companion stays close, inside its disk of gas. i knew, it's your favorite",
      message: "(Write this star's message in content.js. Theme: the most important message.)" }
  ],
  hiddenStar: { message: "This one isn't on any map. It's the one I keep looking for." },
  memories: [1, 2, 3, 4, 5].map((n) => ({
    title: `Memory ${n}`,
    story: "(Add this memory in content.js: a title, a short story, and a photo in assets/images/memories/.)"
  })),
  s5: {
    text: "Everything in the galaxy circles back to its heart. Lately, my thoughts do the same. They keep coming back to you.",
    sgrLine: "Sagittarius A*: about 26,000 light-years away, four million times the mass of the Sun. Every star in our galaxy circles it."
  },
  s3: { zoomLine: "Eight stars. One sky. All of it for you." },
  s6: {
    lockedText: "Today's sky is still on its way. It unlocks at 12:00.",
    text: "And this is the sky today, on your birthday.",
    birthdayLine: "Congratulations on turning 22.",
    nameLine: window.CONTENT.name ? `${window.CONTENT.name}...` : ""   // written first, above "Happy Birthday"
  },
  s7: {
    letter: "(Write your letter in content.js: 3–4 sentences.)",
    afterWish: "Your wish is out among the stars now.",
    date: "2 December 2026",
    envelopeLetter: "(Write the letter inside the envelope in content.js: s7.envelopeLetter.)"
  },
  s8: {
    text: "The Rosette Nebula: a flower of glowing gas, 130 light-years wide, blooming 5,000 light-years away.",
    message: "(Write what you want to tell her at the very end, in content.js.)"
  },
  extras: { whatsappMessage: "I made my wish." }
};
