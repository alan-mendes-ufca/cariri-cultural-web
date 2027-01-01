import { prices } from "./placeOptions";
export default function PriceLevel({ level }) {
  return <span>{prices[level] ?? "Preço não informado"}</span>;
}
