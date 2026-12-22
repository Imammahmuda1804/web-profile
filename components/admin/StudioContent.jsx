import { periodCounts } from "@/lib/publication.mjs";
import ImageUpload from "./ImageUpload";
import {useState,useEffect} from "react";
import { loadStudioReport, loadStudioVersion, uploadStudioTrack } from "@/lib/adminApi";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import { projectWriting } from "@/lib/studioWriting.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { cvCategories } from "@/lib/cv.mjs";
import { builtInMusic, studioSettings, stations } from "@/lib/studioTour.mjs";

export function StudioReport({portfolio,onRestore,revision,onBusy}) {
  const [report,setReport]=useState(null);
  const [error,setError]=useState("");
  const [working,setWorking]=useState(false);
  const projects=normalizeProjects(withRanahPresentation(portfolio.projects),portfolio.featuredProjectSlugs,"id")
    .map(project=>projectWriting(project,false));
  useEffect(()=>{
    let current=true;
    loadStudioReport().then(r=>{if(current)setReport(r);}).catch(()=>{if(current)setError("Riwayat dan statistik belum bisa dimuat.");});
    return ()=>{current=false;};
  },[revision]);
  async function run(action) {
    setError("");
    setWorking(true);
    onBusy(true);
    try {await action();} catch(cause) {setError(cause.message);}
    finally {setWorking(false);onBusy(false);}
  }
  function restore(id) {
    if(!window.confirm("Ganti seluruh draf, termasuk profil dan proyek, dengan publikasi ini? Situs tetap sama sampai Anda memublikasikan draf.")) return;
    run(async()=>onRestore((await loadStudioVersion(id)).portfolio));
  }
  const [days,setDays]=useState(0);
  const {versions,localTraffic}=report || {};
  const counts=report?.counts && periodCounts(report.counts,days);
  const settings=studioSettings(portfolio.studio);
  const categories=cvCategories(portfolio.profile);
  const contact={email:"Kirim email",linkedin:"LinkedIn",copy:"Salin email"};
  function label(group,key) {
    if(group==="download" || group==="focus")return categories.find(c=>String(c.id)===key)?.label || key;
    if(group==="contact")return contact[key] || key;
    if(group==="" || group==="tour" || group==="exit")return settings.stops[key]?.title || stations[settings.stops[key]?.source || key]?.[1] || key;
    const project=projects.find(p=>p.slug===key);
    return project?.isRanah?"Ranah Insight":project?.title || key;
  }
  return <>
    {working && <p role="status">Memuat versi…</p>}
    {error && <p role="alert">{error}</p>}
    <details className="cms-fold" open><summary>Statistik portofolio</summary>
      <label className="cms-period">Periode (WIB)
        <select value={days} onChange={e=>setDays(Number(e.target.value))}>
          <option value={0}>Keseluruhan</option><option value={7}>7 hari terakhir</option><option value={30}>30 hari terakhir</option>
        </select>
      </label>
      {days>0 && <p>Data lama tanpa tanggal hanya tersedia di Keseluruhan.</p>}
      {counts?<><p>{localTraffic?"Data lokal. ":""}Hitungan mencakup tindakan berulang. Pratinjau editor dikecualikan. Klik unduh menunjukkan permintaan PDF. Klik kontak hanya mencatat tindakan membuka atau menyalin.</p>
        {[["project","Studi kasus dibuka"],["download","Klik unduh CV"],["focus","Posisi dipilih"],["simulation","Klik simulasi"],["site","Klik situs proyek"],["tour","Tahap tur otomatis"],["demo","Demo dan situs sebelum pembaruan"],
          ["github","Klik GitHub proyek"],["contact","Klik kontak"],["","Bagian dibuka secara manual"],["exit","Bagian terakhir saat halaman ditutup"]].map(([group,title])=>{
          const rows=Object.entries(counts).filter(([key])=>group?key.startsWith(group+"/"):!key.includes("/")).sort((a,b)=>b[1]-a[1]);
          return <section key={group} className="mt-5">
            <h3 className="font-semibold">{title}</h3>
            {group==="exit" && <p>Perkiraan dari halaman yang mengirim sinyal saat ditutup atau ditinggalkan.</p>}
            {rows.length?<dl className="studio-counts">
              {rows.map(([key,value])=><div key={key}>
                <dt>{label(group,key.slice(key.indexOf("/")+1))}</dt><dd>{value}</dd>
              </div>)}
            </dl>:<p>Belum ada data.</p>}
          </section>;
        })}
      </>:<p>Statistik belum tersedia.</p>}
    </details>
    <details className="cms-fold"><summary>Riwayat publikasi</summary>
    {report && !versions && <p>Penyimpanan riwayat belum tersedia.</p>}
    {versions && <p>Delapan versi terakhir dapat dimuat sebagai draf. Semua bagian portofolio akan ikut dimuat.</p>}
    {versions?.length===0 && <p>Belum ada versi sebelumnya.</p>}
    {versions?.map(v=><div className="studio-row" key={v.revision}>
      <time dateTime={v.archived_at}>{new Date(v.archived_at).toLocaleString("id-ID")}</time>
      <button type="button" className="admin-button" onClick={()=>restore(v.revision)}>Muat sebagai draf</button>
    </div>)}
    </details>
  </>;
}

export function StudioPlaylist({settings,change,onBusy}) {
  const [error,setError]=useState("");
  const [working,setWorking]=useState(false);
  const {playlist}=settings;
  async function upload(e){
    const files=Array.from(e.target.files);
    e.target.value="";
    if(!files.length)return;
    if(playlist.length+files.length>50){setError("Playlist memuat maksimal 50 lagu.");return;}
    if(files.some(f=>f.size>4194304)){setError("Ukuran setiap MP3 maksimal 4 MB.");return;}
    setWorking(true);
    onBusy(true);
    setError("");
    try {
      const next=playlist.slice();
      for(const file of files){
        const {id}=await uploadStudioTrack(file);
        next.push({id,title:file.name.replace(/\.mp3$/i,"").trim().slice(0,80) || "Musik studio"});
        change("playlist",next.slice());
      }
    } catch(cause) {setError(cause.message);}
    finally {setWorking(false);onBusy(false);}
  }

  return <>
    <p>Unggahan tersedia untuk publik. Pilih musik yang boleh Anda bagikan. Lagu aktif paling atas dipilih saat kunjungan pertama. Lagu bawaan meliputi {new Intl.ListFormat("id").format(builtInMusic.map(song=>song.title))}.</p>
    <label>Tambah MP3, maksimal 4 MB per lagu<input type="file" multiple accept="audio/mpeg" onChange={upload}/></label>
    {playlist.map((song,i)=>{
      function edit(patch){change("playlist",playlist.map(s=>s.id===song.id?{...s,...patch}:s));}
      function shift(step){
        const next=playlist.slice();
        next.splice(i+step,0,...next.splice(i,1));change("playlist",next);
      }
      return <details className="studio-record" key={song.id}>
        <summary>{i+1} · {song.title} {song.enabled===false?"(nonaktif)":""}</summary>
        <label>Judul lagu<input maxLength={80} value={song.title} onChange={e=>edit({title:e.target.value})}/></label>
        <label>Artis<input maxLength={100} value={song.artist || ""} onChange={e=>edit({artist:e.target.value})}/></label>
        <label><input type="checkbox" checked={song.enabled!==false} onChange={e=>edit({enabled:e.target.checked})}/> Aktif</label>
        <ImageUpload label="Sampul lagu" value={song.cover || ""} onBusy={onBusy} onChange={cover=>edit({cover})}/>
        <div className="flex gap-2">
          <button type="button" className="admin-button" disabled={i===0} onClick={()=>shift(-1)}>Naik</button>
          <button type="button" className="admin-button" disabled={!playlist[i+1]} onClick={()=>shift(1)}>Turun</button>
          <button type="button" className="admin-button" onClick={()=>change("playlist",playlist.filter(t=>t.id!==song.id))}>Lepas lagu</button>
        </div>
      </details>;
    })}
    {working && <p role="status">Mengunggah musik…</p>}
    {error && <p role="alert">{error}</p>}
  </>;
}
