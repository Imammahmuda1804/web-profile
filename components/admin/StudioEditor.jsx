"use client";

import { useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FiArrowDown, FiArrowUp, FiEye } from "react-icons/fi";
import { stations, stopIds, studioSettings, moods } from "@/lib/studioTour.mjs";
import { StudioPlaylist } from "./StudioContent";
import StudioGallery from "./StudioGallery";

const Studio=dynamic(()=>import("../portfolio/studio/Studio"),{ssr:false});

function Slider({label,value,min,max,onChange,unit="%"}) {
  return <label>{label} <output>{value}{unit}</output>
    <input type="range" min={min} max={max} value={value} onChange={e=>onChange(e.target.valueAsNumber)}/>
  </label>;
}

export function Preview({portfolio,id,close,mobile}) {
  const dialog=useRef(null);
  const frame=useRef(null);
  const [lang,setLang]=useState("id");
  useLayoutEffect(()=>{
    const node=dialog.current;
    node.showModal();
    function message(event) {
      if(!frame.current || event.source!==frame.current.contentWindow || event.origin!==location.origin) return;
      if(event.data?.type==="studio-ready") event.source.postMessage({type:"studio-draft",portfolio,id},location.origin);
      if(event.data?.type==="studio-close") close();
    }
    window.addEventListener("message",message);
    return ()=>{node.close();window.removeEventListener("message",message);};
  },[portfolio,id,close]);
  return <dialog className="studio-preview" aria-label="Pratinjau studio" ref={dialog} onCancel={e=>{
    e.preventDefault();
    if(e.target===dialog.current) close();
  }}>
    {mobile?<div className="studio-device"><iframe title="Pratinjau ponsel" ref={frame} src="/admin/studio-preview"/>
      <button type="button" className="admin-button" onClick={close}>Tutup pratinjau</button></div>:
      <Studio preview lang={lang} initialStop={id} data={portfolio} onExit={close}
        onLanguage={()=>setLang(lang==="en"?"id":"en")}/>}
  </dialog>;
}

export default function StudioEditor({portfolio,onChange,onBusy}) {
  const settings=studioSettings(portfolio.studio);
  const [selected,setSelected]=useState(settings.order[0]);
  const [preview,setPreview]=useState(false);
  const stop=settings.stops[selected];
  const index=settings.order.indexOf(selected);
  function change(key,value) {onChange({...settings,[key]:value,...(key==="playlist"?{track:null}:{})});}
  function edit(key,value) {change("stops",{...settings.stops,[selected]:{...stop,[key]:value}});}
  function move(step) {
    const order=settings.order.slice();
    order.splice(index,1);
    order.splice(index+step,0,selected);
    change("order",order);
  }
  return <>
    <section className="studio-editor">
      <div className="studio-row">
        <h2>Tur studio</h2>
        <button type="button" className="admin-button" onClick={()=>setPreview("desktop")}><FiEye/>Pratinjau draf</button>
        <button type="button" className="admin-button" onClick={()=>setPreview("mobile")}>Pratinjau ponsel</button>
      </div>
      <p>Tur dimulai dari ikhtisar. Objek yang disembunyikan atau belum memiliki konten dilewati. Pratinjau membuka objek yang dipilih jika tersedia.</p>
      <div className="studio-row">
        <label>Urutan objek
          <select value={selected} onChange={e=>setSelected(e.target.value)}>
            {settings.order.map((id,i)=><option key={id} value={id}>{i+1}. {stations[id][0]}{!settings.stops[id].visible?" (tersembunyi)":""}</option>)}
          </select>
        </label>
        <button className="admin-button" type="button" aria-label="Pindah ke atas" disabled={!index} onClick={()=>move(-1)}><FiArrowUp/></button>
        <button className="admin-button" type="button" aria-label="Pindah ke bawah" disabled={index===settings.order.length-1} onClick={()=>move(1)}><FiArrowDown/></button>
      </div>
      <label><input type="checkbox" checked={stop.visible} onChange={e=>edit("visible",e.target.checked)}/> Aktifkan {stations[selected][0].toLowerCase()}</label>
      <label><input type="checkbox" checked={stop.animation} onChange={e=>edit("animation",e.target.checked)}/> Animasikan perpindahan ke objek ini</label>
      <label><input type="checkbox" disabled={!stop.visible} checked={stop.inTour} onChange={e=>edit("inTour",e.target.checked)}/> Sertakan saat menggulir. Jika tidak dicentang, objek tetap bisa dipilih langsung.</label>
      <details className="cms-fold"><summary>Konten dan kamera objek</summary>
      <div className="studio-fields">
        <label>Sumber konten<select value={stop.source} onChange={e=>edit("source",e.target.value)}>
          {stopIds.map(id=><option key={id} value={id}>{stations[id][1]}</option>)}
        </select></label>
        <label>Posisi teks di desktop<select value={stop.side} onChange={e=>edit("side",e.target.value)}>
          <option value="auto">Otomatis</option><option value="left">Kiri</option><option value="right">Kanan</option>
        </select></label>
        <label>Gaya kartu objek ini<select value={stop.layer || ""} onChange={e=>edit("layer",e.target.value || undefined)}>
          <option value="">Ikuti gaya studio</option><option value="card">Kartu melayang</option><option value="archive">Kartu arsip</option>
        </select></label>
        {["","_en"].map((suffix,i)=><label key={suffix}>Judul {i?"Inggris":"Indonesia"}
          <input maxLength={48} value={stop["title"+suffix]} placeholder={stations[stop.source][1+i]}
            onChange={e=>edit("title"+suffix,e.target.value)}/></label>)}
        {["","_en"].map((suffix,i)=><label key={suffix}>Catatan {i?"Inggris":"Indonesia"}
          <textarea maxLength={260} rows={3} value={stop["text"+suffix]} placeholder="Gunakan teks dari sumber"
            onChange={e=>edit("text"+suffix,e.target.value)}/></label>)}
        <Slider label="Perbesaran" value={stop.zoom} min={75} max={130} onChange={v=>edit("zoom",v)}/>
        <Slider label="Sudut horizontal" value={stop.angle} min={-20} max={20} unit="°" onChange={v=>edit("angle",v)}/>
        <Slider label="Sudut vertikal" value={stop.pitch} min={-12} max={12} unit="°" onChange={v=>edit("pitch",v)}/>
      </div>
      </details>
      <details className="cms-fold"><summary>Suasana, suara, dan gerakan</summary><div className="studio-editor">
      <div className="studio-fields">
        <label>Suasana awal<select value={settings.light==="system"?"system":settings.mood}
          onChange={e=>onChange({...settings,light:e.target.value==="system"?"system":e.target.value==="midnight"?"night":"day",
            mood:e.target.value==="system"?"golden":e.target.value})}>
          <option value="system">Ikuti perangkat</option>
          {Object.entries(moods).map(([key,names])=><option key={key} value={key}>{names[0]}</option>)}
        </select></label>
        <Slider label="Kecerahan" value={settings.brightness} min={65} max={130} onChange={v=>change("brightness",v)}/>
        <Slider label="Perpindahan kamera" value={settings.duration} min={350} max={1600} unit=" ms" onChange={v=>change("duration",v)}/>
        <label>Gaya kartu<select value={settings.layer} onChange={e=>change("layer",e.target.value)}>
          <option value="card">Kartu melayang</option><option value="archive">Kartu arsip</option>
        </select></label>
        <Slider label="Volume efek" value={settings.volume} min={0} max={100} onChange={v=>change("volume",v)}/>
        <Slider label="Volume musik" value={settings.musicVolume} min={0} max={100} onChange={v=>change("musicVolume",v)}/>
      </div>
      <label><input type="checkbox" checked={settings.audio} onChange={e=>change("audio",e.target.checked)}/> Izinkan pengunjung mengaktifkan suara</label>
      <label><input type="checkbox" checked={settings.ambience} onChange={e=>change("ambience",e.target.checked)}/> Izinkan pengunjung mengaktifkan suara lingkungan</label>
      <label><input type="checkbox" checked={settings.guidedTour} onChange={e=>change("guidedTour",e.target.checked)}/> Tampilkan tur singkat di beranda</label>
      <label><input type="checkbox" checked={settings.automaticLight} onChange={e=>change("automaticLight",e.target.checked)}/> Sesuaikan cahaya dengan waktu Padang (WIB) secara bawaan</label>
      <label><input type="checkbox" checked={settings.intro} onChange={e=>change("intro",e.target.checked)}/> Animasi pembuka pada kunjungan pertama</label>
      </div></details>
      <details className="cms-fold"><summary>Playlist musik</summary>
        <div className="studio-editor"><StudioPlaylist {...{settings,change,onBusy}}/></div>
      </details>
      <StudioGallery {...{settings,change,onBusy}}/>
    </section>
    {preview && <Preview mobile={preview==="mobile"} portfolio={portfolio} id={selected} close={()=>setPreview(false)}/>}
  </>;
}
