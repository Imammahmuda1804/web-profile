import { useLayoutEffect, useRef } from "react";
import { FiCheck, FiChevronDown, FiSliders, FiX } from "react-icons/fi";

const allRoles=en=>en?"All roles":"Semua bidang";

export function RoleButton({role,en,expanded,onOpen}){
  const title=role?.title || allRoles(en);
  return <button type="button" className="focus-trigger" aria-haspopup="dialog" aria-expanded={expanded}
    aria-label={(en?"Target role, ":"Fokus lamaran, ")+title}
    onClick={event=>onOpen(event.currentTarget)}>
    <FiSliders aria-hidden="true"/>
    <span>{en?"Focus":"Fokus"}</span>
    <b>{title}</b>
    <FiChevronDown aria-hidden="true"/>
  </button>;
}

export function RolePicker({anchor,roles,role,en,choose,close}){
  const dialog=useRef(null);
  const list=useRef(null);
  const options=[null,...roles];

  useLayoutEffect(()=>{
    const node=dialog.current;
    function position(){
      const box=anchor.getBoundingClientRect();
      const gap=8,margin=12;
      const below=window.innerHeight-box.bottom-gap-margin;
      const above=box.top-gap-margin;
      const flip=below<node.scrollHeight && above>below;
      node.style.setProperty("--picker-x",Math.max(margin,Math.min(box.left,window.innerWidth-node.offsetWidth-margin))+"px");
      node.style.setProperty("--picker-y",flip?"auto":box.bottom+gap+"px");
      node.style.setProperty("--picker-bottom",flip?window.innerHeight-box.top+gap+"px":"auto");
      node.style.setProperty("--picker-height",(flip?above:below)+"px");
    }
    node.showModal();
    position();
    list.current.querySelector('[aria-selected="true"]').focus();
    window.addEventListener("resize",position);
    return ()=>{
      window.removeEventListener("resize",position);
      node.close();
    };
  },[anchor]);

  function keys(event){
    const rows=Array.from(list.current.children);
    const index=rows.indexOf(event.target);
    const to={ArrowDown:(index+1)%rows.length,ArrowUp:(index+rows.length-1)%rows.length,Home:0,End:rows.length-1};
    if(!Object.hasOwn(to,event.key))return;
    event.preventDefault();
    rows[index].tabIndex=-1;
    rows[to[event.key]].tabIndex=0;
    rows[to[event.key]].focus();
  }
  return <dialog className="focus-picker" ref={dialog} aria-labelledby="focus-heading" aria-describedby="focus-caption"
    onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===dialog.current)close();}}>
    <div className="focus-content">
      <header>
        <h2 id="focus-heading">{en?"Target role":"Fokus lamaran"}</h2>
        <button type="button" onClick={close} aria-label={en?"Close":"Tutup"}><FiX/></button>
      </header>
      <p id="focus-caption">{en?"Choose a role to see relevant work and the matching CV.":"Pilih posisi untuk melihat bukti kerja dan CV yang sesuai."}</p>
      <div role="listbox" aria-labelledby="focus-heading" ref={list} onKeyDown={keys}>
        {options.map(row=>{
          const selected=row?row.role===role?.role:!role;
          return <button type="button" role="option" key={row?"role-"+row.role:"all"}
            aria-selected={selected} tabIndex={selected?0:-1} onClick={()=>choose(row)}>
            {row?.title || allRoles(en)}
            {selected && <FiCheck aria-hidden="true"/>}
          </button>;
        })}
      </div>
    </div>
  </dialog>;
}
