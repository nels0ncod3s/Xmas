export default function Footer() {
  return (
    <footer className="foot">
      <div className="bigtext" aria-hidden="true"><span>Merry</span><span>Christmas</span></div>
      <div className="fgroup">
        <p>Thanks for stopping by.</p>
        <p>See you next December.</p>
        <button type="button" className="btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Fly back up</button>
      </div>
    </footer>
  )
}
