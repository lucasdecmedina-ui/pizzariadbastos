import test from "node:test";
import assert from "node:assert/strict";
import {PIZZAS,CATALOG,ESFIHAS,ESFIHAS_DOCES,PORTIONS} from "../menu.js";
import {unitPrice,normalizeCart,cartTotals,buildOrderText,isOpen,extrasPrice,productById} from "../core.js";
test("cardápio contém 90 sabores com preços válidos nos dois tamanhos",()=>{
 assert.equal(PIZZAS.length,90);assert.equal(new Set(PIZZAS.map(p=>p.id)).size,90);
 for(const p of PIZZAS)for(const size of ["grande","broto"]){assert.ok(Number.isInteger(p.prices[size]));assert.ok(p.prices[size]>0);}
});
test("preços promocionais e valores específicos da imagem",()=>{
 assert.equal(unitPrice({first:1,size:"grande"}),3199);assert.equal(unitPrice({first:1,size:"broto"}),2499);
 assert.equal(unitPrice({first:25,size:"broto"}),3400);assert.equal(unitPrice({first:32,size:"grande"}),5500);
 assert.equal(unitPrice({first:68,size:"broto"}),4300);assert.equal(unitPrice({first:70,size:"broto"}),3300);
});
test("meio a meio cobra o maior valor conforme o tamanho",()=>{
 assert.equal(unitPrice({first:1,second:68,size:"grande"}),5700);assert.equal(unitPrice({first:1,second:68,size:"broto"}),4300);
 assert.equal(unitPrice({first:68,second:1,size:"broto"}),4300);assert.equal(unitPrice({first:25,second:26,size:"broto"}),3600);
});
test("carrinho recuperado valida sabores, limites e opções de recheio",()=>{
 const cart=normalizeCart([{first:1,second:999},{first:23,qty:999,size:"broto",firstChoice:"inválido"},{first:1,qty:-3},{first:2,notes:123},null]);
 assert.equal(cart.length,3);assert.equal(cart[0].qty,20);assert.equal(cart[0].firstChoice,"Mussarela");assert.equal(cart[0].size,"broto");assert.equal(cart[1].qty,1);assert.equal(cart[2].notes,"");
 assert.deepEqual(normalizeCart({}),[]);
});
test("subtotal usa quantidade e inclui pizzas de tamanhos distintos",()=>{
 const totals=cartTotals([{first:1,size:"broto",qty:2},{first:52,second:68,size:"grande",qty:1}]);
 assert.equal(totals.amount,10698);assert.equal(totals.count,3);assert.equal(totals.pending,false);
});
test("mensagem contém metades, tamanho, preferências, entrega e subtotal",()=>{
 const text=buildOrderText([{first:23,second:68,firstChoice:"Catupiry",size:"broto",qty:2,notes:"Sem alho"}],{name:"Medina",address:"Rua A, 10, Bairro, São Vicente",fulfillment:"delivery",payment:"Combinar no WhatsApp",notes:"Casa dos fundos"});
 for(const part of ["2x Pizza Broto","½ Alho + ½ Carne Seca","Alho: Catupiry","Sem alho","86,00","Medina","Rua A, 10","Casa dos fundos","taxa e o prazo de entrega"])assert.ok(text.includes(part),part);
});
test("retirada não expõe endereço preenchido para entrega",()=>{
 const text=buildOrderText([{first:1,size:"grande",qty:1}],{name:"Medina",address:"Não enviar",fulfillment:"pickup",payment:"Combinar",notes:""});
 assert.ok(text.includes("Retirada no local"));assert.ok(!text.includes("Não enviar"));assert.ok(!text.includes("taxa e o prazo de entrega"));
});
test("horários respeitam o dia anterior após meia-noite em São Paulo",()=>{
 const at=s=>new Date(s+"-03:00");
 assert.equal(isOpen(at("2026-12-03T18:29:00")),false);assert.equal(isOpen(at("2026-12-03T18:30:00")),true);
 assert.equal(isOpen(at("2026-12-04T00:29:00")),true);assert.equal(isOpen(at("2026-12-04T00:30:00")),false);
 assert.equal(isOpen(at("2026-12-05T00:59:00")),true);assert.equal(isOpen(at("2026-12-05T01:00:00")),false);
 assert.equal(isOpen(at("2026-12-07T00:59:00")),true);assert.equal(isOpen(at("2026-12-08T00:30:00")),false);
});

test("nova página inclui doces, novidades, esfihas e porções com IDs únicos",()=>{
 assert.equal(ESFIHAS.length,26);assert.equal(ESFIHAS_DOCES.length,8);assert.equal(PORTIONS.length,9);assert.equal(CATALOG.length,133);
 assert.equal(new Set(CATALOG.map(p=>p.id)).size,133);
 for(const p of CATALOG)for(const price of Object.values(p.prices))assert.ok(Number.isInteger(price)&&price>0);
 assert.equal(unitPrice({first:71,size:"grande"}),4100);assert.equal(unitPrice({first:74,size:"broto"}),3000);
 assert.equal(unitPrice({first:75,size:"grande"}),3900);assert.equal(unitPrice({first:77,size:"broto"}),2900);
 for(let id=78;id<=90;id++){assert.equal(unitPrice({first:id,size:"grande"}),5500);assert.equal(unitPrice({first:id,size:"broto"}),4000);}
});
test("todas as esfihas custam R$ 6 por unidade e não aceitam meio a meio",()=>{
 for(const p of [...ESFIHAS,...ESFIHAS_DOCES])assert.equal(unitPrice({first:p.id,size:"unidade"}),600);
 assert.equal(unitPrice({first:101,second:102,size:"unidade"}),null);
 assert.equal(unitPrice({first:1,second:101,size:"grande"}),null);
 assert.deepEqual(normalizeCart([{first:101,second:102}]),[]);
 assert.equal(normalizeCart([{first:101,size:"broto",border:"mussarela",originalCatupiry:"whole",ingredients:"bacon"}])[0].size,"unidade");
});
test("porções usam os preços de inteira e meia indicados na imagem",()=>{
 const expected=[[201,8000,6000],[202,3500,2500],[203,4500,3500],[204,4000,3000],[205,4500,3000],[206,4500,3000],[207,5000,3000],[208,5500,4500],[209,8000,6000]];
 for(const [id,inteira,meia]of expected){assert.equal(unitPrice({first:id,size:"inteira"}),inteira);assert.equal(unitPrice({first:id,size:"meia"}),meia);}
 assert.equal(unitPrice({first:201,second:202,size:"meia"}),null);
});
test("meio a meio doce e novidades usa o maior preço do tamanho escolhido",()=>{
 assert.equal(unitPrice({first:71,second:75,size:"grande"}),4100);
 assert.equal(unitPrice({first:71,second:75,size:"broto"}),3000);
 assert.equal(unitPrice({first:1,second:78,size:"broto"}),4000);
});
test("bordas e Catupiry Original somam ao valor da pizza antes da quantidade",()=>{
 assert.equal(unitPrice({first:1,size:"grande",border:"requeijao"}),4199);
 assert.equal(unitPrice({first:1,size:"broto",border:"cheddar"}),3499);
 assert.equal(unitPrice({first:71,size:"broto",border:"mussarela",originalCatupiry:"half",ingredients:"bacon"}),6500);
 assert.equal(unitPrice({first:1,second:78,size:"broto",border:"mussarela",originalCatupiry:"whole"}),7000);
 assert.equal(extrasPrice({first:101,border:"mussarela",originalCatupiry:"whole",ingredients:"bacon"}),0);
 const clean=normalizeCart([{first:101,border:"mussarela",originalCatupiry:"whole",ingredients:"bacon"}])[0];
 assert.equal(clean.border,"");assert.equal(clean.originalCatupiry,"");assert.equal(clean.ingredients,"");
});
test("carrinho misto calcula quantidades e preserva extras após recarregar",()=>{
 const items=normalizeCart([{first:71,size:"broto",qty:2,border:"mussarela",originalCatupiry:"half",ingredients:"bacon"},{first:101,size:"unidade",qty:4},{first:208,size:"meia",qty:1}]);
 assert.equal(cartTotals(items).amount,19900);assert.equal(cartTotals(items).count,7);
 assert.deepEqual(normalizeCart(JSON.parse(JSON.stringify(items))),items);
});
test("mensagem identifica tipo, porção, sabores e adicionais",()=>{
 const items=normalizeCart([{first:1,second:78,size:"broto",qty:1,border:"cheddar",originalCatupiry:"half",ingredients:"bacon"},{first:101,qty:3},{first:208,size:"meia",qty:1}]);
 const text=buildOrderText(items,{name:"Cliente",fulfillment:"pickup",payment:"Combinar"});
 for(const part of ["Pizza Broto","½ Mussarela + ½ Aliche","Borda de Cheddar","Catupiry Original em ½ pizza","Acréscimo de ingredientes: bacon","3x Esfiha","1x Porção Meia","Subtotal dos itens"])assert.ok(text.includes(part),part);
 assert.equal(text.includes("ganhe"),false);
});
test("promoção do refri considera apenas quantidade de pizzas",()=>{
 const customer={name:"Cliente",fulfillment:"pickup",payment:"Combinar"};
 assert.ok(!buildOrderText(normalizeCart([{first:101,qty:3}]),customer).includes("promoção"));
 assert.ok(buildOrderText(normalizeCart([{first:1,qty:2}]),customer).includes("válida de segunda a quinta"));
});
