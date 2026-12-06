export const categories=[{id:1,name:'Fishing Rods'},{id:2,name:'Reels'},{id:3,name:'Tackle'},{id:4,name:'Accessories'}];
export const products=[
{id:1,name:'Pro Fishing Rod',description:'A versatile rod for your next freshwater outing.',price:199.99,stock:12,categoryId:1,imageUrl:'/image/fishing-rod-pro.jpg'},
{id:2,name:'Starter Fishing Rod',description:'A lightweight setup for new anglers.',price:49.99,stock:20,categoryId:1,imageUrl:'/image/fishing-rod-beginner.jpg'},
{id:3,name:'Spinning Reel',description:'Smooth retrieval and a comfortable grip.',price:129.99,stock:8,categoryId:2,imageUrl:'/image/spinning-reel.jpg'},
{id:4,name:'Tackle Box',description:'Keep your favorite tackle organized.',price:29.99,stock:25,categoryId:3,imageUrl:'/image/tackle-box.jpg'},
{id:5,name:'Rod Holder',description:'A convenient home for your fishing rod.',price:39.99,stock:5,categoryId:4,imageUrl:'/image/rod-holder.jpg'}];
export function quote(items){
 if(!Array.isArray(items)||items.length<1||items.length>50)throw Error('Choose 1–50 cart items.');
 const seen=new Set();let subtotal=0;
 const lines=items.map(item=>{const product=products.find(p=>p.id===item.productId);if(!product||seen.has(item.productId)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>product.stock)throw Error('Invalid product or quantity.');seen.add(item.productId);const cents=Math.round(product.price*100);subtotal+=cents*item.quantity;return {name:product.name,quantity:item.quantity,unitPrice:cents/100};});
 const shipping=599,tax=Math.round(subtotal*0.0825);return {demo:true,items:lines,subtotal:subtotal/100,shipping:shipping/100,tax:tax/100,total:(subtotal+shipping+tax)/100,message:'Preview only. No order saved or payment taken.'};
}
