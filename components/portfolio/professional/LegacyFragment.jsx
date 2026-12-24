"use client";

import { useEffect } from "react";

// Old shared studio links use only a fragment, which never reaches the server.
export default function LegacyFragment(){
  useEffect(()=>{
    function redirect(){
      if(!location.hash || location.hash==="#choose")return;
      const url=new URL(location.href);
      url.searchParams.set("view","studio");
      location.replace(url.href);
    }
    redirect();
    window.addEventListener("hashchange",redirect);
    return ()=>window.removeEventListener("hashchange",redirect);
  },[]);
  return null;
}
