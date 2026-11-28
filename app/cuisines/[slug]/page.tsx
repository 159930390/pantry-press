import {notFound} from "next/navigation";
import {cuisines} from "../../../lib/cuisines";
import {CuisineDesk} from "../../../components/CuisineDesk";
import "../../atlas.css";
export function generateStaticParams(){return cuisines.map(c=>({slug:c.id}))}
export default async function Category({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params,c=cuisines.find(x=>x.id===slug);
  if(!c)notFound();
  return <CuisineDesk cuisine={c}/>;
}
