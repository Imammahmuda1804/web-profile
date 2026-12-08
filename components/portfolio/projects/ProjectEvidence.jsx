import { FiCheckCircle, FiCreditCard, FiLayers } from "react-icons/fi";

const resultLabels = {
  id: ["Ulasan Google Maps", "Akurasi sentimen", "Skenario black-box"],
  en: ["Google Maps reviews", "Sentiment accuracy", "Black-box scenarios"],
};

const resultPatterns = {
  id: [/(\d[\d.,]*)\s+ulasan\b/i, /\bakurasi\s+(\d+(?:[.,]\d+)?\s*%)/i, /(\d+)\s+skenario\s+(?:uji\s+)?black[- ]box\b/i],
  en: [/(\d[\d.,]*)\s+reviews\b/i, /(\d+(?:[.,]\d+)?\s*%)\s+accuracy\b/i, /(\d+)\s+black[- ]box\s+(?:test\s+)?scenarios\b/i],
};

function MetricList({ labels, values, className }) {
  return (
    <dl className={className}>
      {labels.map((label, index) => (
        <div key={label}>
          <dt className="evidence-label">{label}</dt>
          <dd><strong>{values[index]}</strong></dd>
        </div>
      ))}
    </dl>
  );
}

export function ProjectMetricsStrip({ projects, lang }) {
  const result = projects.find(({ slug }) => slug === "tourism-bi-platform")?.caseStudy?.result;
  // The CMS stores results as prose, so only display numbers with a matching label.
  const values = resultPatterns[lang].map((pattern) => result?.match(pattern)?.[1]);
  if (values.some((value) => !value)) return null;

  return (
    <div className="editorial-wrap">
      <MetricList labels={resultLabels[lang]} values={values} className="project-metrics-strip" />
    </div>
  );
}

export default function ProjectEvidence({ slug, lang, detailed = false }) {
  const en = lang === "en";
  if (slug === "tourism-bi-platform") {
    const values = en ? ["12,504", "90.61%", "48"] : ["12.504", "90,61%", "48"];
    return (
      <div className="project-evidence">
        <p className="evidence-label">{en ? "Final project results" : "Hasil tugas akhir"}</p>
        <MetricList labels={resultLabels[lang]} values={values} className="evidence-metrics" />
        {detailed && <p className="evidence-result">{en
          ? "Accuracy was measured on unseen sentiment test data. The 48 scenarios cover traveler web (22), admin web (20), and mobile (6)."
          : "Akurasi diukur pada data uji sentimen yang terpisah. Sebanyak 48 skenario mencakup web traveler (22), web admin (20), dan mobile (6)."}</p>}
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
