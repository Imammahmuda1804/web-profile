import { FiCheckCircle, FiCreditCard, FiLayers } from "react-icons/fi";

import AmbientMotion from "@/components/portfolio/art/AmbientMotion";
import IdleInk from "@/components/portfolio/art/IdleInk";

const resultLabels = {
  id: ["Ulasan Google Maps", "Akurasi sentimen pada data uji", "Skenario uji black box"],
  en: ["Google Maps reviews", "Sentiment accuracy on test data", "Black-box tests"],
};

const resultPatterns = {
  id: [/(\d[\d.,]*)\s+ulasan\b/i, /\bakurasi\s+(\d+(?:[.,]\d+)?\s*%)/i, /(\d+)\s+skenario\s+(?:uji\s+)?black[- ]box\b/i],
  en: [/(\d[\d.,]*)\s+reviews\b/i, /(\d+(?:[.,]\d+)?\s*%)\s+accuracy\b/i, /(\d+)\s+black[- ]box\s+(?:test\s+)?scenarios\b/i],
};

function getResultValues(result, lang) {
  // The CMS stores results as prose, so only display numbers with a matching label.
  const values = resultPatterns[lang].map((pattern) => result?.match(pattern)?.[1]);
  return values.every(Boolean) ? values : null;
}

function MetricList({ labels, values, className, ambient = false }) {
  const metrics = labels.map((label, index) => (
    <div key={label}>
      <dt className="evidence-label">{label}</dt>
      <dd><strong>{ambient ? <IdleInk text={values[index]} /> : values[index]}</strong></dd>
    </div>
  ));

  return ambient
    ? <AmbientMotion as="dl" className={className}>{metrics}</AmbientMotion>
    : <dl className={className}>{metrics}</dl>;
}

export function RanahMetrics({ result, lang }) {
  const values = getResultValues(result, lang);
  return values && <MetricList labels={resultLabels[lang]} values={values} className="project-metrics-strip" ambient />;
}

export default function ProjectEvidence({ slug, lang, result, isRanah = false, detailed = false }) {
  const en = lang === "en";
  if (isRanah) {
    const values = getResultValues(result, lang);
    if (!values) return null;
    const labels=[...resultLabels[lang]];
    const topics=result.match(/(\d+)\s+(?:valid )?(?:topik|topics)\b/i);
    if(topics){
      labels.push(en?"Review topics":"Topik ulasan");
      values.push(topics[1]);
    }
    return (
      <div className="project-evidence">
        <p className="evidence-label">{en ? "Final project results" : "Hasil tugas akhir"}</p>
        <MetricList labels={labels} values={values} className="evidence-metrics" />
        {detailed && values[2] === "48" && <p className="evidence-result">{en
          ? "I tested 22 scenarios on the traveler website, 20 in the admin panel and 6 in the mobile app."
          : "Saya menguji 22 skenario di situs wisatawan, 20 di panel admin, dan 6 di aplikasi seluler."}</p>}
      </div>
    );
  }

  if (slug === "lms-pt-inovindo") {
    const steps = [
      [FiLayers, en ? "Select a course" : "Pilih kelas"],
      [FiCreditCard, en ? "Pay via Midtrans" : "Bayar lewat Midtrans"],
      [FiCheckCircle, en ? "Access learning content" : "Akses materi belajar"],
    ];
    return (
      <div className="project-evidence">
        <p className="evidence-label">{en ? "LMS purchase flow" : "Alur pembelian kelas LMS"}</p>
        <ol className="evidence-pipeline">
          {steps.map(([Icon, step]) => <li key={step}>
            <Icon aria-hidden="true" />
            <span>{step}</span>
          </li>)}
        </ol>
        {detailed && <p className="evidence-result">{en
          ? "I led a three-person team, designed the database in Lucidchart, and tested the payment flow, REST APIs, and regressions."
          : "Saya memimpin tim tiga orang, merancang basis data di Lucidchart, serta menguji alur pembayaran, API, dan regresi."}</p>}
      </div>
    );
  }
  return null;
}
