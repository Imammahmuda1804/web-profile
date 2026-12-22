// Check consecutive MPEG Layer III frames, skipping any leading ID3v2 tag.
export function isStudioMP3(bytes) {
  let offset=0;
  if(bytes[0]===73 && bytes[1]===68 && bytes[2]===51) {
    if(bytes.length<10 || bytes.subarray(6,10).some(value=>value>=128)) return false;
    offset=10+bytes.subarray(6,10).reduce((n,value)=>n*128+value,0);
    if(bytes[3]===4 && (bytes[5]&16)) offset+=10;
  }
  let frames=0;
  while(offset+4<=bytes.length) {
    const [marker,b,c]=bytes.subarray(offset,offset+3);
    if(bytes.length-offset===128 && marker===84 && b===65 && c===71) break;
    const version=(b>>3)&3,rateIndex=(c>>2)&3;
    if(marker!==255 || (b&224)!==224 || version===1 || ((b>>1)&3)!==1 || rateIndex===3) return false;
    const bitrate=(version===3?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[c>>4];
    if(!bitrate) return false;
    const rate=[44100,48000,32000][rateIndex]/(version===3?1:version===2?2:4);
    offset+=Math.floor((version===3?144000:72000)*bitrate/rate)+((c>>1)&1);
    if(offset>bytes.length) return false;
    frames++;
  }
  return frames>=3;
}
