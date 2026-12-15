// Custom Christmas-tree cursor, shared with the rest of the page through --cursor.
const treeCursorSvg = encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="-2 -2 36 36"><g transform="rotate(-45 16 16)">
    <path d="M16 1.5 L9.5 11 H12.5 L6.5 19 H10.5 L4.5 27 H13.5 V30.5 H18.5 V27 H27.5 L21.5 19 H25.5 L19.5 11 H22.5 Z" fill="#1b6e35" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="13.5" y="26.5" width="5" height="4" fill="#7c4a21"/>
    <polygon points="16,1.5 9.5,11 22.5,11" fill="#238843"/>
    <polygon points="16,7.5 6.5,19 25.5,19" fill="#1e7a3b"/>
    <polygon points="16,14.5 4.5,27 27.5,27" fill="#17632f"/>
    <circle cx="14" cy="10" r="1.3" fill="#e53935"/>
    <circle cx="18.5" cy="13.5" r="1.3" fill="#fdd835"/>
    <circle cx="12" cy="17" r="1.3" fill="#fdd835"/>
    <circle cx="19.5" cy="21" r="1.3" fill="#e53935"/>
    <circle cx="15" cy="23.5" r="1.3" fill="#29b6f6"/>
    <circle cx="10" cy="24" r="1.3" fill="#e53935"/>
    <circle cx="22.5" cy="24.5" r="1.3" fill="#fdd835"/>
  </g></svg>
`)

document.documentElement.style.setProperty('--cursor', `url("data:image/svg+xml,${treeCursorSvg}") 8 8, auto`)
