"use client";

import { useState } from "react";
import { FiCpu, FiMonitor, FiMessageSquare } from "react-icons/fi";
import SectionTitle from "@/components/portfolio/SectionTitle";

const stages = [
  { Icon: FiMessageSquare, id: ["Ulasan masuk", "Ulasan Google Maps dikelompokkan berdasarkan destinasi. Ranah Insight mengolah 12.504 ulasan dalam tugas akhir ini."],
    en: ["Collect reviews", "Google Maps reviews were grouped by destination. Ranah Insight processed 12,504 reviews in this capstone."] },
  { Icon: FiCpu, id: ["Analisis teks", "IndoBERTweet membaca sentimen. BERTopic mengelompokkan ulasan menjadi 52 topik yang lolos validasi."],
    en: ["Analyze text", "IndoBERTweet classified sentiment. BERTopic grouped reviews into 52 validated topics."] },
  { Icon: FiMonitor, id: ["Sajikan ringkasan", "API NestJS menyajikan hasil analisis ke dasbor web Next.js dan aplikasi Flutter."],
    en: ["Display results", "The NestJS API delivers the analysis to the Next.js web dashboard and Flutter app."] },
];

export default function ReviewPipeline({ lang, children }) {
  const [active, setActive] = useState(0);
  const [instant, setInstant] = useState(false);
  const en = lang === "en";
  return <section className="review-pipeline" id="ranah-pipeline" aria-labelledby="ranah-pipeline-title">
    <div className="pipeline-intro">
      <SectionTitle id="ranah-pipeline-title" reveal>{en ? "From reviews to insights" : "Dari ulasan ke ringkasan"}</SectionTitle>
      <p className="editorial-lede">{en ? "Follow the data through three parts of Ranah Insight." : "Ikuti aliran data melalui tiga bagian Ranah Insight."}</p>
    </div>
    <div className="pipeline-board" data-stage={active} data-instant={instant}>
      <div className="pipeline-visual" data-parallax="diagram">{children}</div>
      <div className="pipeline-body">
        <div className="pipeline-controls" role="group" aria-label={en ? "Data processing stages" : "Tahap pengolahan data"}>
          {stages.map(({ Icon, ...copy }, index) => <button key={index} type="button" aria-pressed={active === index}
            onClick={(event) => { setInstant(event.detail === 0); setActive(index); }}>
            <Icon aria-hidden="true" />{copy[lang][0]}
          </button>)}
        </div>
        <p aria-live="polite">{stages[active][lang][1]}</p>
      </div>
    </div>
  </section>;
}
