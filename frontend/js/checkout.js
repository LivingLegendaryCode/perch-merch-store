let cart=[];
try{cart=JSON.parse(sessionStorage.getItem('checkout_cart')||'[]');if(!Array.isArray(cart))cart=[];}catch{cart=[];}
const list=document.getElementById('items'),result=document.getElementById('result');
for(const item of cart){const li=document.createElement('li');li.textContent=String(item.name)+' × '+item.quantity;list.append(li);}
if(!cart.length)result.textContent='Your cart is empty. Add products in the shop.';
document.getElementById('preview').onclick=async()=>{try{const response=await fetch('/api/demo/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:cart.map(i=>({productId:Number(i.id),quantity:Number(i.quantity)}))})});const quote=await response.json();if(!response.ok)throw Error(quote.error);const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);result.textContent=`Subtotal ${money(quote.subtotal)} · Demo shipping ${money(quote.shipping)} · Illustrative tax ${money(quote.tax)} · Total ${money(quote.total)}. ${quote.message}`;}catch(e){result.textContent=e.message;}};
