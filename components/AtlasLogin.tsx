"use client";
import {useEffect} from "react";
import {cloud} from "../lib/cloud";
import {cuisines} from "../lib/cuisines";
import {root} from "../lib/projects";
export function AtlasLogin(){
  useEffect(()=>{
    if(!cloud)return;
    const key="pantry-cuisine-return",category=localStorage.getItem(key);
    // Initializing the shared client on the landing page also consumes email callbacks.
    cloud.auth.getSession().then(({data})=>{
      if(!data.session||!category||!cuisines.some(c=>c.id===category))return;
      localStorage.removeItem(key);
      location.replace(root+"/cuisines/"+category+"/");
    });
  },[]);
  return null;
}
