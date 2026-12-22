import { FiArrowDown, FiArrowUp, FiTrash2 } from "react-icons/fi";

export default function ProjectListControls({items,index,name,onChange}) {
  function move(step){
    const next=items.slice();
    next.splice(index+step,0,...next.splice(index,1));
    onChange(next);
  }
  return <div className="flex flex-wrap gap-2" role="group" aria-label={name+" "+(index+1)}>
    <button className="admin-button" type="button" disabled={index===0} onClick={()=>move(-1)}><FiArrowUp aria-hidden/>Naik</button>
    <button className="admin-button" type="button" disabled={index===items.length-1} onClick={()=>move(1)}><FiArrowDown aria-hidden/>Turun</button>
    <button className="admin-button cms-danger" type="button" onClick={()=>onChange(items.filter((_,i)=>i!==index))}>
      <FiTrash2 aria-hidden/>Hapus {name}
    </button>
  </div>;
}
