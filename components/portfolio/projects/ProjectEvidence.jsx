import { FiCheckCircle, FiCreditCard, FiLayers } from "react-icons/fi";

export default function ProjectEvidence({ slug, lang, detailed = false }) {
  const en = lang === "en";
  if (slug === "tourism-bi-platform") {
    const metrics = [
      [en ? "Google Maps reviews" : "Ulasan Google Maps", en ? "12,504" : "12.504"],
      [en ? "Sentiment accuracy" : "Akurasi sentimen", en ? "90.61%" : "90,61%"],
      [en ? "Black-box scenarios" : "Skenario black-box", "48"],
    ];
    return (
      <div className="project-evidence">
        <p className="evidence-label">{en ? "Final project results" : "Hasil tugas akhir"}</p>
        <dl className="evidence-metrics">
          {metrics.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse gap-2.5">
              <dt className="evidence-label">{label}</dt>
              <dd><strong>{value}</strong></dd>
            </div>
          ))}
        </dl>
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
