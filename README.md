# warisa's wordle 💜

A four-letter twist on Wordle, built with React and TypeScript, and themed in lavender and pink.

**Play it here:** [warisas-wordle.vercel.app](https://warisas-wordle.vercel.app)

## Features

- **Four-letter words, six guesses**
- **Custom color scheme:** lavender for the right spot, pink for the wrong spot, lilac grey for not in the word
- **Accurate duplicate-letter scoring:** each letter in the answer only counts once, just like the real game
- **Tile flip animations** that reveal one letter at a time
- **On-screen keyboard** that tracks which letters you've already tried
- **Random win/lose messages** (you might lose some aura)
- **Unlimited play** with a new random word every round

## Tech stack

- React
- TypeScript
- Vite
- CSS (flexbox and keyframe animations)
- Deployed on Vercel

## How the scoring works

Guesses are scored in two passes:

1. **Exact matches:** letters in the right spot are marked first, and those letters are "used up"
2. **Wrong spot:** remaining letters are only marked if that letter is still available in the answer

So if the answer has one R and you guess two, only one of them gets credit.

## Run it locally

```bash
git clone https://github.com/warisakhan/wordle.git
cd wordle
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Why I built it

This was my first React project. I wanted to actually understand React instead of just copying code, so I built Wordle from scratch to learn components, props, state, `useEffect`, and how to structure a small app.