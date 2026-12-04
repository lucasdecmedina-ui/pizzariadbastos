import test from "node:test";
import assert from "node:assert/strict";
import {PIZZAS} from "../menu.js";
import {unitPrice,normalizeCart,cartTotals,buildOrderText,isOpen} from "../core.js";
test("cardápio contém 70 sabores com preços válidos nos dois tamanhos",()=>{
 assert.equal(PIZZAS.length,70);assert.equal(new Set(PIZZAS.map(p=>p.id)).size,70);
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
