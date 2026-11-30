import { attentionItems, getLandlordFigures } from "./landlord-attention";

export default async function LandlordSummary() {
  const { data } = await getLandlordFigures();
  if (!data) return null;
  const waiting = attentionItems(data).filter((item) => item.count > 0).length;

  return (
    <p className="mt-1 text-body text-fg-secondary">
      {waiting === 0
        ? "Nothing needs your attention."
        : `${waiting} ${waiting === 1 ? "thing needs" : "things need"} your attention.`}
    </p>
  );
}
