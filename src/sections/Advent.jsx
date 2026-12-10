import { useState } from 'react'

const GIFTS = [
  ['💡', 'Hang one string of lights. Just one.'], ['💌', 'Text someone you haven’t spoken to in a while.'],
  ['🍪', 'Bake something that makes the house smell like Christmas.'], ['✍️', 'Write a thank-you note to someone who helped you this year.'],
  ['🧦', 'Put on your coziest socks. That’s the whole task.'], ['🎀', 'Wrap a gift badly on purpose and be proud of it.'],
  ['🎶', 'Learn the words to one carol you only half know.'], ['🍬', 'Leave a treat out for a neighbor.'],
  ['🎬', 'Watch the Christmas movie you’ve seen ten times.'], ['☕', 'Make hot chocolate. Add too many marshmallows.'],
  ['⭐', 'Write down three good things from this year.'], ['📞', 'Call someone and sing them one line of a carol.'],
  ['❄️', 'Cut a paper snowflake and tape it to a window.'], ['🚶', 'Walk around and look at other people’s lights.'],
  ['🎁', 'Give away something you no longer need.'], ['🎧', 'Make a playlist for wrapping gifts.'],
  ['💛', 'Tell someone one thing you appreciate about them.'], ['🕯️', 'Eat dinner by candlelight, even if it’s leftovers.'],
  ['📝', 'Write a wish for next year on a slip of paper.'], ['🎄', 'Put up the tree, or just the idea of one.'],
  ['🍲', 'Cook a family recipe and tell its story.'], ['✉️', 'Send a card to someone far away.'],
  ['📖', 'Stay up a little late and read by the lights.'], ['🤲', 'Wrap whatever is left. Breathe.'],
  ['🔔', 'Merry Christmas. Nothing to do today but be there.'],
]
const COLORS = ['#b3202a', '#1f7a4d', '#c98a14', '#2f5fa8', '#8f1d2c']
const now = new Date()
const december = now.getMonth() === 11
const today = december ? now.getDate() : 99

export default function Advent() {
  const [sel, setSel] = useState(null)
  const [seen, setSeen] = useState([])
  const open = (n) => { setSel(n); setSeen((s) => (s.includes(n) ? s : [...s, n])) }

  return (
    <section className="sec advent" id="advent">
      <h2>Twenty-five small things</h2>
      <p className="sub">{december ? 'One door a day. Today’s is glowing.' : 'It isn’t December yet, so every door is open.'}</p>
      <div className="doors">
        {GIFTS.map(([emoji], i) => {
          const n = i + 1
          return (
            <button key={n} type="button" disabled={n > today} aria-label={`Door ${n}${n > today ? ', locked' : ''}`}
              className={'door' + (seen.includes(n) ? ' flip' : '') + (n === today ? ' today' : '')}
              style={{ '--c': COLORS[i % 5] }} onClick={() => open(n)}>
              <span className="back">{emoji}</span>
              <span className="front">{n}</span>
            </button>
          )
        })}
      </div>
      <p className="gift" key={sel} aria-live="polite">
        {sel ? <><b>{GIFTS[sel - 1][0]} December {sel}</b>{GIFTS[sel - 1][1]}</> : 'Tap a door.'}
      </p>
    </section>
  )
}
