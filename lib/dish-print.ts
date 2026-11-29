import {cloud} from "./cloud";
import {requireSticker} from "./transparent";

type Stage="hero"|"stamp";
export type StampConfirmation=(photo:string,stamp:string)=>Promise<boolean>;
export type Proof=Partial<Record<Stage|"study",string>>;
import {selectedDish,reliefFromHero} from "./stamp-source";
export async function generateDishArt(photo:string,dish:string,outline:number[][],proof:Proof,status:(message:string)=>void,confirmStamp:StampConfirmation){
  if(!cloud)throw Error("生成服务尚未连接。");
  const client=cloud;
  const reference=await selectedDish(photo,outline);
  async function call(body:Record<string,unknown>){
    const {data,error}=await client.functions.invoke("press",{body:{...body,photos:[reference.photo],dish,outline:reference.outline}});
    if(error){
      const details=error.context instanceof Response?await error.context.json().catch(()=>null):null;
      throw Error(details?.error||error.message);
    }
    return data;
  }
  if(!proof.study){
    status("正在辨认菜品轮廓、器皿和摆盘…");
    const result=await call({stage:"dish-study"});
    if(!result.study)throw Error("无法辨认照片主体，请重新选取菜品。");
    proof.study=result.study;
  }
  for(const kind of ["hero","stamp"] as const){
    if(proof[kind])continue;
    const label=kind==="hero"?"复古孔版主图":"单色手工印章";
    let correction="";
    for(let attempt=0;attempt<2;attempt++){
      status((attempt?"正在修订":"正在生成")+label+"…");
      const useRelief=kind==="stamp"&&attempt===1;
      const raw=useRelief?await reliefFromHero(proof.hero!):(await call({stage:"dish-"+kind,study:proof.study,correction})).src;
      let src:string;
      try{src=await requireSticker(raw,label,kind==="stamp"?"#A43828":undefined,true)}
      catch(e){if(attempt)throw e;correction="Return a 1024x1024 transparent PNG. Make the subject large and legible with clear margins on all edges.";continue}
      status("正在对照原照片检查"+label+"…");
      const review=await call({stage:"dish-review",kind,study:proof.study,art:src});
      if(review.pass===true){proof[kind]=src;break}
      correction=typeof review.correction==="string"?review.correction:"Preserve the original dish silhouette and print style.";
      if(useRelief){
        if(await confirmStamp(reference.photo,src)){proof.stamp=src;break}
        throw Error("印章未采用。可调整参考照片或菜品范围后再试。");
      }
      if(attempt)throw Error(label+"未通过原图对照，请重试或重新选择菜品轮廓。");
    }
  }
  return {hero:proof.hero!,stamp:proof.stamp!};
}
