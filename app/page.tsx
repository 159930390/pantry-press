import {AtlasLogin} from "../components/AtlasLogin";
import Link from "next/link";
import {cuisines,icon} from "../lib/cuisines";
import type {CSSProperties} from "react";
import "./atlas.css";
export default function Home(){return <main className="atlas landing">
<AtlasLogin/><div className="mast"><b>Pantry Press</b><span>餐桌印务所</span></div>
<div className="orbit">
<div className="hub"><small>LONDON</small><h1>餐桌图鉴</h1><i>The Table Atlas</i><p>点选菜系，翻开一页</p></div>
<div className="cuisine-orbit-track">{cuisines.map((c,i)=><div className="arm" key={c.id} style={{"--angle":(i*45-90)+"deg","--inverse":(90-i*45)+"deg"} as CSSProperties}><div className="joint"><div className="upright"><Link href={"/cuisines/"+c.id+"/"} className="ball"><img src={icon(c.id)} alt=""/><strong>{c.name}</strong></Link></div></div></div>)}</div>
</div></main>}
