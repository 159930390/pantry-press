"use client";
import {LanguageSwitch,useLanguage} from "../components/Language";
import {AtlasLogin} from "../components/AtlasLogin";
import Link from "next/link";
import {cuisines,icon} from "../lib/cuisines";
import type {CSSProperties} from "react";
import "./atlas.css";
export default function Home(){const t=useLanguage();return <main className="atlas landing">
<AtlasLogin/><div className="mast"><b>Pantry Press</b><LanguageSwitch/></div>
<div className="orbit">
<div className="hub"><small>LONDON</small><h1>{t("餐桌图鉴","The Table Atlas")}</h1><i>{t("The Table Atlas","London Food Guide")}</i><p>{t("点选菜系，翻开一页","Choose a cuisine to open a page")}</p></div>
<div className="cuisine-orbit-track">{cuisines.map((c,i)=><div className="arm" key={c.id} style={{"--angle":(i*45-90)+"deg","--inverse":(90-i*45)+"deg"} as CSSProperties}><div className="joint"><div className="upright"><Link href={"/cuisines/"+c.id+"/"} className="ball"><img src={icon(c.id)} alt=""/><strong>{t(c.name,c.en)}</strong></Link></div></div></div>)}</div>
</div></main>}
