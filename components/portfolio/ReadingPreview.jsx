import { FiChevronDown } from "react-icons/fi";

export default function ReadingPreview({ text, lang, limit = 210 }) {
  const paragraphs = (text || "").trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
  if (!paragraphs.length) return null;

  let [lead, ...rest] = paragraphs;
  if (lead.length > limit) {
    const sentences = new Intl.Segmenter(lang, { granularity: "sentence" }).segment(lead);
    let cut = 0;
    for (const { index, segment } of sentences) {
      const end = index + segment.trimEnd().length;
      if (end > limit) break;
      cut = end;
    }
    const wholeSentence = cut > 0;
    if (!cut) cut = lead.slice(0, limit + 1).search(/\s\S*$/u);
    if (cut <= 0) {
      const grapheme = new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(lead).containing(limit - 1);
      cut = grapheme.index + grapheme.segment.length;
    }
    rest = [lead.slice(cut).trim(), ...rest].filter(Boolean);
    lead = lead.slice(0, cut) + (wholeSentence || cut === lead.length ? "" : "…");
  }

  return (
    <div className="reading-preview">
      <p className="reading-lead">{lead}</p>
      {rest.length > 0 && <details className="reading-more">
        <summary>{lang === "en" ? "Read more" : "Baca selengkapnya"}<FiChevronDown aria-hidden="true" /></summary>
        <div>{rest.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </details>}
    </div>
  );
}
