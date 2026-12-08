import Image from "next/image";
import { defaultPortrait } from "@/lib/portfolioPortraits.mjs";

export default function StaticIdCard({ name }) {
  return <figure className="lanyard-badge">
    <span className="lanyard-strap" aria-hidden="true" />
    <div className="lanyard-badge-face">
      <Image src={defaultPortrait} alt={name} fill sizes="220px" />
    </div>
    <figcaption>{name}</figcaption>
  </figure>;
}
