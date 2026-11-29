// Check decoded pixels, since PNG files can also contain fully opaque artwork.
export async function requireSticker(src:string,label:string,ink?:string,printArt=false):Promise<string>{
  if(typeof src!=="string" || !src.startsWith("data:image/png;base64,")) throw Error(label+"没有返回 PNG。");
  const image=new Image();
  image.src=src;
  await image.decode();
  if(printArt && Math.min(image.naturalWidth,image.naturalHeight)<1024)
    throw Error(label+"分辨率不足，请重新生成。");
  const probe=document.createElement("canvas");
  probe.width=128;
  probe.height=128;
  const ctx=probe.getContext("2d");
  if(!ctx) throw Error("无法检查贴图透明度。");
  ctx.drawImage(image,0,0,128,128);
  const pixels=ctx.getImageData(0,0,128,128).data;
  let clear=0,solid=0,border=0;
  for(let y=0;y<128;y++){
    for(let x=0;x<128;x++){
      const alpha=pixels[(y*128+x)*4+3];
      if(alpha<8){
        clear++;
        if(x===0||y===0||x===127||y===127) border++;
      }else if(alpha>64) solid++;
    }
  }
  if(clear<164 || solid<16 || border<64) throw Error(label+"未通过透明底检查，请重新生成。");
  if(printArt && (solid<820 || clear<820 || border<440))
    throw Error(label+"主体过小或透明边距不足。");
  if(!ink) return src;
  probe.width=image.naturalWidth;
  probe.height=image.naturalHeight;
  ctx.drawImage(image,0,0);
  const full=ctx.getImageData(0,0,probe.width,probe.height);
  const rgb=parseInt(ink.slice(1),16);
  let inked=0;
  for(let i=0;i<full.data.length;i+=4){
    // The model sometimes draws the carved gaps as white ink inside a transparent sticker.
    const paper=Math.min(full.data[i],full.data[i+1],full.data[i+2])>=225;
    const alpha=full.data[i+3]>=128&&!paper?255:0;
    full.data[i]=rgb>>16;
    full.data[i+1]=(rgb>>8)&255;
    full.data[i+2]=rgb&255;
    full.data[i+3]=alpha;
    if(alpha)inked++;
  }
  if(inked<probe.width*probe.height*.04)throw Error(label+"有效印色面积不足。");
  ctx.putImageData(full,0,0);
  return probe.toDataURL("image/png");
}
