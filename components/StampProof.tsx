"use client";
import {useEffect,useRef,useState} from "react";
import {useLanguage} from "./Language";

export function useStampProof(){
  const t=useLanguage();
  const [images,setImages]=useState<{photo:string;stamp:string}|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const resolve=useRef<((accept:boolean)=>void)|null>(null);
  useEffect(()=>{
    if(images)dialog.current?.showModal();
    return ()=>dialog.current?.close();
  },[images]);
  useEffect(()=>()=>resolve.current?.(false),[]);
  function finish(accept:boolean){resolve.current?.(accept);resolve.current=null;setImages(null)}
  function confirmStamp(photo:string,stamp:string){
    return new Promise<boolean>(done=>{resolve.current=done;setImages({photo,stamp})});
  }
  const proofDialog=images&&<dialog className="stamp-proof" ref={dialog} aria-labelledby="stamp-proof-title" onCancel={e=>{e.preventDefault();finish(false)}}>
    <h2 id="stamp-proof-title">{t("确认菜品印章","Check your dish stamp")}</h2>
    <p>{t("这枚印章取自已核对的主图。请对照照片，确认菜品轮廓和关键细节。","This stamp was cut from the reviewed illustration. Compare its outline and details with your photo.")}</p>
    <div className="proof-images">{[images.photo,images.stamp].map((src,i)=><figure key={i}><img src={src} alt={i?t("单色印章","One-ink stamp"):t("参考照片","Reference photo")}/><figcaption>{i?t("单色印章","One-ink stamp"):t("参考照片","Reference photo")}</figcaption></figure>)}</div>
    <div className="proof-actions"><button type="button" onClick={()=>finish(false)}>{t("返回调整","Go back")}</button><button type="button" onClick={()=>finish(true)}>{t("轮廓准确，使用这枚印章","Use this stamp")}</button></div>
  </dialog>;
  return {confirmStamp,proofDialog};
}
