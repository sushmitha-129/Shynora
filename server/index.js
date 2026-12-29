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
import nodemailer from "nodemailer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json({ limit: "3mb" }));
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-only-change-me";
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
const IS_PROD = process.env.NODE_ENV === "production" || !!process.env.RENDER;
const SMTP_CONFIGURED = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const ORDER_STATUSES = ["pending_payment","awaiting_payment","placed","confirmed","dispatched","shipped","out_for_delivery","delivered","cancelled"];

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

let dbReady = false;
const mem = { users: [], products: seedProducts.map((p,i)=>({id:`seed-${i+1}`,...p,isActive:true,createdAt:new Date()})), orders: [] };
let User, Product, Order;
if (process.env.MONGODB_URI) {
  // emailVerified has no default: pre-v2 accounts have it undefined and are
  // grandfathered as verified in syncUser(). New signups set it false.
  const userSchema = new mongoose.Schema({name:String,email:{type:String,unique:true,lowercase:true},passwordHash:String,role:{type:String,default:"customer"},emailVerified:Boolean,otpHash:String,otpPurpose:String,otpExpires:Date,otpAttempts:{type:Number,default:0},otpSentAt:Date,addresses:{type:Array,default:[]},cart:{type:Array,default:[]}},{timestamps:true});
  const productSchema = new mongoose.Schema({name:String,price:Number,compareAt:Number,category:String,description:String,stock:{type:Number,default:0},image:String,featured:Boolean,isActive:{type:Boolean,default:true}},{timestamps:true});
  const orderSchema = new mongoose.Schema({userId:String,customer:Object,items:Array,subtotal:Number,shipping:Number,total:Number,status:{type:String,default:"awaiting_payment"},paymentMethod:String,paymentStatus:{type:String,default:"pending"},razorpayOrderId:String,razorpayPaymentId:String,statusHistory:{type:Array,default:[]},stockDeducted:{type:Boolean,default:false}},{timestamps:true});
  User = mongoose.model("User", userSchema); Product = mongoose.model("Product", productSchema); Order = mongoose.model("Order", orderSchema);
  mongoose.connect(process.env.MONGODB_URI).then(async()=>{ dbReady=true; if(await Product.countDocuments()===0) await Product.insertMany(seedProducts); console.log("MongoDB connected"); })
    .catch(e=>console.error("MongoDB connect failed, in-memory demo:", e.message));
} else console.log("No MONGODB_URI — in-memory demo mode");

const norm = d => d ? ({...d, id:String(d._id||d.id), _id:undefined, passwordHash:undefined, otpHash:undefined}) : d;
const withId = u => u ? ({...u, id:String(u._id||u.id)}) : null;
const store = {
  async findUser(email){ if(dbReady) return withId(await User.findOne({email}).lean()); return mem.users.find(u=>u.email===email)||null; },
  async findUserById(id){ if(dbReady && mongoose.isValidObjectId(id)) return withId(await User.findById(id).lean()); return mem.users.find(u=>u.id===id)||null; },
  async createUser(u){ if(dbReady) return withId((await User.create(u)).toObject()); const c={id:crypto.randomUUID(),createdAt:new Date(),...u}; mem.users.push(c); return c; },
  async updateUser(id,patch){ if(dbReady && mongoose.isValidObjectId(id)) return withId(await User.findByIdAndUpdate(id,patch,{new:true}).lean()); const u=mem.users.find(x=>x.id===id); if(u)Object.assign(u,patch); return u||null; },
  async allUsers(){ if(dbReady) return (await User.find({}).lean()).map(withId); return mem.users; },
  async products(all=false){ if(dbReady) return (await Product.find(all?{}:{isActive:true}).sort({createdAt:-1}).lean()).map(norm); return mem.products.filter(p=>all||p.isActive); },
  async product(id){ if(dbReady && mongoose.isValidObjectId(id)){const p=await Product.findById(id).lean(); return p?norm(p):null;} return mem.products.find(p=>p.id===id)||null; },
  async createProduct(p){ if(dbReady) return norm((await Product.create(p)).toObject()); const c={id:crypto.randomUUID(),isActive:true,createdAt:new Date(),...p}; mem.products.unshift(c); return c; },
  async updateProduct(id,patch){ if(dbReady && mongoose.isValidObjectId(id)){const c=await Product.findByIdAndUpdate(id,patch,{new:true}).lean(); return c?norm(c):null;} const p=mem.products.find(x=>x.id===id); if(p)Object.assign(p,patch); return p||null; },
  async createOrder(o){ if(dbReady) return norm((await Order.create(o)).toObject()); const c={id:crypto.randomUUID(),createdAt:new Date(),updatedAt:new Date(),...o}; mem.orders.unshift(c); return norm(c); },
  async order(id){ if(dbReady && mongoose.isValidObjectId(id)){const o=await Order.findById(id).lean(); return o?norm(o):null;} const o=mem.orders.find(x=>x.id===id); return o?norm(o):null; },
  async orders(filter={}){ if(dbReady) return (await Order.find(filter).sort({createdAt:-1}).lean()).map(norm); return mem.orders.filter(o=>!filter.userId||o.userId===filter.userId).map(norm); },
  async updateOrder(id,patch){ if(dbReady && mongoose.isValidObjectId(id)){const c=await Order.findByIdAndUpdate(id,patch,{new:true}).lean(); return c?norm(c):null;} const o=mem.orders.find(x=>x.id===id); if(o){Object.assign(o,patch);o.updatedAt=new Date();} return o?norm(o):null; },
};

const sign = u => jwt.sign({sub:u.id,email:u.email,role:u.role,name:u.name},JWT_SECRET,{expiresIn:"30d"});
const publicUser = u => ({id:u.id,name:u.name,email:u.email,role:u.role,emailVerified:u.emailVerified!==false});
const isAdminEmail = email => ADMIN_EMAILS.includes((email||"").toLowerCase());

// Fix for existing accounts: promote ADMIN_EMAILS to admin, grandfather pre-v2 verified.
async function syncUser(user){
  if(!user) return user;
  const patch={};
  if(isAdminEmail(user.email) && user.role!=="admin") patch.role="admin";
  if(user.emailVerified===undefined) patch.emailVerified=true;
  return Object.keys(patch).length ? store.updateUser(user.id,patch) : user;
}
async function auth(req,res,next){
  const t=(req.headers.authorization||"").replace("Bearer ","");
  if(!t) return res.status(401).json({error:"Login required"});
  let payload; try{ payload=jwt.verify(t,JWT_SECRET); }catch{ return res.status(401).json({error:"Session expired, login again"}); }
  let user = await store.findUserById(payload.sub) || await store.findUser(payload.email);
  if(!user) return res.status(401).json({error:"Account not found, login again"});
  user = await syncUser(user);
  if(user.emailVerified===false) return res.status(403).json({error:"Please verify your email first",code:"EMAIL_NOT_VERIFIED"});
  req.user={sub:user.id,email:user.email,role:user.role,name:user.name}; req.dbUser=user; next();
}
const adminOnly=(req,res,next)=> req.user.role==="admin"?next():res.status(403).json({error:"Admins only"});
const strongPassword=p=> typeof p==="string" && p.length>=8 && /[A-Za-z]/.test(p) && /\d/.test(p);
const validEmail=e=> /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||"");
const hits=new Map();
function rateLimit(req,res,next){
  const key=`${req.ip}:${(req.body?.email||"").toLowerCase()}:${req.path}`, now=Date.now();
  const arr=(hits.get(key)||[]).filter(t=>now-t<15*60*1000);
  if(arr.length>=20) return res.status(429).json({error:"Too many attempts. Try again in a few minutes."});
  arr.push(now); hits.set(key,arr); next();
}

// OTP email via SMTP (e.g. Brevo). Production without SMTP refuses signup
// rather than faking verification; dev returns devOtp for local testing only.
let transporter=null;
if(SMTP_CONFIGURED) transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT||587)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
async function sendOtpEmail(email,otp,purpose){
  if(!transporter) return false;
  const line = purpose==="reset" ? "Use this code to reset your Shynora password:" : "Welcome to Shynora! Use this code to verify your email:";
  await transporter.sendMail({from:process.env.SMTP_FROM||process.env.SMTP_USER,to:email,
    subject:purpose==="reset"?"Shynora password reset code":"Verify your Shynora account",
    text:`${line}\n\n${otp}\n\nExpires in 10 minutes. If you did not request it, ignore this email.`,
    html:`<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;background:#f8f3ef;border-radius:16px"><h2 style="color:#2f4f46;letter-spacing:2px">SHYNORA</h2><p>${line}</p><p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#2f4f46">${otp}</p><p style="color:#666">Expires in 10 minutes.</p></div>`});
  return true;
}
const smtpError=()=>{const e=new Error("Email verification is not set up yet (SMTP missing on server). Please contact Shynora on Instagram @the.shynora.");e.status=503;e.code="EMAIL_NOT_CONFIGURED";return e;};
async function issueOtp(user,purpose){
  if(IS_PROD && !SMTP_CONFIGURED) throw smtpError();
  if(user.otpSentAt && user.otpPurpose===purpose && Date.now()-new Date(user.otpSentAt).getTime()<60000){
    const e=new Error("Please wait a minute before requesting another code."); e.status=429; throw e;
  }
  const otp=String(crypto.randomInt(100000,1000000));
  await store.updateUser(user.id,{otpHash:await bcrypt.hash(otp,10),otpPurpose:purpose,otpExpires:new Date(Date.now()+10*60*1000),otpAttempts:0,otpSentAt:new Date()});
  const sent=await sendOtpEmail(user.email,otp,purpose).catch(err=>{console.error("OTP email failed:",err.message);return false;});
  if(IS_PROD && !sent){const e=new Error("Could not send verification email. Try again shortly.");e.status=502;throw e;}
  return {sent, ...(IS_PROD?{}:{devOtp:otp})};
}
async function checkOtp(user,otp,purpose){
  if(!user.otpHash||user.otpPurpose!==purpose) return "No code pending. Request a new code.";
  if(!user.otpExpires||new Date(user.otpExpires).getTime()<Date.now()) return "Code expired. Request a new code.";
  if((user.otpAttempts||0)>=5) return "Too many wrong attempts. Request a new code.";
  if(!(await bcrypt.compare(String(otp||""),user.otpHash))){await store.updateUser(user.id,{otpAttempts:(user.otpAttempts||0)+1});return "Incorrect code. Please check and try again.";}
  return null;
}
const clearOtp={otpHash:null,otpPurpose:null,otpExpires:null,otpAttempts:0,otpSentAt:null};

app.get("/api/health",(_req,res)=>res.json({ok:true,db:dbReady?"mongodb":"in-memory-demo",razorpay:!!process.env.RAZORPAY_KEY_ID,emailVerification:SMTP_CONFIGURED,upi:!!process.env.UPI_ID,whatsapp:!!process.env.WHATSAPP_NUMBER}));

app.post("/api/auth/register",rateLimit,async(req,res)=>{
  const {name,email,password}=req.body||{}; const em=(email||"").toLowerCase().trim();
  if(!name?.trim()||!validEmail(em)) return res.status(400).json({error:"Valid name and email required"});
  if(!strongPassword(password)) return res.status(400).json({error:"Password must be at least 8 characters with a letter and a number"});
  if(IS_PROD && !SMTP_CONFIGURED){const e=smtpError();return res.status(503).json({error:e.message,code:e.code});}
  const existing=await store.findUser(em);
  if(existing && existing.emailVerified!==false) return res.status(409).json({error:"Account already exists. Please login."});
  const user = existing
    ? await store.updateUser(existing.id,{name:name.trim(),passwordHash:await bcrypt.hash(password,10),role:isAdminEmail(em)?"admin":existing.role,otpSentAt:null})
    : await store.createUser({name:name.trim(),email:em,passwordHash:await bcrypt.hash(password,10),role:isAdminEmail(em)?"admin":"customer",emailVerified:false});
  try{ const r=await issueOtp(user,"verify"); res.status(201).json({needsVerification:true,email:em,message:"We sent a 6-digit code to your email.",...r}); }
  catch(e){ res.status(e.status||500).json({error:e.message,code:e.code}); }
});
app.post("/api/auth/verify-email",rateLimit,async(req,res)=>{
  let user=await store.findUser((req.body?.email||"").toLowerCase().trim());
  if(!user) return res.status(404).json({error:"Account not found. Please sign up."});
  if(user.emailVerified!==false){user=await syncUser(user);return res.json({token:sign(user),user:publicUser(user)});}
  const err=await checkOtp(user,req.body?.otp,"verify"); if(err) return res.status(400).json({error:err});
  user=await syncUser(await store.updateUser(user.id,{emailVerified:true,...clearOtp}));
  res.json({token:sign(user),user:publicUser(user)});
});
app.post("/api/auth/resend-otp",rateLimit,async(req,res)=>{
  const user=await store.findUser((req.body?.email||"").toLowerCase().trim());
  if(!user) return res.status(404).json({error:"Account not found. Please sign up."});
  if(user.emailVerified!==false) return res.json({message:"Email already verified. Please login."});
  try{const r=await issueOtp(user,"verify");res.json({message:"New code sent to your email.",...r});}
  catch(e){res.status(e.status||500).json({error:e.message,code:e.code});}
});
app.post("/api/auth/login",rateLimit,async(req,res)=>{
  const em=(req.body?.email||"").toLowerCase().trim();
  let user=await store.findUser(em);
  if(!user||!(await bcrypt.compare(req.body?.password||"",user.passwordHash))) return res.status(401).json({error:"Incorrect email or password"});
  user=await syncUser(user);
  if(user.emailVerified===false) return res.status(403).json({error:"Please verify your email first. We can send you a new code.",code:"EMAIL_NOT_VERIFIED",email:em});
  res.json({token:sign(user),user:publicUser(user)});
});
app.post("/api/auth/forgot-password",rateLimit,async(req,res)=>{
  const user=await store.findUser((req.body?.email||"").toLowerCase().trim());
  if(!user) return res.json({message:"If an account exists for that email, a reset code has been sent."});
  try{const r=await issueOtp(user,"reset");res.json({message:"If an account exists for that email, a reset code has been sent.",...r});}
  catch(e){res.status(e.status||500).json({error:e.message,code:e.code});}
});
app.post("/api/auth/reset-password",rateLimit,async(req,res)=>{
  const user=await store.findUser((req.body?.email||"").toLowerCase().trim());
  if(!user) return res.status(404).json({error:"Account not found"});
  if(!strongPassword(req.body?.password)) return res.status(400).json({error:"Password must be at least 8 characters with a letter and a number"});
  const err=await checkOtp(user,req.body?.otp,"reset"); if(err) return res.status(400).json({error:err});
  const updated=await syncUser(await store.updateUser(user.id,{passwordHash:await bcrypt.hash(req.body.password,10),emailVerified:true,...clearOtp}));
  res.json({token:sign(updated),user:publicUser(updated)});
});
app.get("/api/auth/me",auth,(req,res)=>res.json({user:publicUser(req.dbUser)}));

const validImage=img=>{const v=String(img||"");return (v.startsWith("data:image/")&&v.length<=1300000)||(/^https?:\/\//.test(v)&&v.length<=2000)||v.startsWith("/images/")?v:"/images/combo_jewellry.png";};
// Saved delivery addresses (Amazon-style address book)
const INDIAN_STATES=["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
function sanitizeAddress(b={}){
  const a={fullName:String(b.fullName||b.name||"").trim(),phone:String(b.phone||"").replace(/\D/g,"").slice(-10),
    pincode:String(b.pincode||"").replace(/\D/g,""),house:String(b.house||"").trim(),street:String(b.street||"").trim(),
    landmark:String(b.landmark||"").trim(),city:String(b.city||"").trim(),state:String(b.state||"").trim(),
    type:["Home","Work","Other"].includes(b.type)?b.type:"Home",isDefault:!!b.isDefault};
  if(!a.fullName||!/^[6-9]\d{9}$/.test(a.phone)||!/^\d{6}$/.test(a.pincode)||!a.house||!a.street||!a.city||!a.state)
    throw new Error("Please fill full name, 10-digit mobile, PIN code, house/flat, street/area, city and state");
  if(!INDIAN_STATES.includes(a.state)) throw new Error("Please select a valid Indian state");
  return a;
}
const userAddresses=u=>Array.isArray(u?.addresses)?u.addresses:[];
async function saveAddresses(userId,list){
  // exactly one default when list non-empty
  const lastDefault=[...list].reverse().find(a=>a.isDefault);
  list=list.map(a=>({...a,isDefault:lastDefault?a.id===lastDefault.id:false}));
  if(list.length&&!lastDefault) list[0]={...list[0],isDefault:true};
  await store.updateUser(userId,{addresses:list}); return list;
}
app.get("/api/addresses",auth,(req,res)=>res.json({addresses:userAddresses(req.dbUser)}));
app.post("/api/addresses",auth,async(req,res)=>{
  try{ const a={id:crypto.randomUUID(),...sanitizeAddress(req.body)};
    const list=await saveAddresses(req.user.sub,[...userAddresses(req.dbUser),a]);
    res.status(201).json({address:list.find(x=>x.id===a.id),addresses:list});
  }catch(e){res.status(400).json({error:e.message});}
});
app.patch("/api/addresses/:id",auth,async(req,res)=>{
  try{ const cur=userAddresses(req.dbUser);
    if(!cur.some(a=>a.id===req.params.id)) return res.status(404).json({error:"Address not found"});
    const a={id:req.params.id,...sanitizeAddress(req.body)};
    const list=await saveAddresses(req.user.sub,cur.map(x=>x.id===a.id?a:x));
    res.json({address:list.find(x=>x.id===a.id),addresses:list});
  }catch(e){res.status(400).json({error:e.message});}
});
app.delete("/api/addresses/:id",auth,async(req,res)=>{
  const cur=userAddresses(req.dbUser);
  if(!cur.some(a=>a.id===req.params.id)) return res.status(404).json({error:"Address not found"});
  const list=await saveAddresses(req.user.sub,cur.filter(a=>a.id!==req.params.id));
  res.json({ok:true,addresses:list});
});

const sanitizeProduct=(b={})=>({name:String(b.name||"").trim(),price:Math.max(0,Number(b.price)||0),compareAt:b.compareAt?Number(b.compareAt):undefined,category:String(b.category||"").trim(),description:String(b.description||"").trim(),stock:Math.max(0,Number(b.stock)||0),image:validImage(b.image),featured:!!b.featured,...(b.isActive!==undefined?{isActive:!!b.isActive}:{})});

// Server-side cart: same account = same cart on mobile + laptop.
async function sanitizeCartItems(items){
  const out=new Map();
  for(const it of Array.isArray(items)?items:[]){
    const prod=await store.product(it.id||it.productId);
    if(!prod||prod.isActive===false) continue;
    const qty=Math.max(1,Math.min(10,Number(it.quantity)||1));
    const prev=out.get(prod.id);
    out.set(prod.id,{id:prod.id,name:prod.name,price:prod.price,compareAt:prod.compareAt,image:prod.image,category:prod.category,quantity:Math.min(10,(prev?.quantity||0)+qty)});
  }
  return [...out.values()];
}
const userCart=u=>Array.isArray(u?.cart)?u.cart:[];
async function saveCart(userId,items){ const cart=await sanitizeCartItems(items); await store.updateUser(userId,{cart}); return cart; }
app.get("/api/cart",auth,async(req,res)=>res.json({cart:await sanitizeCartItems(userCart(req.dbUser))}));
app.put("/api/cart",auth,async(req,res)=>res.json({cart:await saveCart(req.user.sub,req.body?.items||req.body?.cart||[])}));
app.post("/api/cart",auth,async(req,res)=>{
  // merge guest/local items into saved cart (quantities add), or add one item
  const incoming=req.body?.items||req.body?.cart||(req.body?.id?[{id:req.body.id,quantity:req.body.quantity||1}]:[]);
  res.json({cart:await saveCart(req.user.sub,[...userCart(req.dbUser),...incoming])});
});
app.delete("/api/cart",auth,async(req,res)=>{await store.updateUser(req.user.sub,{cart:[]});res.json({ok:true,cart:[]});});
app.delete("/api/cart/:id",auth,async(req,res)=>res.json({cart:await saveCart(req.user.sub,userCart(req.dbUser).filter(i=>i.id!==req.params.id))}));

app.get("/api/products",async(_req,res)=>res.json({products:await store.products()}));
app.get("/api/products/:id",async(req,res)=>{const p=await store.product(req.params.id);if(!p||p.isActive===false)return res.status(404).json({error:"Product not found"});res.json({product:p});});
app.get("/api/admin/products",auth,adminOnly,async(_req,res)=>res.json({products:await store.products(true)}));
app.post("/api/products",auth,adminOnly,async(req,res)=>{const p=sanitizeProduct(req.body);if(!p.name||!p.price||!p.category)return res.status(400).json({error:"Name, price and category required"});res.status(201).json({product:await store.createProduct({isActive:true,...p})});});
app.patch("/api/products/:id",auth,adminOnly,async(req,res)=>{const p=await store.updateProduct(req.params.id,sanitizeProduct(req.body));if(!p)return res.status(404).json({error:"Product not found"});res.json({product:p});});
app.delete("/api/products/:id",auth,adminOnly,async(req,res)=>{await store.updateProduct(req.params.id,{isActive:false});res.json({ok:true});});

app.get("/api/payment/config",(_req,res)=>res.json({razorpayEnabled:!!(process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET),keyId:process.env.RAZORPAY_KEY_ID||null,upiId:process.env.UPI_ID||null,whatsapp:process.env.WHATSAPP_NUMBER||null}));
const historyEntry=(status,note="")=>({status,note,at:new Date().toISOString()});
async function buildOrder(userId,body){
  const c=body.customer||{};
  const addrText=c.address?.trim()||[c.house,c.street,c.landmark&&`Near ${c.landmark}`].filter(Boolean).join(", ");
  if(!c.name?.trim()||!/^[6-9]\d{9}$/.test(String(c.phone||"").replace(/\D/g,"").slice(-10))||!addrText||!c.city?.trim()||!c.state?.trim()||!/^\d{6}$/.test(String(c.pincode||"")))
    throw new Error("Please fill name, 10-digit phone, house/street address, city, state and 6-digit PIN code");
  c.address=addrText;
  const items=[];
  for(const it of body.items||[]){
    const p=await store.product(it.id);
    if(!p||p.isActive===false) throw new Error("A product in your cart is unavailable");
    const qty=Math.max(1,Math.min(10,Number(it.quantity)||1));
    if((p.stock??0)<qty) throw new Error(`Only ${p.stock} left of ${p.name}`);
    items.push({id:p.id,name:p.name,price:p.price,image:p.image,quantity:qty});
  }
  if(!items.length) throw new Error("Cart is empty");
  const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0), shipping=subtotal>=999?0:79;
  return {userId,customer:c,items,subtotal,shipping,total:subtotal+shipping};
}
async function deductStock(order){
  if(order.stockDeducted) return;
  for(const i of order.items){const p=await store.product(i.id);if(p)await store.updateProduct(i.id,{stock:Math.max(0,(p.stock||0)-i.quantity)});}
  await store.updateOrder(order.id,{stockDeducted:true});
}
app.post("/api/orders",auth,async(req,res)=>{
  try{
    const method=req.body.paymentMethod;
    if(method==="razorpay") return res.status(400).json({error:"Use Razorpay checkout to pay online"});
    if(!["manual","upi","whatsapp","instagram"].includes(method))
      return res.status(400).json({error:"Cash on Delivery is not available. Pay online via Razorpay UPI, or confirm via WhatsApp/Instagram."});
    const draft=await buildOrder(req.user.sub,req.body);
    const order=await store.createOrder({...draft,status:"awaiting_payment",paymentMethod:"manual",paymentStatus:"pending",
      statusHistory:[historyEntry("placed","Order placed"),historyEntry("awaiting_payment","Awaiting payment confirmation via WhatsApp/Instagram")]});
    await store.updateUser(req.user.sub,{cart:[]});
    res.status(201).json({order:await store.order(order.id)});
  }catch(e){res.status(400).json({error:e.message});}
});
app.get("/api/orders/mine",auth,async(req,res)=>res.json({orders:await store.orders({userId:req.user.sub})}));
app.get("/api/orders/:id",auth,async(req,res)=>{
  const o=await store.order(req.params.id);
  if(!o||(o.userId!==req.user.sub&&req.user.role!=="admin")) return res.status(404).json({error:"Order not found"});
  res.json({order:o});
});
async function razorpayCheckout(order,res){
  const rzp=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
  const rzpOrder=await rzp.orders.create({amount:order.total*100,currency:"INR",receipt:`shynora_${String(order.id).slice(-12)}`});
  const updated=await store.updateOrder(order.id,{razorpayOrderId:rzpOrder.id,status:"pending_payment"});
  res.json({order:updated,razorpayOrderId:rzpOrder.id,amount:rzpOrder.amount,keyId:process.env.RAZORPAY_KEY_ID});
}
app.post("/api/payment/razorpay/create",auth,async(req,res)=>{
  if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({error:"Razorpay not configured yet. Confirm via WhatsApp/Instagram instead."});
  try{
    const draft=await buildOrder(req.user.sub,req.body);
    const order=await store.createOrder({...draft,status:"pending_payment",paymentMethod:"razorpay",paymentStatus:"pending",statusHistory:[historyEntry("placed","Order placed"),historyEntry("pending_payment","Waiting for Razorpay payment")]});
    await store.updateUser(req.user.sub,{cart:[]});
    await razorpayCheckout(order,res);
  }catch(e){res.status(400).json({error:e.message||"Could not start payment"});}
});
app.post("/api/payment/razorpay/retry/:id",auth,async(req,res)=>{
  if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({error:"Razorpay not configured yet."});
  const o=await store.order(req.params.id);
  if(!o||o.userId!==req.user.sub) return res.status(404).json({error:"Order not found"});
  if(o.paymentStatus==="paid") return res.status(400).json({error:"Order already paid"});
  try{await razorpayCheckout(o,res);}catch(e){res.status(400).json({error:e.message||"Could not restart payment"});}
});
app.post("/api/payment/razorpay/verify",auth,async(req,res)=>{
  const {orderId,razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body||{};
  const existing=await store.order(orderId);
  if(!existing||existing.userId!==req.user.sub) return res.status(404).json({error:"Order not found"});
  if(existing.razorpayOrderId!==razorpay_order_id) return res.status(400).json({error:"Payment does not match this order"});
  const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET||"").update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  if(!razorpay_signature||expected.length!==razorpay_signature.length||!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(razorpay_signature)))
    return res.status(400).json({error:"Payment verification failed"});
  const order=await store.updateOrder(orderId,{status:"confirmed",paymentStatus:"paid",razorpayPaymentId:razorpay_payment_id,statusHistory:[...(existing.statusHistory||[]),historyEntry("confirmed","Payment received via Razorpay")]});
  await deductStock(order);
  res.json({order:await store.order(orderId)});
});

app.get("/api/admin/stats",auth,adminOnly,async(_req,res)=>{
  const [orders,users,products]=await Promise.all([store.orders(),store.allUsers(),store.products(true)]);
  res.json({stats:{orders:orders.length,revenue:orders.filter(o=>o.paymentStatus==="paid").reduce((s,o)=>s+o.total,0),
    awaitingAmount:orders.filter(o=>["pending_payment","awaiting_payment"].includes(o.status)).reduce((s,o)=>s+o.total,0),
    awaitingPayment:orders.filter(o=>["pending_payment","awaiting_payment"].includes(o.status)).length,
    customers:users.filter(u=>u.role!=="admin").length,products:products.filter(p=>p.isActive!==false).length}});
});
app.get("/api/admin/orders",auth,adminOnly,async(_req,res)=>res.json({orders:await store.orders()}));
app.patch("/api/admin/orders/:id",auth,adminOnly,async(req,res)=>{
  const existing=await store.order(req.params.id);
  if(!existing) return res.status(404).json({error:"Order not found"});
  const patch={};
  if(req.body.status){
    if(!ORDER_STATUSES.includes(req.body.status)) return res.status(400).json({error:"Invalid status"});
    patch.status=req.body.status;
    if(req.body.status!==existing.status) patch.statusHistory=[...(existing.statusHistory||[]),historyEntry(req.body.status,req.body.note||"Updated by Shynora")];
  }
  if(req.body.paymentStatus){
    if(!["pending","paid","failed","refunded"].includes(req.body.paymentStatus)) return res.status(400).json({error:"Invalid payment status"});
    patch.paymentStatus=req.body.paymentStatus;
    if(req.body.paymentStatus==="paid"&&["awaiting_payment","pending_payment","placed"].includes(patch.status||existing.status)){
      patch.status="confirmed";
      patch.statusHistory=[...(patch.statusHistory||existing.statusHistory||[]),historyEntry("confirmed","Payment confirmed by Shynora")];
    }
  }
  const order=await store.updateOrder(req.params.id,patch);
  if(["confirmed","dispatched","shipped","out_for_delivery","delivered"].includes(order.status)) await deductStock(order);
  res.json({order:await store.order(req.params.id)});
});

const dist=path.join(__dirname,"..","dist");
// index.html must never be cached or phones/laptops keep serving an old
// bundle (stale checkout) after a deploy; hashed assets cache forever.
app.use(express.static(dist,{index:false,setHeaders:(res,file)=>{
  if(file.endsWith("index.html")) res.setHeader("Cache-Control","no-cache, no-store, must-revalidate");
  else if(/\/assets\//.test(file)) res.setHeader("Cache-Control","public, max-age=31536000, immutable");
}}));
app.get(/^(?!\/api\/).*/,(_req,res)=>{res.setHeader("Cache-Control","no-cache, no-store, must-revalidate");res.sendFile(path.join(dist,"index.html"));});
app.listen(PORT,()=>console.log(`Shynora server on http://localhost:${PORT}`));
