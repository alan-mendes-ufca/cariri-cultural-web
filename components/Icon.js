// Desenhos próprios, sempre ao lado de um texto: por isso ficam ocultos para
// leitores de tela.
const paths = {
  // Tambor de zabumba
  cultura: (
    <>
      <ellipse cx="12" cy="7" rx="8" ry="3" />
      <path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 9l4 10.5M8 19.5l4-9.5 4 9.5M16 19.5 20 9" />
    </>
  ),
  fe: (
    <path d="M12 2v5M10 4h4M12 7l-5 5v9h10v-9zM7 14l-4 2v5h4M17 14l4 2v5h-4M10.5 21v-4a1.5 1.5 0 0 1 3 0v4" />
  ),
  // Mandacaru
  natureza: (
    <path d="M9.5 21V5a2.5 2.5 0 0 1 5 0v16M9.5 15H8a4 4 0 0 1-4-4V9.5a1.5 1.5 0 0 1 3 0V11a1 1 0 0 0 1 1h1.5M14.5 13H16a1 1 0 0 0 1-1V8.5a1.5 1.5 0 0 1 3 0V12a4 4 0 0 1-4 4h-1.5M5 21h14M12 7v2M12 12v2M12 17v1" />
  ),
  // Panela de barro
  comida: (
    <path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM4 13H2M20 13h2M3 11h18M9 8c-1.5-1.5 1.5-2.5 0-4.5M14 8c-1.5-1.5 1.5-2.5 0-4.5" />
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  price: (
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <circle cx="8" cy="8" r="1.5" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.7 2.7L16 9.5" />
    </>
  ),
  // Seta de encaminhar
  share: <path d="m14 5 6 6-6 6M20 11h-9a7 7 0 0 0-7 7v1" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  previous: <path d="m15 5-7 7 7 7" />,
  next: <path d="m9 5 7 7-7 7" />,
};
export default function Icon({ name, size = 18 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
