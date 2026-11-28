// Print a selected food silhouette in three inks, preserving alpha outside it.
export async function dishPrint(src:string,outline:number[][]) {
  const photo=new Image();
  photo.src=src;
  await photo.decode();
  const canvas=document.createElement("canvas");
  const scale=680/Math.max(photo.width,photo.height);
  const w=canvas.width=Math.round(photo.width*scale),h=canvas.height=Math.round(photo.height*scale);
  const ctx=canvas.getContext("2d")!;
  ctx.beginPath();
  if(outline.length>=3){
    outline.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
    ctx.closePath();
  }else ctx.ellipse(w*.5,h*.5,w*.46,h*.44,0,0,Math.PI*2);
  ctx.clip();
  ctx.drawImage(photo,0,0,w,h);
  const img=ctx.getImageData(0,0,w,h),stamp=ctx.createImageData(w,h);
  let left=w,top=h,right=0,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,d=img.data;
    if(!d[i+3])continue;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    const lum=(d[i]*.30+d[i+1]*.59+d[i+2]*.11)/255;
    const dot=(Math.sin(x*1.05+y*.35)*Math.cos(y*.94-x*.28)+1)/2;
    const rgb=lum<.29?[61,42,37]:d[i]>d[i+1]*1.28?[166,57,40]:[184,139,68];
    const alpha=d[i+3];
    d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];
    d[i+3]=dot<lum*.78?0:alpha;
    stamp.data.set([164,56,40,(lum+dot*.18)<.70?alpha:0],i);
  }
  const cut=document.createElement("canvas");cut.width=right-left+1;cut.height=bottom-top+1;
  const print=(pixels:ImageData)=>{cut.getContext("2d")!.putImageData(pixels,-left,-top);return cut.toDataURL("image/png")};
  return {hero:print(img),stamp:print(stamp)};
}
