// Keep enough context around a hand-selected dish for its vessel to remain identifiable.
export async function selectedDish(photo:string,outline:number[][]){
  if(outline.length<3)return {photo,outline};
  const img=new Image();img.src=photo;await img.decode();
  const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
  const pad=.07, left=Math.max(0,Math.min(...xs)-pad),top=Math.max(0,Math.min(...ys)-pad);
  const width=Math.min(1,Math.max(...xs)+pad)-left,height=Math.min(1,Math.max(...ys)+pad)-top;
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(width*img.width));c.height=Math.max(1,Math.round(height*img.height));
  c.getContext("2d")!.drawImage(img,left*img.width,top*img.height,width*img.width,height*img.height,0,0,c.width,c.height);
  return {photo:c.toDataURL("image/jpeg",.88),outline:outline.map(([x,y])=>[(x-left)/width,(y-top)/height])};
}

// Use the reviewed illustration's alpha boundary and largest ink shapes as a relief plate.
export async function reliefFromHero(src:string){
  const img=new Image();img.src=src;await img.decode();
  const c=document.createElement("canvas");const side=1024;c.width=c.height=side;
  const ctx=c.getContext("2d")!;const scale=(side-48)/Math.max(img.width,img.height);
  const w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,(side-w)/2,(side-h)/2,w,h);
  const pixels=ctx.getImageData(0,0,side,side),d=pixels.data;
  const tones=new Uint8Array(side*side),mask=new Uint8Array(tones.length),hist=new Uint32Array(256);
  let count=0;
  for(let i=0;i<tones.length;i++){
    const j=i*4;tones[i]=Math.round(.299*d[j]+.587*d[j+1]+.114*d[j+2]);
    if(d[j+3]>=128){mask[i]=1;hist[tones[i]]++;count++}
  }
  let threshold=0,sum=0;
  while(threshold<255&&sum+hist[threshold]<count*.43){sum+=hist[threshold++];}
  for(let i=0;i<tones.length;i++){
    const rim=!mask[i-5]||!mask[i+5]||!mask[i-5*side]||!mask[i+5*side];
    d[i*4]=164;d[i*4+1]=56;d[i*4+2]=40;
    d[i*4+3]=mask[i]&&(rim||tones[i]<=threshold)?255:0;
  }
  ctx.putImageData(pixels,0,0);
  return c.toDataURL("image/png");
}
