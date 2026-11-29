"use client";
import {useStampProof} from "./StampProof";
import {english} from "../lib/english";
import {LanguageSwitch,useLanguage} from "./Language";

import Link from "next/link";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import {Board} from "./Board";
import {Studio} from "./Studio";
import {type Cuisine,seedPhoto,icon} from "../lib/cuisines";
import {draft,projects,root,type Folio} from "../lib/projects";
import {generateDishArt} from "../lib/dish-print";
import {photoFile} from "../lib/local";
import {cloud} from "../lib/cloud";

type Entry={id:string;name:string;address:string;sheet:Folio};
function first(c:Cuisine):Entry{
  if(c.id==="home")return {id:"seed-0",name:projects[0].title,address:"",sheet:projects[0]};
  return {id:"seed",name:c.restaurant,address:c.address,sheet:{...draft([seedPhoto(c)]),title:c.restaurant,en:c.dish,hero:root+"/cuisines/"+c.id+"-hero.webp",stamp:root+"/cuisines/"+c.id+"-stamp.webp"}};
}
export function CuisineDesk({cuisine:c}:{cuisine:Cuisine}){const t=useLanguage();const {confirmStamp,proofDialog}=useStampProof();
  const home=c.id==="home";
  const [drawing,setDrawing]=useState(false);
  const [entry,setEntry]=useState(()=>first(c)),[turn,setTurn]=useState(0),[note,setNote]=useState(""),[busy,setBusy]=useState(false);
  const [photos,setPhotos]=useState<string[]>([]),[name,setName]=useState(""),[address,setAddress]=useState(""),[dish,setDish]=useState(""),[points,setPoints]=useState<number[][]>([]);
  const [email,setEmail]=useState(""),[signed,setSigned]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null),formBox=useRef<HTMLDetailsElement>(null);
  const lock=useRef(false);
  const proof=useRef<{key:string;art:Partial<Record<'study'|'hero'|'stamp',string>>}>({key:'',art:{}});
  useEffect(()=>{if(!cloud)return;const {data}=cloud.auth.onAuthStateChange((_e,s)=>setSigned(!!s));return()=>data.subscription.unsubscribe()},[]);
  function open(e:Entry){setEntry(e);setTurn(t=>t+1)}
  async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setNote("");try{await fn()}catch(e){setNote(e instanceof Error?e.message:"操作失败，请重试。")}finally{lock.current=false;setBusy(false)}}
  async function draw(){
    if(!cloud)throw Error("推荐库尚未连接。");
    setDrawing(true);
    try {
      const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const [{data,error}]=await Promise.all([cloud.rpc("draw_cuisine_card",{category_key:c.id,previous_id:entry.id.startsWith("seed")?null:entry.id}),new Promise<void>(resolve=>window.setTimeout(resolve,reduced?0:900))]);
    if(error)throw Error(error.message);
    if(data?.length){open(data[0]);return}
    if(home){const choices=projects.map((sheet,i)=>({id:"seed-"+i,name:sheet.title,address:"",sheet})).filter(x=>x.id!==entry.id);open(choices[Math.floor(Math.random()*choices.length)]);return}
    if(entry.id!=="seed"){open(first(c));return}
    setNote("本菜系目前只有这张首卡。欢迎加入你的餐食推荐。");
    } finally {setDrawing(false)}
  }
  async function publish(){
    if(!cloud||!signed)throw Error("请先用邮箱登录。");
    if(!photos.length)throw Error("请选择一至六张餐食照片。");
    if(points.length>0&&points.length<3)throw Error("至少点选三个轮廓点，或清除选点让模型识别主体。");
    const key=JSON.stringify([photos[0],dish.trim(),points]);
    if(proof.current.key!==key)proof.current={key,art:{}};
    const art=await generateDishArt(photos[0],dish.trim(),points,proof.current.art,setNote,confirmStamp);
    const sheet={...draft(photos),title:name.trim(),en:dish.trim(),...art};
    setNote("两张贴图已完成，正在发布…");
    const {data,error}=await cloud.from("cuisine_cards").insert({cuisine:c.id,name:sheet.title,address:address.trim(),sheet}).select("id").single();
    if(error)throw Error(error.message);
    open({id:data.id,name:sheet.title,address:address.trim(),sheet});setName("");setDish("");setAddress("");setPhotos([]);setPoints([]);proof.current={key:'',art:{}};if(formBox.current)formBox.current.open=false;setNote("推荐卡已发布。");
  }
  const drawArt=[entry.sheet.hero||icon(c.id),entry.sheet.stamp||icon(c.id),icon(c.id)];
  const drawPages=drawing&&<div className="drawRoll" aria-hidden="true">
    {[0,1,2,3,4].map((page)=><div className="drawLeaf" key={page} style={{"--delay":([0,95,205,345,515][page])+"ms",zIndex:5-page} as CSSProperties}>
      <div className="drawFace"><strong>{t(c.name,c.en)}</strong><img src={drawArt[page%3]} alt=""/></div>
    </div>)}
    <i className="drawAxle"/>
  </div>;
  const dest=encodeURIComponent(entry.name+", "+entry.address);
  return <>{proofDialog}<div className="atlas category"><div className="mast"><Link href="/">{t("← 餐桌图鉴","\u2190 Table Atlas")}</Link><b>Pantry Press</b><LanguageSwitch/></div>
    <header className="categoryHead"><div><small>{t(c.en,"THE TABLE ATLAS")}</small><h1>{t(c.name,c.en)}</h1></div><button type="button" className="pressKey" disabled={busy} onClick={()=>run(draw)}>{drawing?t("翻页中…","Drawing…"):home?t("随机抽取食谱","Draw a recipe"):t("随机抽取推荐","Draw a recommendation")} ↻</button></header>
    {home&&drawing&&<div className="recipeRollAnchor">{drawPages}</div>}
    {!home&&<div className="flipFrame">{drawPages}<div key={turn} className="pressSheet page"><Board restaurant folio={entry.sheet} onChange={sheet=>setEntry(e=>({...e,sheet}))} exportRef={canvas}/>
      <a className="locationSlip" target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps/dir/?api=1&destination="+dest} aria-label={t("用 Google 地图导航到 ","Google Maps directions to ")+entry.name}>
        <iframe tabIndex={-1} aria-hidden="true" title={entry.name+" 位置"} loading="lazy" src={"https://maps.google.com/maps?q="+dest+"&z=15&output=embed"}/><span><b>{t("前往餐厅 ↗","Directions \u2197")}</b> {entry.address}</span></a></div></div>}
    <p role="status" aria-live="polite">{t(note,english(note))}</p>
    {!home&&<details ref={formBox} className="submitBox"><summary>{t("＋ 推荐一家餐厅","\uff0b Recommend a restaurant")}</summary>
      {!signed&&<form onSubmit={e=>{e.preventDefault();void run(async()=>{if(!cloud)throw Error("推荐库尚未连接。");const {error}=await cloud.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+root+"/"}});if(error)throw Error(error.message);localStorage.setItem("pantry-cuisine-return",c.id);setNote("请查收登录邮件，登录后返回本菜系投稿。")})}}><label>{t("登录邮箱","Email address")}<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button disabled={busy}>{t("发送登录链接","Send sign-in link")}</button></form>}
      {signed&&<form onSubmit={e=>{e.preventDefault();void run(publish)}}><fieldset disabled={busy}><label>{t("餐厅名称","Restaurant name")}<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><label>{t("餐厅地址或经纬度","Restaurant address or coordinates")}<input required maxLength={250} value={address} onChange={e=>setAddress(e.target.value)}/></label><label>{t("推荐菜品","Recommended dish")}<input required maxLength={80} value={dish} onChange={e=>setDish(e.target.value)}/></label>
      <label>{t("餐食照片（1–6 张）","Food photos (1\u20136)")}<input type="file" accept="image/*" multiple onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";void run(async()=>{if(!files.length||files.length>6)throw Error("请选择一至六张照片。");setPhotos(await Promise.all(files.map(photoFile)));setPoints([])})}}/></label>
      {photos.length>0&&<><p>{t("已选 "+photos.length+" 张。模型将识别第一张照片中的菜品。多人餐桌可点选菜品轮廓指定主体。",photos.length+" selected. The first photo supplies the artwork. Tap around a dish to select it.")}</p><div className="trace" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setPoints([...points,[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]])}}><img src={photos[0]} alt={t("选择菜品轮廓","Select the dish outline")}/><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points={points.map(([x,y])=>x*100+","+y*100).join(" ")} fill="#aa372944" stroke="#fff" strokeWidth=".7"/>{points.map(([x,y],i)=><circle key={i} cx={x*100} cy={y*100} r="1" fill="#a43828"/>)}</svg></div><button type="button" onClick={()=>setPoints([])}>{t("清除选点","Clear selection")}</button></>}
      <p>{t("发布时会调用云端模型生成并校验两张透明贴图，使用已开通的生图额度。","Publishing uses your image credits to generate and check two transparent illustrations.")}</p><button className="pressKey" disabled={!photos.length}>{t("生成贴图并公开加入"+c.name+"推荐","Generate artwork and publish recommendation")}</button></fieldset></form>}</details>}</div>
    {home&&<div className="recipeFlip" key={turn}><Studio shared={entry.sheet}/></div>}</>;
}
