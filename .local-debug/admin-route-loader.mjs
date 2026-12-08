import { existsSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function resolve(specifier, context, nextResolve) {
 if(specifier==='server-only')return {url:'data:text/javascript,export {}',shortCircuit:true};
 if(specifier==='next/server')return nextResolve('next/server.js',context);
 if(specifier.startsWith('@/')||specifier.startsWith('./adminConfiguration')){
   const path=specifier.startsWith('@/')?pathToFileURL(pathResolve(specifier.slice(2))):new URL(specifier,context.parentURL);
   const url=path.pathname.match(/\.[cm]?[jt]sx?$/)?path:new URL(path.href+'.js');
   if(existsSync(url)) return nextResolve(url.href,context);
 }
 return nextResolve(specifier,context);
}
