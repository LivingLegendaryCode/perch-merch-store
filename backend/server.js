import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';
import {products,categories,quote} from './demo.js';
const dirname=path.dirname(fileURLToPath(import.meta.url));
dotenv.config({path:path.join(dirname,'../.env')});
export async function createApp({mysql=false}={}){
 const app=express();app.use(express.json({limit:'32kb'}));
 app.use(express.static(path.join(dirname,'../frontend')));
 app.get('/api/health',(req,res)=>res.json({status:'ok',mode:mysql?'mysql':'demo'}));
 app.post('/api/demo/quote',(req,res)=>{try{res.json(quote(req.body?.items));}catch(e){res.status(400).json({error:e.message});}});
 if(mysql){
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw Error('Set a JWT_SECRET of at least 32 characters.');
  const {default:sequelize}=await import('./config/database.js');
  await sequelize.authenticate();
  const {syncDatabase}=await import('./models/index.js');await syncDatabase(sequelize);
  if(process.env.SEED_DEMO==='true'){const {seedDatabase}=await import('./config/seedData.js');await seedDatabase();}
  const {authenticateAdmin}=await import('./middleware/auth.js');
  for(const [route,file,admin] of [['auth','authRoutes',false],['products','products',false],['categories','categories',false],['orders','orders',true],['customers','customers',true]]){
   const {default:router}=await import('./routes/'+file+'.js');app.use('/api/'+route,...(admin?[authenticateAdmin]:[]),router);
  }
 }else{
  app.get('/api/products',(req,res)=>{let list=products;if(req.query.search)list=list.filter(p=>p.name.toLowerCase().includes(String(req.query.search).toLowerCase()));if(req.query.category)list=list.filter(p=>p.categoryId===Number(req.query.category));res.json({products:list,totalProducts:list.length,totalPages:1,currentPage:1});});
  app.get('/api/products/:id',(req,res)=>{const product=products.find(p=>p.id===Number(req.params.id));if(!product)return res.status(404).json({error:'Product not found'});res.json({...product,availability:{availableStock:product.stock,totalStock:product.stock,reservedStock:0}});});
  app.get('/api/categories',(req,res)=>res.json(categories));
 }
 app.use('/api',(req,res)=>res.status(403).json({error:'This action is unavailable in the portfolio demo.',message:'Demo only: accounts, orders, email and payments are disabled.'}));
 app.use((err,req,res,next)=>res.status(400).json({error:'Invalid request body.'}));return app;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 createApp({mysql:process.env.STORE_MODE==='mysql'}).then(app=>app.listen(Number(process.env.PORT||4000),'127.0.0.1',()=>console.log('Perch Merch: http://127.0.0.1:'+(process.env.PORT||4000)))).catch(e=>{console.error('Startup failed:',e.message);process.exitCode=1;});
}
