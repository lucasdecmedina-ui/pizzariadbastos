import {PIZZAS} from "./menu.js";
export const money = cents => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
export const pizzaById = id => PIZZAS.find(p=>p.id===Number(id));
export function unitPrice(item) {
 const a=pizzaById(item.first); const b=item.second ? pizzaById(item.second) : null;
 const size=item.size==="broto"?"broto":"grande";
 if(!a || (item.second && !b)) return null;
 return Math.max(a.prices[size],b?.prices[size]??0);
}
export function normalizeCart(value) {
 if(!Array.isArray(value)) return [];
 return value.slice(0,50).filter(x=>x&&pizzaById(x.first)&&(!x.second||pizzaById(x.second))).map(x=>{
 const a=pizzaById(x.first),b=pizzaById(x.second);
 return {size:x.size==="broto"?"broto":"grande",first:a.id,second:b?.id??null,firstChoice:a.choices.includes(x.firstChoice)?x.firstChoice:a.choices[0]??"",secondChoice:b?.choices.includes(x.secondChoice)?x.secondChoice:b?.choices[0]??"",qty:Math.min(20,Math.max(1,Math.floor(Number(x.qty)||1))),notes:typeof x.notes==="string"?x.notes.slice(0,240):""};
 });
}
export function cartTotals(cart) {return {amount:cart.reduce((s,x)=>s+(unitPrice(x)??0)*x.qty,0),count:cart.reduce((s,x)=>s+x.qty,0),pending:cart.some(x=>unitPrice(x)===null)};}
export function itemName(item) {const a=pizzaById(item.first),b=pizzaById(item.second);return b?"½ "+a.name+" + ½ "+b.name:a.name;}
export function buildOrderText(cart,customer) {
 const lines=["Olá, D’Bastos! Gostaria de fazer este pedido:",""];
 for(const x of cart) {
 const price=unitPrice(x); lines.push(x.qty+"x Pizza "+(x.size==="broto"?"Broto":"Grande")+" — "+itemName(x)+" — "+(price===null?"valor a confirmar":money(price*x.qty)));
 if(x.firstChoice) lines.push("• "+pizzaById(x.first).name+": "+x.firstChoice);
 if(x.secondChoice) lines.push("• "+pizzaById(x.second).name+": "+x.secondChoice);
 if(x.notes) lines.push("• Observação: "+x.notes);
 }
 const totals=cartTotals(cart); lines.push("",(totals.pending?"Subtotal dos itens com preço definido: ":"Subtotal das pizzas: ")+money(totals.amount));
 if(totals.pending)lines.push("Há sabores com valor sob consulta. Por favor, confirme o total.");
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
