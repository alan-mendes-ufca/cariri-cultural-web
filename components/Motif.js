import styles from "./Motif.module.css";
// Desenhos no traço da gravura do projeto. Representam o tipo, nunca um lugar.
const rays = Array.from({ length: 9 }, (_, index) => index * 22.5 - 90);
function Sun({ x, y, r }) {
  return (
    <g transform={`translate(${x} ${y})`} className={styles.accent}>
      <circle r={r} />
      {rays.map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d={`M-7 ${-r - 9}q-6-22 2-42t2-46h13q4 24-3 46t2 42z`}
        />
      ))}
    </g>
  );
}
const scenes = {
  cultura: (
    <>
      <path className={styles.line} strokeWidth="3" d="M-5 22Q160 78 325 22" />
      <path
        className={styles.accent}
        d="M2 25l30 10-6 40-13-12-16 4zM48 40l31 6-3 41-15-11-15 7zM96 48l31 3-1 41-15-10-16 9zM145 50h31v41l-15-10-16 10zM194 51l31-3 1 41-16-8-15 11zM242 45l31-6 4 40-16-5-14 12zM289 34l29-10 8 40-16-4-13 13z"
      />
      <path
        className={styles.ink}
        d="M82 136v72c0 20 35 36 78 36s78-16 78-36v-72z"
      />
      <ellipse className={styles.ink} cx="160" cy="134" rx="84" ry="30" />
      <ellipse className={styles.paper} cx="160" cy="132" rx="72" ry="21" />
      <path
        className={styles.cut}
        strokeWidth="5"
        d="M84 158l24 66 26-54 26 62 26-62 26 54 24-66"
      />
      <path
        className={styles.line}
        strokeWidth="8"
        d="M150 134l74-44M178 138l74-44"
      />
    </>
  ),
  fe: (
    <>
      <Sun x={160} y={128} r={64} />
      <path
        className={styles.ink}
        d="M0 214q80-22 160-14t160-4v50H0zM156 30h8v12h12v8h-12v16h-8V50h-12v-8h12zM160 62l34 44v106h-68V106zM76 146l50-22v88H76zM244 146l-50-22v88h50z"
      />
      <path
        className={styles.paper}
        d="M146 212v-32q0-16 14-16t14 16v32zM160 108a12 12 0 1 1 0 24 12 12 0 0 1 0-24zM92 190v-18q0-9 9-9t9 9v18zM210 190v-18q0-9 9-9t9 9v18z"
      />
      <path
        className={styles.cut}
        strokeWidth="4"
        d="M126 146h68M76 152l50-20M244 152l-50-20M10 232q70-14 150-8t150-6"
      />
    </>
  ),
  natureza: (
    <>
      <Sun x={204} y={116} r={58} />
      <path className={styles.ink} d="M0 150l58-6 20-34h132l22 38 88 6v92H0z" />
      <path
        className={styles.cutFill}
        d="M84 120h8l-6 30-10 4zM104 120h10l-4 26-8 3zM126 120h9l1 32-10-4zM148 120h10l2 24-9 2zM170 120h9l6 32-11-5zM192 120h10l12 30-10-2z"
      />
      <path
        className={styles.cut}
        strokeWidth="6"
        d="M0 176q80-24 160-6t160-2M70 212q120-34 250-10"
      />
      <path
        className={styles.cut}
        strokeWidth="44"
        d="M52 246V98M52 196h32q14 0 14-14v-32"
      />
      <path
        className={styles.line}
        strokeWidth="32"
        d="M52 246V98M52 196h32q14 0 14-14v-32"
      />
      <path
        className={styles.cut}
        strokeWidth="3"
        d="M46 246V100M58 246V100M98 180v-30"
      />
      <path
        className={styles.accent}
        d="M52 82q-22-6-20-24 10 2 14 10 0-14 6-20 6 6 6 20 4-8 14-10 2 18-20 24zM98 134q-16-4-15-18 8 2 10 8 0-10 5-15 5 5 5 15 2-6 10-8 1 14-15 18z"
      />
    </>
  ),
  comida: (
    <>
      <path
        className={styles.accent}
        d="M112 84q-20-20-4-40t-2-38h16q18 20 2 40t4 38zM158 78q-20-20-4-40t-2-40h16q18 22 2 42t4 38zM204 84q-20-20-4-40t-2-38h16q18 20 2 40t4 38z"
      />
      <path
        className={styles.ink}
        d="M148 92q0-12 12-12t12 12v8h-24zM62 120q4-24 98-24t98 24v6H62zM44 134h232v16h-20q-4 64-62 76h-68q-58-12-62-76H44z"
      />
      <path
        className={styles.cut}
        strokeWidth="5"
        d="M78 160q6 34 32 54M104 160q4 32 20 56M130 160q2 24 10 40M244 160q-4 24-20 42M222 160q-2 14-10 26"
      />
      <path className={styles.accent} d="M0 226h320v20H0z" />
      <path
        className={styles.cut}
        strokeWidth="4"
        d="M-6 246l20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20"
      />
    </>
  ),
};
export default function Motif({ name }) {
  return (
    <svg
      viewBox="0 0 320 240"
      preserveAspectRatio="xMidYMid slice"
      className={styles.motif}
      data-motif={name}
      aria-hidden="true"
      focusable="false"
    >
      {scenes[name]}
    </svg>
  );
}
