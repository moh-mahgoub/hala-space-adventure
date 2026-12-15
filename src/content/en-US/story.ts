/**
 * “Hala and the Eight Planets” — American English. Same chapters, step types,
 * effects and icons as the Arabic original (../story.ts); a test checks that.
 */
import type { StoryChapter } from '../story'

export const STORY_TITLE = '{name} and the Eight Planets'

export const STORY: StoryChapter[] = [
  {
    id: 'start',
    title: 'The Beginning',
    backdrop: 'room',
    steps: [
      { type: 'say', text: 'Once upon a time, there was a clever little girl named {name}, who loved looking at the stars from her window.' },
      { type: 'say', text: 'One beautiful night, a little spaceship landed right outside her house, and out came a funny, friendly robot named Zizo!' },
      { type: 'say', speaker: 'zizo', text: 'Hi, {name}! Want to come with me and visit the eight planets?' },
      {
        type: 'tap',
        text: 'Tap the spaceship to climb aboard!',
        done: 'Here we go! Three, two, one... blast off!',
        effect: 'launch',
      },
    ],
  },
  {
    id: 'sun',
    title: 'The Sun',
    body: 'sun',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'The first thing {name} saw in space was the Sun! It was big and so bright.' },
      { type: 'say', speaker: 'zizo', text: 'The Sun is a star, and all the planets go around it.' },
      { type: 'say', text: 'The Sun keeps Earth warm, helps plants grow, and lights up our day.' },
      {
        type: 'choice',
        text: 'The Sun’s light is so strong! What should we do to protect our eyes?',
        options: [
          { icon: '🕶️', label: 'Space sunglasses', reply: 'Good idea! And we never look right at the Sun with our eyes.' },
          { icon: '🙈', label: 'Close our eyes', reply: 'Smart thinking! We never look at the Sun, so our eyes stay safe.' },
        ],
      },
    ],
  },
  {
    id: 'mercury',
    title: 'Mercury',
    body: 'mercury',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'The spaceship flew to the planet closest to the Sun: Mercury! It’s tiny and gray, and covered in craters.' },
      { type: 'say', text: 'And Mercury races around the Sun super fast, faster than all the other planets!' },
      {
        type: 'tap',
        text: 'Tap Mercury to say hi!',
        done: 'Mercury says: Hi, {name}! I’m the smallest planet, and the fastest one too!',
        effect: 'wave',
      },
    ],
  },
  {
    id: 'venus',
    title: 'Venus',
    body: 'venus',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Next, they reached Venus. Venus is wrapped up in thick yellow clouds.' },
      { type: 'say', speaker: 'zizo', text: 'Venus is the hottest planet. It’s even hotter than Mercury!' },
      {
        type: 'choice',
        text: 'Venus is super, super hot! Should we land on it, or look at it from the spaceship?',
        options: [
          { icon: '🚀', label: 'Look from the ship', reply: 'Smart choice! Venus is the hottest planet, so we’ll watch it from far away.' },
          { icon: '🔥', label: 'Land on it', reply: 'Oh no, {name}, Venus is way too hot! Let’s watch it from the spaceship instead.' },
        ],
      },
    ],
  },
  {
    id: 'earth',
    title: 'Earth and the Moon',
    body: 'earth',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Then {name} saw a beautiful blue planet... It was Earth! Our home!' },
      {
        type: 'tap',
        text: 'Tap Earth, and let’s say hi to Mom and Dad and everybody!',
        done: 'Hello, Earth! You have oceans and trees and animals, and everyone we love.',
        effect: 'wave',
      },
      { type: 'say', text: 'And right next to Earth was the Moon, its best buddy, going around it every month.' },
    ],
  },
  {
    id: 'mars',
    title: 'Mars',
    body: 'mars',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'After Earth, they reached the Red Planet: Mars!' },
      { type: 'say', text: 'Mars is red because its dirt has rust in it, like an old rusty bike.' },
      { type: 'say', text: 'And on Mars, there was a little robot car, exploring the rocks.' },
      {
        type: 'tap',
        text: 'Tap Mars, and let’s say hi to the robot car!',
        done: 'The robot car lifted its arm and said: Hi, {name}! I study the rocks on Mars.',
        effect: 'rover',
      },
    ],
  },
  {
    id: 'jupiter',
    title: 'Jupiter',
    body: 'jupiter',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Wow! In front of them was a huge, huge planet... It was Jupiter, the biggest planet in the solar system!' },
      { type: 'say', speaker: 'zizo', text: 'Jupiter is so big, more than a thousand Earths could fit inside it!' },
      {
        type: 'tap',
        text: 'See the red spot? Tap Jupiter!',
        done: 'That spot is a giant storm that spins and spins, and it’s bigger than all of Earth!',
        effect: 'spin',
      },
    ],
  },
  {
    id: 'saturn',
    title: 'Saturn',
    body: 'saturn',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Then they saw the prettiest planet with rings: Saturn!' },
      { type: 'say', text: 'The rings are made of lots of pieces of ice and rock, going around and around Saturn.' },
      {
        type: 'choice',
        text: 'Should we fly the spaceship around the rings from the top, or from the bottom?',
        options: [
          { icon: '⬆️', label: 'From the top', reply: 'Whoa! From the top, the rings look like a big, shiny plate!' },
          { icon: '⬇️', label: 'From the bottom', reply: 'Whoa! From the bottom, we can see the ice and rocks sparkling!' },
        ],
      },
    ],
  },
  {
    id: 'uranus',
    title: 'Uranus',
    body: 'uranus',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'After Saturn, they met Uranus. It’s a blue-green planet, and it’s very cold.' },
      { type: 'say', text: 'And Uranus was a little bit funny... It was lying on its side!' },
      {
        type: 'tap',
        text: 'Uranus is lying on its side! Tap it, and let’s watch it roll.',
        done: 'Wheee! Uranus rolls like a ball as it goes around the Sun!',
        effect: 'roll',
      },
    ],
  },
  {
    id: 'neptune',
    title: 'Neptune',
    body: 'neptune',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'And at last, they reached the farthest planet: Neptune, the dark blue planet.' },
      { type: 'say', text: 'Neptune is very, very far from the Sun, so it’s cold and dark there.' },
      {
        type: 'tap',
        text: 'Tap Neptune, and let’s listen to the wind!',
        done: 'Whoosh! Neptune’s winds are the strongest in the solar system!',
        effect: 'wind',
      },
    ],
  },
  {
    id: 'home',
    title: 'Back Home',
    backdrop: 'room',
    steps: [
      { type: 'say', text: 'After that wonderful trip, the spaceship flew back to {name}’s house.' },
      {
        type: 'count',
        text: 'Let’s count the planets we visited! Tap each planet.',
        done: 'Eight! We visited eight planets, and they all go around the Sun!',
      },
      { type: 'say', speaker: 'zizo', text: 'Thank you, {name}! That was the best trip ever! See you again soon.' },
      { type: 'say', text: 'And {name} fell asleep, dreaming of stars and planets. Good night, {name}!' },
    ],
  },
]
