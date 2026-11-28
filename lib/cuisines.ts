import {root} from "./projects";
export const cuisines=[
  {id:"chinese",name:"中餐",en:"Chinese",restaurant:"DanDan Restaurant – Battersea",address:"Moat St, Nine Elms, London SW11 7EU",dish:"干煸四季豆",outline:[[0,.54],[.18,.44],[.40,.41],[.68,.44],[.91,.52],[1,.63],[1,.86],[.87,.99],[.18,.99],[0,.88]]},
  {id:"japan-korea",name:"日韩菜",en:"Japanese & Korean",restaurant:"Eat House 居食屋",address:"190 Goswell Rd, London EC1V 7DT",dish:"三文鱼刺身与寿司卷",outline:[[0,.57],[.12,.53],[.72,.53],[.94,.59],[.96,.86],[.89,.93],[0,.86]]},
  {id:"southeast",name:"东南亚",en:"Southeast Asian",restaurant:"Busaba Bond Street",address:"Bond Street, London W1U 1BU",dish:"泰式炒河粉",outline:[[0,.67],[.16,.61],[.38,.59],[.58,.61],[.72,.67],[.73,.78],[.62,.88],[.44,.94],[.23,.96],[0,.91]]},
  {id:"south",name:"南亚",en:"South Asian",restaurant:"Lahpet",address:"21 Slingsby Pl, London WC2E 9AB",dish:"汤面与半熟蛋",outline:[[.02,.39],[.09,.27],[.25,.18],[.45,.14],[.67,.15],[.84,.23],[.96,.36],[.99,.55],[.94,.71],[.79,.84],[.57,.91],[.33,.90],[.15,.81],[.04,.64]]},
  {id:"med",name:"中东与地中海餐",en:"Middle Eastern & Mediterranean",restaurant:"wildflower",address:"57 Pimlico Rd, London SW1W 8NE",dish:"番茄与罗勒",outline:[[0,.68],[.13,.60],[.36,.57],[.55,.59],[.70,.67],[.79,.76],[.78,.86],[.69,.94],[.48,.99],[.19,.98],[0,.90]]},
  {id:"europe",name:"欧洲西餐",en:"European",restaurant:"L’Escargot",address:"48 Greek St, London W1D 4EF",dish:"王后法式酥皮盅",outline:[[.15,.56],[.2,.47],[.28,.43],[.34,.43],[.42,.39],[.45,.34],[.5,.35],[.56,.40],[.59,.47],[.65,.53],[.68,.62],[.66,.78],[.61,.82],[.35,.83],[.22,.79],[.19,.69]]},
  {id:"americas",name:"美洲菜",en:"The Americas",restaurant:"Guido’s Grill",address:"179 Camberwell Rd, London SE5 0HB",dish:"混合烤肉拼盘",outline:[[.20,.52],[.66,.45],[.78,.52],[.85,.89],[.77,.93],[.10,.92],[.08,.86],[.13,.63]]},
  {id:"home",name:"家常菜",en:"Home cooking",restaurant:"",address:"",dish:"",outline:[]}
];
export type Cuisine=typeof cuisines[number];
export const icon=(id:string)=>root+"/cuisines/"+id+"-icon.webp";
export const seedPhoto=(c:Cuisine)=>c.dish?root+"/cuisines/"+c.id+".webp":"";
