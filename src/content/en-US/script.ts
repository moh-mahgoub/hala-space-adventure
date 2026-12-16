/**
 * American English narration (en-US). Same ids and structure as the Egyptian
 * Arabic original (../script.ts) — adapted, not translated word for word:
 * short sentences, warm cartoon-style storytelling, Zizo's jokes rewritten to
 * be funny in English. `{name}` = the child's name (Hala).
 */
import type { ScriptPack } from '../../i18n/types'

export const script: ScriptPack = {
  common: {
    numbers: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'],
    ordinals: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'],
    praise: ['Great job, {name}!', 'You did it!', 'Awesome! You’re so smart!', 'Wonderful, {name}!'],
    tryAgain: 'That’s okay! Let’s try again together.',
    star: 'You got a star!',
  },
  start: {
    welcome: 'Hi, {name}! I’m so happy you’re here today! Are you ready to hop in our spaceship and explore the planets?',
  },
  zizo: {
    intro: 'Hello, Captain {name}! I’m Zizo the robot! Buckle up, we’re blasting off!',
    planets: {
      sun: 'Whoa, that’s super bright! I need my robot sunglasses!',
      mercury: 'Mercury is tiny and speedy… just like me!',
      venus: 'Phew! Venus is so hot, I’m afraid I’ll melt!',
      earth: 'That’s Earth! Wave hi to Mom and Dad, {name}!',
      moon: 'The Moon is Earth’s buddy? Who’s my buddy? Oh yeah, you are, Captain!',
      mars: 'Mars is all red! Is it blushing?',
      jupiter: 'Whoa, {name}! It’s ginormous! I need bigger glasses!',
      saturn: 'Whoa, {name}! Look at Saturn! Is that a planet or a giant hula hoop?',
      uranus: 'Uranus is lying on its side? It must be tired from all that spinning!',
      neptune: 'Brrrr! Neptune is so cold! Somebody get me a blanket!',
      pluto: 'Wow! It’s small and chilly! But wait… is that a heart on its face, or am I imagining things?',
    },
    celebrate: ['Way to go, Captain {name}!', 'Woo-hoo! Mission complete!', 'I’m doing my happy robot dance!'],
    neverMind: 'That’s okay, Captain! I mix things up sometimes too!',
    pluto: {
      jacket: 'Pluto?! I heard it’s super cold out there! Wait, let me grab my jacket!',
      heartFound: 'Way to go, Captain {name}! I have a heart too… but mine is made of bolts!',
    },
    translator: 'Beep boop! Zizo speaks English now!',
  },
  home: {
    hello: 'Let’s explore space, {name}! What do you want to do?',
    explore: 'Let’s explore the solar system!',
    story: 'Let’s listen to a fun story about the planets!',
    games: 'Let’s play space games!',
    map: 'Come see your map, and all the stars you collected!',
  },
  space: {
    intro: 'This is the solar system, {name}! The Sun is in the middle, and eight planets go around it. Tap any planet to visit it!',
    tour: 'Let’s take a tour! We’ll start at the Sun, then visit the planets one by one.',
    suggest: 'Let’s visit {planet}! Tap on it.',
    tourNext: 'On to the next one! Tap the arrow.',
    tourEnd: 'We finished the tour! We visited the Sun, all eight planets and the Moon, and Pluto the dwarf planet too. You’re a great explorer!',
  },
  planets: {
    sun: {
      intro: 'Look, {name}! That’s the Sun. The Sun isn’t a planet. The Sun is a star! A great big star that gives us light and keeps us warm.',
      facts: [
        'The Sun is really, really big! Way bigger than Earth.',
        'All the stars we see at night are suns too. They’re just very far away, so they look tiny.',
        'We never look right at the Sun with our eyes, because its light is way too strong.',
      ],
      factIcons: ['☀️', '✨', '🕶️'],
      short: 'That’s the Sun! A big star that gives us light. We only look at it from far away.',
      activity: {
        prompt: 'Tap the Sun three times to see its beautiful light!',
        steps: ['One more time!', 'And again!'],
        done: 'Great job! The Sun sends light and warmth to all the planets around it.',
      },
    },
    mercury: {
      intro: 'That’s Mercury! Mercury is the smallest planet, and it’s the closest planet to the Sun.',
      facts: [
        'Mercury is the fastest planet! It zooms around the Sun really quickly.',
        'Mercury is covered in lots of holes. They’re called craters.',
        'On Mercury, the days are super hot and the nights are super cold!',
      ],
      factIcons: ['🏃‍♀️', '🕳️', '🌡️'],
      short: 'That’s Mercury, the smallest planet and the closest one to the Sun!',
      activity: {
        prompt: 'Let’s count the craters on Mercury! Tap the circles that light up.',
        steps: [],
        done: 'Great job! You counted five craters on Mercury!',
      },
    },
    venus: {
      intro: 'That’s Venus! Venus is wrapped up in thick, thick clouds, and it’s pale yellow.',
      facts: [
        'Venus is the hottest planet in the solar system! It’s much hotter than a kitchen oven.',
        'Sometimes we see Venus shining bright in the sky, like a star. But it’s a planet, not a star!',
        'Venus spins backwards, the opposite way from most planets!',
      ],
      factIcons: ['🔥', '✨', '🔄'],
      short: 'That’s Venus! The hottest planet, all wrapped up in clouds.',
      activity: {
        prompt: 'Clouds are covering Venus! Tap the clouds to move them and see what’s underneath.',
        steps: [],
        done: 'See? Under the clouds there’s rocky ground, and it’s super, super hot!',
      },
    },
    earth: {
      intro: 'That’s Earth, {name}! It’s our great big home! It has oceans and land, trees and animals, and people!',
      facts: [
        'Most of Earth is covered with water. That’s why it looks blue from space.',
        'Earth spins around like a top, and that’s what makes day and night.',
        'Earth is the only planet we know that has life: people, animals and plants.',
      ],
      factIcons: ['💧', '🔄', '🏡'],
      short: 'That’s Earth, our great big home! It has water, plants and people.',
      activity: {
        prompt: 'Spin Earth with your finger, this way and that way, and let’s see what’s on it!',
        steps: [
          'That’s a big ocean! Fish and whales live there.',
          'That’s green land! Trees, animals and people live there.',
          'That’s a desert! It has lots of sand, and camels too.',
        ],
        done: 'Earth spun all the way around! Earth spins like that every day. That’s why we have day and night.',
      },
    },
    moon: {
      intro: 'That’s the Moon! The Moon isn’t a planet. The Moon goes around Earth, and it always stays close by.',
      facts: [
        'The Moon doesn’t make its own light. It bounces back light from the Sun. That’s why it shines at night.',
        'Astronauts walked on the Moon, and they left their footprints there!',
        'It takes the Moon about a month to go all the way around Earth.',
      ],
      factIcons: ['🌕', '👣', '🗓️'],
      short: 'That’s the Moon! It goes around Earth.',
      activity: {
        prompt: 'Hold the Moon with your finger and move it around Earth!',
        steps: ['Keep going! The Moon is still going around.'],
        done: 'All the way around! The Moon went around Earth, just like it does every month.',
      },
    },
    mars: {
      intro: 'That’s Mars! People call it the Red Planet, because it’s red, kind of like a brick!',
      facts: [
        'Mars is red because its dirt has rust in it, like an old rusty bike.',
        'Mars has the tallest mountain in the whole solar system, and it’s a giant volcano!',
        'Little robot cars drive around on Mars. They take pictures and study the rocks.',
      ],
      factIcons: ['🧱', '🌋', '🤖'],
      short: 'That’s Mars, the Red Planet!',
      activity: {
        prompt: 'This is the Mars rover! Tap the rocks, and the rover will drive over and check them out.',
        steps: [
          'A red rock, made of Mars dirt!',
          'Scientists look here for clues that there was water a long, long time ago.',
          'And that’s a really big volcano, way over there!',
        ],
        done: 'Great job! The rover checked every rock. You’re an awesome explorer!',
      },
    },
    jupiter: {
      intro: 'That’s Jupiter! Jupiter is huge! It’s the biggest planet in our solar system!',
      facts: [
        'That big red spot on Jupiter is a giant storm, and it’s bigger than all of Earth!',
        'Jupiter is made of gas. There’s no ground to stand on.',
        'Jupiter has lots and lots of moons!',
      ],
      factIcons: ['🌀', '☁️', '🌙'],
      short: 'That’s Jupiter, the biggest planet in the solar system!',
      activity: {
        prompt: 'Let’s see how much bigger Jupiter is than Earth! Tap the little Earth to put it inside Jupiter.',
        steps: ['Another Earth!', 'There’s still lots of room!'],
        done: 'Jupiter is super, super big! More than a thousand Earths could fit inside it!',
      },
    },
    saturn: {
      intro: 'Look, {name}! That’s Saturn! Saturn has big, beautiful rings all around it!',
      facts: [
        'Saturn’s rings are made of lots and lots of pieces of ice and rock, going around and around.',
        'Saturn is really light! If there were a giant, giant bathtub, Saturn could float in it!',
        'Saturn is the second biggest planet, after Jupiter.',
      ],
      factIcons: ['💍', '🛁', '🥈'],
      short: 'That’s Saturn, the planet with the beautiful rings!',
      activity: {
        prompt: 'Slide your finger up and down on Saturn to see the rings from every side!',
        steps: ['Now tap the rings, so we can zoom in and see what they’re made of!'],
        done: 'See? The rings are pieces of ice and rock, little ones and big ones!',
      },
    },
    uranus: {
      intro: 'That’s Uranus! It’s a blue-green color, and it’s a very cold planet.',
      facts: [
        'Uranus lies on its side! As it goes around the Sun, it rolls along like a ball.',
        'Uranus is one of the coldest planets. That’s why it’s called an ice giant.',
        'Uranus has rings too! They’re very thin, so they’re hard to see.',
      ],
      factIcons: ['🎳', '🧊', '💍'],
      short: 'That’s Uranus, the planet lying on its side!',
      activity: {
        prompt: 'Tap Uranus to make it roll like a ball!',
        steps: ['Whee! One more time!'],
        done: 'Wheee! Uranus rolls on its side as it goes around the Sun.',
      },
    },
    neptune: {
      intro: 'That’s Neptune! It’s the farthest planet from the Sun, and it’s a pretty, dark blue.',
      facts: [
        'Neptune has the strongest winds in the solar system. They’re way faster than an airplane!',
        'Neptune is really far from the Sun, so it’s cold and dark there.',
        'It takes Neptune more than one hundred and sixty years to go around the Sun just once!',
      ],
      factIcons: ['💨', '🥶', '⏳'],
      short: 'That’s Neptune, the farthest planet from the Sun!',
      activity: {
        prompt: 'Tap Neptune to see the super strong winds!',
        steps: ['Whoosh!', 'Another gust!'],
        done: 'Neptune’s winds are so strong! And past Neptune, far, far away, there’s a little dwarf planet called Pluto.',
      },
      invite: 'Neptune is the last of the eight planets! But past it, way out there, there’s a tiny world called Pluto. Do you want to go?',
    },
    pluto: {
      intro: 'That’s Pluto! Pluto isn’t one of the eight planets. It’s a dwarf planet, teeny-tiny and far, far away past Neptune.',
      facts: [
        'Pluto is so small. It’s even smaller than our Moon!',
        'Pluto has a big heart shape on it, made of ice!',
        'Pluto is super-duper cold, colder than any ice on Earth!',
      ],
      factIcons: ['🌕', '🤍', '🥶'],
      short: 'That’s Pluto, a teeny dwarf planet very far away!',
      activity: {
        prompt: 'There’s a heart hiding on Pluto! Tap the heart to find it.',
        steps: ['Great job, {name}! You found the shape that looks like a heart! It’s a big, flat plain of ice.'],
        done: 'Hooray! And look, here’s Pluto next to our Moon… it’s smaller! That’s why scientists call it a dwarf planet.',
      },
      hints: ['Look for the light part that’s shaped like a heart!', 'Look, the heart is glowing! Tap on it.'],
    },
  },
  games: {
    hub: 'Pick a game! They’re all fun, and you can play as much as you like.',
    names: {
      find: 'Find the Planet',
      order: 'Line Up the Planets',
      dayNight: 'Day and Night',
      explorer: 'Space Explorer',
      shadow: 'Whose Shadow?',
      size: 'Which Is Bigger?',
    },
    find: {
      intro: 'Let’s play Find the Planet! I’ll name a planet, and you tap on it.',
      question: '{name}, where is {planet}?',
      wrong: 'That’s {chosen}. Let’s look for {planet} again!',
      tryAgain: 'Let’s look for {planet} again!',
      hint: 'Look, {planet} is glowing! Tap on it.',
      correct: 'Yes, that’s {planet}!',
      end: 'You finished the game! You know all the planets. Great job!',
    },
    shadow: {
      intro: 'It’s the shadow game! I’ll show you a planet’s shadow, and you guess whose shadow it is.',
      question: 'Which planet made this shadow? Tap the planet that matches.',
      wrong: 'That’s {chosen}. Look at the shadow’s shape again!',
      wrongTail: 'Look at the shadow’s shape again!',
      hint: 'Look, the right planet is glowing!',
      correct: 'Right! It was {planet}!',
      end: 'Great job! You matched all the shadows!',
    },
    size: {
      intro: 'Which is bigger? I’ll show you two planets, and you pick the one that’s really bigger!',
      question: 'Which is bigger: {a} or {b}?',
      wrong: 'That’s {chosen}. Look how big they really are!',
      wrongTail: 'Look how big they really are!',
      hint: 'Look, the bigger planet is glowing!',
      correct: 'Right! {planet} is bigger! Look how big they really are.',
      end: 'Hooray! Now you know the big planets and the little ones!',
    },
    order: {
      intro: 'Let’s line up the planets! The first planet next to the Sun is Mercury. Drag each planet to its spot.',
      placed: '{planet}, the {ordinal} planet from the Sun!',
      wrong: 'Not here. {planet} goes in a different spot. Try again!',
      hint: 'Look at the spot that’s glowing!',
      pick: 'Tap a planet, then tap its spot.',
      done: 'Hooray! You lined up all eight planets!',
    },
    dayNight: {
      intro: 'Here are Earth and the Sun. Spin Earth with your finger, and watch the little house. Is it day or night?',
      day: 'Now it’s daytime! The house is facing the Sun, and everything is bright.',
      night: 'Now it’s nighttime! The house is facing away from the Sun, and it’s dark. Time for bed!',
      explain: 'Earth spins around every day. The side facing the Sun has day, and the other side has night.',
    },
    explorer: {
      intro: 'Let’s fly the spaceship! Tap anywhere and the ship will fly there. Collect the stars and visit the planets!',
      sun: 'The Sun is super hot! We only look at it from far away.',
      allStars: 'You got all the stars! You’re an awesome astronaut!',
      allPlanets: 'You visited every planet in your spaceship! What a great trip!',
    },
  },
  reactions: {
    sun: 'Wow, {name}! The Sun is so bright!',
    saturn: 'Whoa! Look at those rings!',
    correct: 'Great job, {name}! You’re a super astronaut!',
    journey: 'Congratulations, Captain {name}! You explored the whole solar system!',
    moonFlag: 'Woo-hoo! Captain {name} planted a flag on the Moon!',
    rover: 'Come on, {name}, let’s drive the Mars rover!',
    mission: 'Mission accomplished, Captain {name}!',
    alien: 'A friendly alien is saying: Hi, {name}!',
    bigHelmet: 'Ha ha! The helmet got super big!',
    upsideDown: 'Look! {name} is floating upside down! In space, there’s no up or down.',
    sticker: 'A new sticker for Captain {name}!',
  },
  map: {
    intro: 'This is your map, {name}! The colorful planets are the ones you visited, and the others are waiting for you.',
    allVisited: 'Woo-hoo! You visited all eight planets! You’re a planet explorer!',
    badge: 'You earned a new badge!',
    badgePluto: 'You earned the Pluto Explorer badge!',
  },
}
