import {PIZZAS,CATALOG,BORDERS,ORIGINAL_CATUPIRY} from "./menu.js";
export const money = cents => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
export const pizzaById = id => PIZZAS.find(p=>p.id===Number(id));
export const productById = id => CATALOG.find(p=>p.id===Number(id));
export const sizeLabel = size => ({grande:"Grande",broto:"Broto",unidade:"Unidade",inteira:"Inteira",meia:"Meia"})[size]??"Grande";
export function itemSize(item) {
 const p=productById(item.first);
 return p&&Object.hasOwn(p.prices,item.size)?item.size:Object.keys(p?.prices??{grande:0})[0];
}
export function extrasPrice(item) {
 if(productById(item.first)?.type!=="pizza")return 0;
 return (BORDERS[item.border]?.price??0)+(ORIGINAL_CATUPIRY[item.originalCatupiry]?.price??0)+(typeof item.ingredients==="string"&&item.ingredients.trim()?1000:0);
}
export function unitPrice(item) {
 const a=productById(item.first),b=item.second?productById(item.second):null;
 if(!a||(item.second&&(!b||a.type!=="pizza"||b.type!=="pizza")))return null;
 const size=itemSize(item);
 return Math.max(a.prices[size],b?.prices[size]??0)+extrasPrice(item);
}
export function normalizeCart(value) {
 if(!Array.isArray(value))return [];
 return value.slice(0,50).filter(x=>x&&productById(x.first)&&(!x.second||(pizzaById(x.first)&&pizzaById(x.second)))).map(x=>{
 const a=productById(x.first),b=pizzaById(x.second),pizza=a.type==="pizza";
 return {size:itemSize(x),first:a.id,second:pizza?b?.id??null:null,firstChoice:a.choices.includes(x.firstChoice)?x.firstChoice:a.choices[0]??"",secondChoice:b?.choices.includes(x.secondChoice)?x.secondChoice:b?.choices[0]??"",qty:Math.min(20,Math.max(1,Math.floor(Number(x.qty)||1))),notes:typeof x.notes==="string"?x.notes.slice(0,240):"",border:pizza&&Object.hasOwn(BORDERS,x.border)?x.border:"",originalCatupiry:pizza&&Object.hasOwn(ORIGINAL_CATUPIRY,x.originalCatupiry)?x.originalCatupiry:"",ingredients:pizza&&typeof x.ingredients==="string"?x.ingredients.trim().slice(0,180):""};
 });
}
export function cartTotals(cart) {return {amount:cart.reduce((s,x)=>s+(unitPrice(x)??0)*x.qty,0),count:cart.reduce((s,x)=>s+x.qty,0),pending:cart.some(x=>unitPrice(x)===null)};}
export function itemName(item) {const a=productById(item.first),b=productById(item.second);return b?"½ "+a.name+" + ½ "+b.name:a.name;}
export function itemDetails(item) {
 const details=[];
 if(item.firstChoice)details.push(productById(item.first).name+": "+item.firstChoice);
 if(item.secondChoice&&item.second)details.push(productById(item.second).name+": "+item.secondChoice);
 if(productById(item.first)?.type==="pizza"){
 if(BORDERS[item.border])details.push("Borda de "+BORDERS[item.border].label+" (+"+money(BORDERS[item.border].price)+")");
 if(ORIGINAL_CATUPIRY[item.originalCatupiry])details.push(ORIGINAL_CATUPIRY[item.originalCatupiry].label+" (+"+money(ORIGINAL_CATUPIRY[item.originalCatupiry].price)+")");
 if(item.ingredients)details.push("Acréscimo de ingredientes: "+item.ingredients+" (+"+money(1000)+")");
 }return details;
}
export function buildOrderText(cart,customer) {
 const lines=["Olá, D’Bastos! Gostaria de fazer este pedido:",""];
 for(const x of cart) {
 const p=productById(x.first),price=unitPrice(x),type=p.type==="pizza"?"Pizza "+sizeLabel(itemSize(x)):p.type==="esfiha"?"Esfiha":"Porção "+sizeLabel(itemSize(x));
 lines.push(x.qty+"x "+type+" — "+itemName(x)+" — "+(price===null?"valor a confirmar":money(price*x.qty)));
 itemDetails(x).forEach(detail=>lines.push("• "+detail));
 if(x.notes)lines.push("• Observação: "+x.notes);
 }
 const totals=cartTotals(cart);lines.push("",(totals.pending?"Subtotal dos itens com preço definido: ":"Subtotal dos itens: ")+money(totals.amount));
 if(totals.pending)lines.push("Há itens com valor sob consulta. Por favor, confirme o total.");
 if(cart.filter(x=>productById(x.first).type==="pizza").reduce((s,x)=>s+x.qty,0)>=2)lines.push("Gostaria de confirmar a promoção de refrigerante 2L na compra de 2 pizzas ou mais, válida de segunda a quinta.");
 lines.push("","Nome: "+customer.name,customer.fulfillment==="delivery"?"Entrega: "+customer.address:"Retirada no local","Pagamento: "+customer.payment);
 if(customer.notes)lines.push("Observações do pedido: "+customer.notes);
 lines.push("","Podem confirmar a disponibilidade, o valor final"+(customer.fulfillment==="delivery"?", a taxa e o prazo de entrega?":" e o prazo para retirada?"));
 return lines.join("\n");
}
export function isOpen(date=new Date()) {
 const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date);
 const part=t=>parts.find(p=>p.type===t).value;
 const day=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(part("weekday"));
 const minutes=Number(part("hour"))*60+Number(part("minute"));
 const previous=(day+6)%7;
 return minutes>=1110 || minutes<([0,5,6].includes(previous)?60:30);
}
