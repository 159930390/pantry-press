"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";

type Locale = "zh" | "en";
const Language = createContext({locale:"zh" as Locale, choose:(_value:Locale)=>{}});
export function LanguageProvider({children}:{children:ReactNode}){
  const [locale,setLocale]=useState<Locale>("zh");
  useEffect(()=>{
    try { if(localStorage.getItem("pantry-language")==="en") setLocale("en"); } catch {}
  },[]);
  useEffect(()=>{document.documentElement.lang=locale==="en"?"en":"zh-CN"},[locale]);
  function choose(value:Locale){
    setLocale(value);
    try {localStorage.setItem("pantry-language",value)} catch {}
  }
  return <Language.Provider value={{locale,choose}}>{children}</Language.Provider>;
}
const chinese=(zh:string,_en:string)=>zh;
const english=(_zh:string,en:string)=>en;
export function useLanguage(){
  const {locale}=useContext(Language);
  return locale==="en"?english:chinese;
}
export function LanguageSwitch(){
  const {locale,choose}=useContext(Language);
  return <div className="language-switch" role="group" aria-label={locale==="zh"?"界面语言":"Interface language"}>
    {(["zh","en"] as const).map(code=><button type="button" key={code} lang={code} aria-pressed={locale===code} onClick={()=>choose(code)}>{code==="zh"?"中文":"English"}</button>)}
  </div>;
}
