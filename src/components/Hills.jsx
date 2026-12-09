export default function Hills() {
  return (
    <div className="hills" aria-hidden="true">
      <svg
        className="hill hill-back"
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
      >
        <path d="M0 150 C200 70 380 70 600 130 C820 190 1040 60 1250 90 C1340 103 1400 125 1440 140 V300 H0 Z" />
      </svg>
      <svg
        className="hill hill-front"
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
      >
        <path d="M0 200 C240 130 460 150 700 200 C940 250 1180 150 1440 190 V300 H0 Z" />
      </svg>
    </div>
  )
}
