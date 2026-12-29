import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Razorpay from "razorpay";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-change-me";
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);

export const seedProducts = [
 {name:"Heart Necklace",price:499,compareAt:799,category:"Chains",description:"Anti-tarnish, waterproof heart necklace — everyday shine, made for gifting.",stock:25,image:"/images/chain.png",featured:true},
 {name:"Double-Shade Reversible Bracelet",price:399,compareAt:649,category:"Bracelets",description:"Black & white reversible bracelet. Two looks, one piece. Anti-tarnish finish.",stock:30,image:"/images/bracelets.png",featured:true},
 {name:"Everyday Earrings",price:299,compareAt:499,category:"Earrings",description:"Lightweight anti-tarnish earrings for daily wear and festive looks.",stock:40,image:"/images/earrings.png",featured:true},
 {name:"Heart Ring",price:349,compareAt:599,category:"Rings",description:"Tiny heart ring in a gift-ready box — a little heart for your favourite person.",stock:20,image:"/images/rings.png",featured:true},
 {name:"Shynora Combo Jewellery Set",price:999,compareAt:1599,category:"Combo Jewelry",description:"Curated combo set, anti-tarnish and waterproof, gift-packed.",stock:15,image:"/images/combo_jewellry.png",featured:false},
 {name:"Birthday Gift Hamper",price:1299,compareAt:1999,category:"Birthday Gifts",description:"Jewellery gift hamper for birthdays, ready to gift.",stock:10,image:"/images/birthday.png",featured:false},
 {name:"Anniversary Gift Set",price:1499,compareAt:2299,category:"Anniversary Gifts",description:"Anniversary jewellery set with premium gift packing.",stock:10,image:"/images/anniversary.png",featured:false},
 {name:"Bouquet Gift Box",price:899,compareAt:1399,category:"Bouquets",description:"Bouquet-style gift box with jewellery surprise inside.",stock:12,image:"/images/bouquet.png",featured:false},
];

// ---------- storage: MongoDB if MONGODB_URI, else in-memory demo ----------
let dbReady = false;
const mem = { users: [], products: seedProducts.map((p,i)=>({id:`seed-${i+1}`,...p,isActive:true})), orders: [] };
let User, Product, Order;
if (process.env.MONGODB_URI) {
  const userSchema = new mongoose.Schema({name:String,email:{type:String,unique:true,lowercase:true},passwordHash:String,role:{type:String,default:"customer"}},{timestamps:true});
  const productSchema = new mongoose.Schema({name:String,price:Number,compareAt:Number,category:String,description:String,stock:{type:Number,default:0},image:String,featured:Boolean,isActive:{type:Boolean,default:true}},{timestamps:true});
  const orderSchema = new mongoose.Schema({userId:String,customer:Object,items:Array,subtotal:Number,shipping:Number,total:Number,status:{type:String,default:"placed"},paymentMethod:String,paymentStatus:{type:String,default:"pending"},razorpayOrderId:String,razorpayPaymentId:String},{timestamps:true});
  User = mongoose.model("User", userSchema);
  Product = mongoose.model("Product", productSchema);
  Order = mongoose.model("Order", orderSchema);
  mongoose.connect(process.env.MONGODB_URI).then(async()=>{
    dbReady = true;
    if (await Product.countDocuments() === 0) await Product.insertMany(seedProducts);
    console.log("MongoDB connected, catalog seeded if empty");
  }).catch(e=>console.error("MongoDB connect failed, using in-memory demo:", e.message));
} else console.log("No MONGODB_URI — in-memory demo mode (data resets on restart)");

const norm = (d)=> d ? ({...d, id: String(d._id || d.id), _id: undefined, passwordHash: undefined}) : d;
const store = {
  async findUser(email){ if(dbReady){const u=await User.findOne({email}).lean(); return u?{...u,id:String(u._id)}:null;} return mem.users.find(u=>u.email===email)||null; },
  async createUser(u){ if(dbReady){const c=await User.create(u); return {...c.toObject(),id:String(c._id)};} const c={id:crypto.randomUUID(),...u}; mem.users.push(c); return c; },
  async products(){ if(dbReady) return (await Product.find({isActive:true}).lean()).map(norm); return mem.products.filter(p=>p.isActive); },
  async product(id){ if(dbReady && mongoose.isValidObjectId(id)){const p=await Product.findById(id).lean(); return p?norm(p):null;} return mem.products.find(p=>p.id===id)||null; },
  async createProduct(p){ if(dbReady){const c=await Product.create(p); return norm(c.toObject());} const c={id:crypto.randomUUID(),isActive:true,...p}; mem.products.unshift(c); return c; },
  async deleteProduct(id){ if(dbReady && mongoose.isValidObjectId(id)){await Product.findByIdAndUpdate(id,{isActive:false}); return;} const p=mem.products.find(x=>x.id===id); if(p)p.isActive=false; },
  async createOrder(o){ if(dbReady){const c=await Order.create(o); return norm(c.toObject());} const c={id:crypto.randomUUID(),createdAt:new Date(),...o}; mem.orders.unshift(c); return c; },
  async orders(filter={}){ if(dbReady) return (await Order.find(filter).sort({createdAt:-1}).lean()).map(norm); return mem.orders.filter(o=>!filter.userId||o.userId===filter.userId); },
  async updateOrder(id,patch){ if(dbReady && mongoose.isValidObjectId(id)){const c=await Order.findByIdAndUpdate(id,patch,{new:true}).lean(); return c?norm(c):null;} const o=mem.orders.find(x=>x.id===id); if(o)Object.assign(o,patch); return o||null; },
};

const sign = (u)=>jwt.sign({sub:u.id,email:u.email,role:u.role,name:u.name},JWT_SECRET,{expiresIn:"30d"});
const publicUser = (u)=>({id:u.id,name:u.name,email:u.email,role:u.role});
function auth(req,res,next){ const t=(req.headers.authorization||"").replace("Bearer ",""); if(!t) return res.status(401).json({error:"Login required"}); try{req.user=jwt.verify(t,JWT_SECRET); next();}catch{res.status(401).json({error:"Session expired, login again"});} }
const adminOnly=(req,res,next)=> req.user.role==="admin"?next():res.status(403).json({error:"Admins only"});

app.get("/api/health",(_req,res)=>res.json({ok:true,db:dbReady?"mongodb":"in-memory-demo",razorpay:!!process.env.RAZORPAY_KEY_ID}));
app.post("/api/auth/register",async(req,res)=>{
  const {name,email,password}=req.body||{};
  if(!name||!email||!password||password.length<6) return res.status(400).json({error:"Name, email and password (min 6 chars) required"});
  const em=email.toLowerCase().trim();
  if(await store.findUser(em)) return res.status(409).json({error:"Account already exists. Please login."});
  const role = ADMIN_EMAILS.includes(em)?"admin":"customer";
  const user=await store.createUser({name,email:em,passwordHash:await bcrypt.hash(password,10),role});
  res.status(201).json({token:sign(user),user:publicUser(user)});
});
app.post("/api/auth/login",async(req,res)=>{
  const {email,password}=req.body||{};
  const user=await store.findUser((email||"").toLowerCase().trim());
  if(!user||!(await bcrypt.compare(password||"",user.passwordHash))) return res.status(401).json({error:"Incorrect email or password"});
  res.json({token:sign(user),user:publicUser(user)});
});
app.get("/api/auth/me",auth,(req,res)=>res.json({user:{id:req.user.sub,name:req.user.name,email:req.user.email,role:req.user.role}}));

app.get("/api/products",async(_req,res)=>res.json({products:await store.products()}));
app.get("/api/products/:id",async(req,res)=>{const p=await store.product(req.params.id); if(!p)return res.status(404).json({error:"Product not found"}); res.json({product:p});});
app.post("/api/products",auth,adminOnly,async(req,res)=>res.status(201).json({product:await store.createProduct(req.body)}));
app.delete("/api/products/:id",auth,adminOnly,async(req,res)=>{await store.deleteProduct(req.params.id); res.json({ok:true});});

app.get("/api/payment/config",(_req,res)=>res.json({razorpayEnabled:!!(process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET),keyId:process.env.RAZORPAY_KEY_ID||null,upiId:process.env.UPI_ID||null,whatsapp:process.env.WHATSAPP_NUMBER||null}));

async function buildOrder(userId,body){
  const items=[];
  for(const it of body.items||[]){ const p=await store.product(it.id); if(!p) throw new Error("A product in your cart is unavailable"); const qty=Math.max(1,Math.min(10,Number(it.quantity)||1)); items.push({id:p.id,name:p.name,price:p.price,image:p.image,quantity:qty}); }
  if(!items.length) throw new Error("Cart is empty");
  const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0);
  const shipping=subtotal>=999?0:79;
  return {userId,customer:body.customer||{},items,subtotal,shipping,total:subtotal+shipping,status:"placed",paymentMethod:body.paymentMethod||"upi",paymentStatus:"pending"};
}
app.post("/api/orders",auth,async(req,res)=>{
  try{ const order=await store.createOrder(await buildOrder(req.user.sub,req.body)); res.status(201).json({order}); }
  catch(e){ res.status(400).json({error:e.message}); }
});
app.get("/api/orders/mine",auth,async(req,res)=>res.json({orders:await store.orders({userId:req.user.sub})}));
app.get("/api/admin/orders",auth,adminOnly,async(_req,res)=>res.json({orders:await store.orders()}));
app.patch("/api/admin/orders/:id",auth,adminOnly,async(req,res)=>{
  const patch={}; if(req.body.status)patch.status=req.body.status; if(req.body.paymentStatus)patch.paymentStatus=req.body.paymentStatus;
  const order=await store.updateOrder(req.params.id,patch); if(!order)return res.status(404).json({error:"Order not found"}); res.json({order});
});

// Razorpay: create order first (server-priced), verify signature after checkout
app.post("/api/payment/razorpay/create",auth,async(req,res)=>{
  if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({error:"Razorpay not configured yet. Use UPI/WhatsApp checkout."});
  try{
    const draft=await buildOrder(req.user.sub,{...req.body,paymentMethod:"razorpay"});
    const rzp=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
    const rzpOrder=await rzp.orders.create({amount:draft.total*100,currency:"INR",receipt:`shynora_${Date.now()}`});
    const order=await store.createOrder({...draft,razorpayOrderId:rzpOrder.id,status:"payment-pending"});
    res.json({order,razorpayOrderId:rzpOrder.id,amount:rzpOrder.amount,keyId:process.env.RAZORPAY_KEY_ID});
  }catch(e){ res.status(400).json({error:e.message||"Could not start payment"}); }
});
app.post("/api/payment/razorpay/verify",auth,async(req,res)=>{
  const {orderId,razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body||{};
  const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET||"").update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  if(!razorpay_signature||expected.length!==razorpay_signature.length||!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(razorpay_signature)))
    return res.status(400).json({error:"Payment verification failed"});
  const order=await store.updateOrder(orderId,{status:"placed",paymentStatus:"paid",razorpayPaymentId:razorpay_payment_id});
  res.json({order});
});

const dist=path.join(__dirname,"..","dist");
app.use(express.static(dist));
app.get(/^(?!\/api\/).*/,(_req,res)=>res.sendFile(path.join(dist,"index.html")));
app.listen(PORT,()=>console.log(`Shynora server on http://localhost:${PORT}`));
