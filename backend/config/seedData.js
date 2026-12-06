import {Category,Product,User} from '../models/index.js';
import bcrypt from 'bcryptjs';
export async function seedDatabase(){
 if(await Category.count())return;
 const category=await Category.create({name:'Fishing Gear',description:'Fictional demo catalog'});
 for(const [name,price,stock,imageUrl] of [['Pro Fishing Rod',199.99,50,'/image/fishing-rod-pro.jpg'],['Spinning Reel',129.99,25,'/image/spinning-reel.jpg'],['Tackle Box',29.99,40,'/image/tackle-box.jpg']])await Product.create({name,description:'Sample fishing equipment',price,stock,categoryId:category.id,imageUrl});
 if(process.env.ADMIN_PASSWORD)await User.create({username:process.env.ADMIN_USERNAME||'admin',email:'admin@example.com',password:await bcrypt.hash(process.env.ADMIN_PASSWORD,12),isAdmin:true});
}
