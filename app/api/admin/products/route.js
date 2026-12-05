import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
export const runtime = "nodejs";
export async function POST(request) {
 try {
  const admin=await getSessionAgent();
  if(!admin||admin.status!=="ACTIVE"||admin.role!=="ADMIN")return NextResponse.json({error:"Administrator access is required."},{status:403});
  const body=await request.json(),sku=String(body.sku||"").trim().toUpperCase(),name=String(body.name||"").trim(),description=String(body.description||"").trim();
  const images=Array.isArray(body.images)?body.images.filter(u=>typeof u==="string"&&/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//.test(u)).slice(0,8):[];
  const price=Number(body.price),stock=Number(body.stock);
  if(!/^[A-Z0-9-]{3,32}$/.test(sku)||name.length<3||description.length<12||!Number.isFinite(price)||price<=0||!Number.isInteger(stock)||stock<0||stock>10000||images.length<1)return NextResponse.json({error:"Enter valid product details and upload at least one product photograph."},{status:400});
  const product=await prisma.product.create({data:{sku,name,description,price,stock,imageUrl:images[0],images,currency:"PKR",isActive:true}});
  await prisma.auditLog.create({data:{actorId:admin.id,action:"CREATE",entityType:"Product",entityId:product.id,metadata:{sku,name,imageCount:images.length}}});
  return NextResponse.json({message:"Product published to the storefront.",product:{id:product.id,sku,name,price:Number(product.price),stock:product.stock,images,imageUrl:images[0],isActive:true}},{status:201});
 }catch(error){console.error("ICD product creation error:",error);return NextResponse.json({error:error.code==="P2002"?"That SKU is already in use.":"The product could not be created."},{status:400});}
}