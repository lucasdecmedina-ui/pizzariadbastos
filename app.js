import {PIZZAS,CATALOG,WHATSAPP} from "./menu.js";
import {money,pizzaById,productById,sizeLabel,itemSize,itemDetails,unitPrice,normalizeCart,cartTotals,itemName,buildOrderText,isOpen} from "./core.js";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const categoryNames={promocionais:"Pizza promocional",tradicionais:"Pizza tradicional",especiais:"Pizza especial",novidades:"Pizza · novidade",doces:"Pizza doce",esfihas:"Esfiha salgada","esfihas-doces":"Esfiha doce",porcoes:"Porção"};
$$("[data-year]").forEach(e=>e.textContent=new Date().getFullYear());
function updateHours(){const open=isOpen();$$("[data-open-status]").forEach(e=>{e.textContent=open?"Aberta agora":"Hoje a partir das 18h30";e.classList.toggle("is-open",open);e.classList.toggle("is-closed",!open);});}
updateHours();setInterval(updateHours,60000);
const navToggle=$(".nav-toggle");
navToggle?.addEventListener("click",()=>{const expanded=navToggle.getAttribute("aria-expanded")==="true";navToggle.setAttribute("aria-expanded",String(!expanded));navToggle.setAttribute("aria-label",expanded?"Abrir menu":"Fechar menu");$("#navigation").classList.toggle("open",!expanded);});
$$("#navigation a").forEach(a=>a.addEventListener("click",()=>{navToggle?.setAttribute("aria-expanded","false");navToggle?.setAttribute("aria-label","Abrir menu");$("#navigation").classList.remove("open");}));
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.body.classList.add("motion-ready");const observer=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add("visible");observer.unobserve(x.target);}}),{threshold:.08});$$(".reveal").forEach(e=>observer.observe(e));}
if($("#pizza-grid")) initMenu();
function initMenu(){
 let cart=[];try{cart=normalizeCart(JSON.parse(localStorage.getItem("dbastos-cart-v1")??"[]"));}catch{}
 let activeCategory="all",current=null,qty=1,toastTimer;
 const pizzaDialog=$("#pizza-dialog"),cartDialog=$("#cart-dialog"),pizzaForm=$("#pizza-form");
 const showDialog=dialog=>{dialog.showModal();document.body.classList.add("modal-open");};
 const closeDialog=dialog=>dialog.close();
 $$("dialog").forEach(d=>{d.addEventListener("close",()=>{if(!document.querySelector("dialog[open]"))document.body.classList.remove("modal-open");});d.addEventListener("click",e=>{if(e.target!==d)return;const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();});});
 $$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeDialog(document.getElementById(b.dataset.close))));
 function toast(message){clearTimeout(toastTimer);$("#toast").textContent=message;$("#toast").classList.add("show");toastTimer=setTimeout(()=>$("#toast").classList.remove("show"),2500);}
 function saveCart(){try{localStorage.setItem("dbastos-cart-v1",JSON.stringify(cart));}catch{}updateCart();}
 function renderCatalog(){
 const query=$("#search").value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const matches=CATALOG.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&(!query||(p.name+" "+p.description+" "+p.id).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().includes(query)));
 $("#pizza-grid").innerHTML=matches.map(p=>{
 const prices=Object.entries(p.prices).reverse().map(([size,price])=>'<span>'+sizeLabel(size)+'<strong>'+money(price)+'</strong></span>').join("");
 return '<article class="pizza-card"><div class="pizza-topline"><span class="pizza-category">'+categoryNames[p.category]+'</span><span class="pizza-id">'+(p.type==="pizza"?'#'+String(p.id).padStart(2,"0"):p.type==="esfiha"?"UNIDADE":"INTEIRA / MEIA")+'</span></div><h2>'+escapeHTML(p.name)+'</h2><p>'+escapeHTML(p.description)+'</p><div class="pizza-bottom"><div class="pizza-prices">'+prices+'</div><button class="pizza-add" data-pizza="'+p.id+'" aria-label="Adicionar '+escapeHTML(p.name)+'">+</button></div></article>';
 }).join("");
 $("#result-count").textContent=matches.length+" "+(matches.length===1?"item":"itens");$("#no-results").hidden=matches.length>0;
 }
 $$(".filter").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;$$(".filter").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});renderCatalog();}));
 $("#search").addEventListener("input",renderCatalog);
 $("#pizza-grid").addEventListener("click",e=>{const b=e.target.closest("[data-pizza]");if(b)openPizza(Number(b.dataset.pizza));});
 function fillChoices(select,wrap,pizza){select.innerHTML=(pizza?.choices??[]).map(c=>'<option>'+escapeHTML(c)+'</option>').join("");wrap.hidden=!pizza?.choices.length;}
 function selection(){
 const pizza=current.type==="pizza",half=pizza&&pizzaForm.elements.mode.value==="half";
 return {size:pizzaForm.elements.size.value,first:current.id,second:half?Number($("#second-flavor").value):null,firstChoice:$("#first-choice").value,secondChoice:half?$("#second-choice").value:"",qty,notes:$("#pizza-notes").value.trim(),border:pizza?$("#pizza-border").value:"",originalCatupiry:pizza?$("#original-catupiry").value:"",ingredients:pizza&&$("#add-ingredient").checked?$("#extra-ingredient").value.trim():""};
 }
 function updatePizza(){
 if(!current)return;
 const pizza=current.type==="pizza",half=pizza&&pizzaForm.elements.mode.value==="half";$("#second-flavor-wrap").hidden=!half;
 $("#first-choice-wrap").firstChild.textContent=half?"Recheio da primeira metade":"Escolha o recheio";
 const item=selection(),price=unitPrice(item);$("#pizza-price").textContent=price===null?"Sob consulta":money(price*qty);
 $("#pizza-qty").textContent=qty;$("#qty-down").disabled=qty<=1;$("#qty-up").disabled=qty>=20;
 }
 function changeSecond(){const b=pizzaById($("#second-flavor").value);$("#second-description").textContent=b?.description??"";fillChoices($("#second-choice"),$("#second-choice-wrap"),b);updatePizza();}
 function openPizza(id,half=false){
 current=productById(id);if(!current)return;
 pizzaForm.reset();$("#extra-ingredient").setCustomValidity("");qty=1;$("#pizza-title").textContent=current.name;$("#pizza-description").textContent=current.description;$("#pizza-notes").value="";
 const pizza=current.type==="pizza",sizes=Object.keys(current.prices);
 $("#size-options").innerHTML=sizes.map((size,i)=>'<label><input type="radio" name="size" value="'+size+'" '+(i===0?'checked':'')+'><span>'+sizeLabel(size)+'</span></label>').join("");
 $("#size-field").hidden=current.type==="esfiha";$("#mode-field").hidden=!pizza;$("#pizza-extras").hidden=!pizza;
 $("#extra-ingredient-wrap").hidden=true;$("#extra-ingredient").required=false;
 fillChoices($("#first-choice"),$("#first-choice-wrap"),current);
 $("#second-flavor").innerHTML=PIZZAS.filter(p=>p.id!==id).map(p=>'<option value="'+p.id+'">'+escapeHTML(p.name)+' · G '+money(p.prices.grande)+' / B '+money(p.prices.broto)+'</option>').join("");
 if(pizza&&half)pizzaForm.elements.mode.value="half";changeSecond();updatePizza();showDialog(pizzaDialog);
 }
 pizzaForm.addEventListener("change",updatePizza);
 $("#add-ingredient").addEventListener("change",()=>{const enabled=$("#add-ingredient").checked;$("#extra-ingredient-wrap").hidden=!enabled;$("#extra-ingredient").required=enabled;if(!enabled){$("#extra-ingredient").value="";$("#extra-ingredient").setCustomValidity("");}updatePizza();});
 $("#extra-ingredient").addEventListener("input",()=>{$("#extra-ingredient").setCustomValidity("");updatePizza();});
 $("#second-flavor").addEventListener("change",changeSecond);
 $("#qty-down").addEventListener("click",()=>{qty=Math.max(1,qty-1);updatePizza();});$("#qty-up").addEventListener("click",()=>{qty=Math.min(20,qty+1);updatePizza();});
 pizzaForm.addEventListener("submit",e=>{e.preventDefault();if(!current)return;if(cart.length>=50){toast("Seu pedido já tem 50 itens. Fale com a gente para pedidos maiores.");return;}
 const item=selection();if($("#add-ingredient").checked&&current.type==="pizza"&&!item.ingredients){$("#extra-ingredient").setCustomValidity("Informe o ingrediente adicional.");$("#extra-ingredient").reportValidity();return;}$("#extra-ingredient").setCustomValidity("");
 const found=cart.find(x=>x.size===item.size&&x.first===item.first&&x.second===item.second&&x.firstChoice===item.firstChoice&&x.secondChoice===item.secondChoice&&x.notes===item.notes&&(x.border??"")===item.border&&(x.originalCatupiry??"")===item.originalCatupiry&&(x.ingredients??"")===item.ingredients);
 if(found&&found.qty+item.qty<=20)found.qty+=item.qty;else cart.push(item);
 saveCart();pizzaDialog.close();toast("Item adicionado ao seu pedido.");
 });
 function updateCart(){
 const totals=cartTotals(cart);$$("[data-count]").forEach(e=>e.textContent=totals.count);
 $$("[data-total]").forEach(e=>e.textContent=money(totals.amount)+(totals.pending?" + consulta":""));
 $("#cart-bar").hidden=!cart.length;document.body.classList.toggle("has-cart",cart.length>0);
 $("#cart-empty").hidden=cart.length>0;$("#cart-filled").hidden=!cart.length;
 $("#pending-price").hidden=!totals.pending;$("#subtotal-label").textContent=totals.pending?"Subtotal parcial":"Subtotal dos itens";
 $("#cart-items").innerHTML=cart.map((x,i)=>{
 const product=productById(x.first),label=product.type==="pizza"?sizeLabel(itemSize(x))+(x.second?" · Meio a meio":" · Inteira"):product.type==="esfiha"?"Esfiha · Unidade":"Porção · "+sizeLabel(itemSize(x));
 return '<article class="cart-item"><div><span class="item-size">'+label+'</span><h3>'+escapeHTML(itemName(x))+'</h3>'+itemDetails(x).map(d=>'<p>'+escapeHTML(d)+'</p>').join("")+(x.notes?'<p>Obs.: '+escapeHTML(x.notes)+'</p>':"")+'<span class="cart-item-price">'+(unitPrice(x)===null?"Sob consulta":money(unitPrice(x)*x.qty))+'</span></div><div class="cart-item-actions"><div class="stepper"><button type="button" data-cart-action="decrease" data-index="'+i+'" aria-label="Diminuir '+escapeHTML(itemName(x))+'">−</button><output>'+x.qty+'</output><button type="button" data-cart-action="increase" data-index="'+i+'" aria-label="Aumentar '+escapeHTML(itemName(x))+'" '+(x.qty>=20?"disabled":"")+'>+</button></div><button type="button" class="remove-item" data-cart-action="remove" data-index="'+i+'">Remover</button></div></article>';
 }).join("");
 }
 $("#cart-items").addEventListener("click",e=>{
 const b=e.target.closest("[data-cart-action]");if(!b)return;const i=Number(b.dataset.index);if(!cart[i])return;
 const previous=cart[i].qty;
 if(b.dataset.cartAction==="remove"||(b.dataset.cartAction==="decrease"&&previous===1))cart.splice(i,1);
 else cart[i].qty=Math.min(20,Math.max(1,previous+(b.dataset.cartAction==="increase"?1:-1)));
 saveCart();
 const next=$("#cart-items").querySelector('[data-index="'+Math.min(i,cart.length-1)+'"][data-cart-action="'+b.dataset.cartAction+'"]');
 (next??$("#cart-dialog .close-dialog")).focus();
 });
 $$("[data-open-cart]").forEach(b=>b.addEventListener("click",()=>{updateCart();showDialog(cartDialog);}));
 $$('input[name="fulfillment"]').forEach(r=>r.addEventListener("change",()=>{const delivery=$("#checkout-form").elements.fulfillment.value==="delivery";$("#address-wrap").hidden=!delivery;$("#customer-address").required=delivery;}));
 $("#checkout-form").addEventListener("submit",e=>{
 e.preventDefault();const form=e.currentTarget;const name=$("#customer-name").value.trim(),address=$("#customer-address").value.trim(),fulfillment=form.elements.fulfillment.value;
 const error=$("#checkout-error");error.hidden=true;
 if(!cart.length){error.textContent="Adicione um item antes de continuar.";error.hidden=false;return;}
 if(!name||(fulfillment==="delivery"&&!address)){error.textContent="Preencha seu nome e o endereço completo para entrega.";error.hidden=false;return;}
 const text=buildOrderText(cart,{name,address,fulfillment,payment:$("#payment").value,notes:$("#order-notes").value.trim()});
 const link=document.createElement("a");link.href="https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(text);link.target="_blank";link.rel="noopener noreferrer";document.body.append(link);link.click();link.remove();
 toast("Confira e envie a mensagem no WhatsApp.");
 });
 renderCatalog();updateCart();
 const params=new URLSearchParams(location.search),id=Number(params.get("sabor"));
 if(productById(id))openPizza(id);else if(params.get("meio")==="1")openPizza(1,true);
}
