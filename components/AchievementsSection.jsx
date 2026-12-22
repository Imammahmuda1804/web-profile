export default function AchievementsSection({ portfolioData, t }) {
  const { achievements = [] } = portfolioData;
  if (achievements.length === 0) return null;
  return (
    <section id="achievements" className="editorial-section editorial-achievements" aria-labelledby="achievements-heading">
      <div className="editorial-wrap editorial-split">
        <h2 id="achievements-heading" className="editorial-heading">{t.achievements.title}</h2>
        <div className="editorial-lined-list">
          {achievements.map((item) => (
            <article key={item.id}>
              <p className="editorial-meta">{item.institution} · {item.period}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
