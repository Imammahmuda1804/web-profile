// Simplified from capstone figures 3.14 and 3.17 and table 4.12.
function Pipeline({en}){
  const steps=en?["Review file","Analyze","Topics and sentiment","Save results","Show chart"]:
    ["Berkas ulasan","Analisis","Topik dan sentimen","Simpan hasil","Grafik"];
  return <figure>
    <figcaption>{en?"UML sequence · Processing reviews":"Diagram urutan UML · Pengolahan ulasan"}</figcaption>
    <svg role="img" aria-label={en?"The admin submits reviews. NestJS sends them to FastAPI, stores the results in PostgreSQL and returns a chart.":"Admin mengirim ulasan. NestJS meneruskannya ke FastAPI, menyimpan hasil di PostgreSQL, lalu mengirim grafik ke panel."} viewBox="0 0 392 280">
      {[en?"Admin UI":"Panel", "NestJS","FastAPI","PostgreSQL"].map((actor,i)=><g key={actor} transform={"translate("+(49+i*98)+" 0)"}>
        <rect x="-46" y="3" width="92" height="34" fill="none" stroke="currentColor" rx="3"/>
        <text y="25" textAnchor="middle">{actor}</text>
        <path d="M0 37V280" fill="none" stroke="currentColor" opacity=".4" strokeDasharray="4 5"/>
      </g>)}
      {[[0,1],[1,2],[2,1],[1,3],[1,0]].map(([a,b],i)=>{
        const x=49+a*98,end=49+b*98;
        return <g key={i} transform={"translate(0 "+(77+47*i)+")"}>
          <text x={a>b?x-5:x+5} y="-9" textAnchor={a>b?"end":"start"}>{steps[i]}</text>
          <path stroke="var(--accent)" strokeWidth="2" d={"M"+x+" 0H"+end} strokeDasharray={a>b?"5 3":undefined}/>
          <path transform={"translate("+end+" 0) scale("+Math.sign(b-a)+" 1)"} d="M0 0l-9-5v10Z" fill="var(--accent)"/>
        </g>;
      })}
    </svg>
  </figure>;
}

function Relations({en}){
  const caption=en?"A destination has many reviews. The review_topics table links reviews to topics.":"Satu destinasi memiliki banyak ulasan. Tabel review_topics menghubungkan ulasan dengan topik.";
  return <figure>
    <figcaption>{en?"ERD · Linking reviews to topics":"ERD · Hubungan ulasan dan topik"}</figcaption>
    <svg viewBox="0 0 392 218" role="img" aria-label={caption}>
      {[["destinations","id"],["reviews","id · destination_id"],["topics","id"],["review_topics","review_id · topic_id"]].map(([name,fields],i)=>
        <g transform={"translate("+(3+218*(i%2))+" "+(4+138*Math.floor(i/2))+")"} key={name}>
          <rect width="168" height="70" stroke="currentColor" fill="none" rx="3"/>
          <path d="M0 34H168" stroke="currentColor" opacity=".45"/>
          <text x="84" y="23" fontWeight="700" textAnchor="middle">{name}</text>
          <text x="84" y="57" textAnchor="middle">{fields}</text>
        </g>)}
      <path stroke="var(--accent)" strokeWidth="2" fill="none" d="M171 39h50m-40-7v14m40-14-12 7 12 7M171 177h50m-40-7v14m40-14-12 7 12 7M305 74v68m-8-56h16m-16 56 8-13 8 13"/>
    </svg>
    <p>{caption}</p>
  </figure>;
}

export default function RanahEvidence({en,focus}){
  const qa=focus==="quality-assurance";
  const tests=<details key="qa" open={qa}>
    <summary>{en?"Test case · Invalid profile update":"Contoh uji · Perubahan profil tidak valid"}</summary>
    <dl>
      {(en?[["Initial state","A visitor is signed in and has a saved profile."],["Action","Clear a required field and save the profile."],["Expected result","The app rejects the change, displays an error and retains the previous profile."]]:
        [["Kondisi awal","Wisatawan sudah masuk dan memiliki profil tersimpan."],["Langkah","Kosongkan satu kolom wajib pada profil, lalu simpan."],["Hasil yang diharapkan","Sistem menolak perubahan, menampilkan pesan kesalahan, dan mempertahankan data sebelumnya."]]).map(([label,description])=>
        <div key={label}><dt>{label}</dt><dd>{description}</dd></div>)}
    </dl>
    <small>{en?"Capstone · Table 4.12, visitor flow":"Tugas akhir · Tabel 4.12, alur wisatawan"}</small>
  </details>;
  const analysis=<details key="analysis" open={focus==="system-analyst"}>
    <summary>{en?"System design · UML and ERD":"Rancangan sistem · UML dan ERD"}</summary>
    <p>{en?"Admins need to turn review files into a chart. Travelers need to compare destinations by topic.":"Admin perlu mengubah berkas ulasan menjadi grafik. Wisatawan perlu membandingkan destinasi berdasarkan topik."}</p>
    <Pipeline en={en}/>
    <Relations en={en}/>
    <small>{en?"Simplified from capstone figures 3.14 and 3.17":"Disarikan dari Gambar 3.14 dan 3.17 tugas akhir"}</small>
  </details>;
  return <section className="ranah-proof">{qa?[tests,analysis]:[analysis,tests]}</section>;
}
