import { useEffect, useRef, useState } from "react";

const labels={ok:"Aktif",redirect:"Dialihkan",unknown:"Periksa manual",missing:"Tidak ditemukan"};
export default function LinkReport(){
  const [items,setItems]=useState([]);
  const [status,setStatus]=useState("");
  const [loading,setLoading]=useState(false);
  const task=useRef(null);
  useEffect(()=>()=>task.current?.abort(),[]);
  async function run(){
    const {signal}=task.current=new AbortController();
    setLoading(true);
    setItems([]);
    setStatus("Memeriksa tautan…");
    const results=[];
    try{
      for(;;){
        const response=await fetch("/api/admin/links?start="+results.length,{method:"POST",signal});
        const body=await response.json();
        if(!response.ok)throw Error();
        results.push(...body.items);
        setItems([...results]);
        setStatus(results.length+" dari "+body.total+" tautan diperiksa.");
        if(!body.items.length || results.length>=body.total)break;
      }
      const missing=results.filter(item=>item.state==="missing").length;
      setStatus(results.length+" tautan diperiksa. "+missing+" tidak ditemukan. "+
        results.filter(item=>item.state==="unknown").length+" perlu dicek manual.");
    }catch{setStatus(signal.aborted?"Pemeriksaan dihentikan.":"Pemeriksaan gagal. Silakan coba lagi.");}
    finally{setLoading(false);}
  }
  return <section className="cms-settings">
    <h2>Tautan terbit</h2>
    <p>Periksa proyek, sertifikat, dan profil sosial. Beberapa situs membatasi pemeriksaan otomatis. Periksa sendiri tujuan pengalihan dan tautan yang memerlukan login.</p>
    <button className="admin-button" type="button" onClick={loading?()=>task.current?.abort():run}>{loading?"Hentikan":"Periksa tautan"}</button>
    <p role="status">{status}</p>
    <ul className="cms-link-report">
      {[...items].sort((a,b)=>Number(a.state==="ok")-Number(b.state==="ok")).map(item=><li key={item.url}>
        <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
        <span>{labels[item.state]}{item.code?" · "+item.code:""}</span>
      </li>)}
    </ul>
  </section>;
}
