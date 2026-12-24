function Sequence({edges}){
  const actors=[...new Set(edges.flatMap(edge=>[edge.from,edge.to]))];
  const simple=actors.length>5 || edges.some(e=>e.from===e.to);
  return <div className="sequence" data-compact={simple} style={{"--actors":actors.length}}>
    <div className="participants" aria-hidden="true">{actors.map(actor=><strong key={actor}>{actor}</strong>)}</div>
    <ol>
      {edges.map(({from,to,message,reply},i)=>{
        const a=actors.indexOf(from),b=actors.indexOf(to);
        return <li key={i}>
          <span className="participants-mini">{from} → {to}</span>
          <span className="message" data-return={reply} data-reverse={a>b}
            style={{"--start":Math.min(a,b),"--span":Math.abs(a-b)}}>{message}</span>
        </li>;
      })}
    </ol>
  </div>;
}

function Relations({edges}){
  return <ul className="relations">{edges.map(({from,to,cardinality,message},i)=>
    <li key={i}><code>{from}</code><span className="mapping">{cardinality}</span>
      <code>{to}</code>{message && <span className="columns">{message}</span>}</li>)}</ul>;
}

export default function SystemDiagrams({diagrams,lang}){
  return <section id="case-design" className="study-design study-chapter">
    <h2>{lang==="en"?"System design":"Rancangan sistem"}</h2>
    {diagrams.map(({label,description,source,edges,type,status},i)=>
      <figure key={i}>
        <figcaption><h3>{label}</h3>{(description || status) && <p>{description || status}</p>}</figcaption>
        {!!edges?.length && (type==="erd"?<Relations edges={edges}/>:<Sequence edges={edges}/>)}
        {source && <small>{source}</small>}
      </figure>)}
  </section>;
}
