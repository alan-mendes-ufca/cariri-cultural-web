import { Bricolage_Grotesque, Inter } from "next/font/google";
import "../styles/global.css";
const inter = Inter({ subsets: ["latin"], display: "swap" });
// Só nos títulos. O texto continua em Inter.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});
export default function App({ Component, pageProps }) {
  return (
    <div className={inter.className + " " + display.variable}>
      <Component {...pageProps} />
    </div>
  );
}
