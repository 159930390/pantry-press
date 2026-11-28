import {cloud} from "./cloud";
import {requireSticker} from "./transparent";

type Stage="hero"|"stamp";
type Proof=Partial<Record<Stage|"study",string>>;
export async function generateDishArt(photo:string,dish:string,outline:number[][],proof:Proof,status:(message:string)=>void){
  if(!cloud)throw Error("生成服务尚未连接。");
  const client=cloud;
  async function call(body:Record<string,unknown>){
    const {data,error}=await client.functions.invoke("press",{body:{...body,photos:[photo],dish,outline}});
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
      const result=await call({stage:"dish-"+kind,study:proof.study,correction});
      let src:string;
      try{src=await requireSticker(result.src,label,kind==="stamp"?"#A43828":undefined,true)}
      catch(e){if(attempt)throw e;correction="Return a 1024x1024 transparent PNG. Make the subject large and legible with clear margins on all edges.";continue}
      status("正在对照原照片检查"+label+"…");
      const review=await call({stage:"dish-review",kind,study:proof.study,art:src});
      if(review.pass===true){proof[kind]=src;break}
      correction=typeof review.correction==="string"?review.correction:"Preserve the original dish silhouette and print style.";
      if(attempt)throw Error(label+"未通过原图对照，请重试或重新选择菜品轮廓。");
    }
  }
  return {hero:proof.hero!,stamp:proof.stamp!};
}
