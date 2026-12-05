import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";

export const runtime = "nodejs";

export async function PATCH(request,{params}){
  try{
    const admin=await getSessionAgent();
    if(!admin||admin.status!=="ACTIVE"||admin.role!=="ADMIN")return NextResponse.json({error:"Administrator access is required."},{status:403});
    const {status}=await request.json();
    const allowed=["PENDING","PAID","PROCESSING","DISPATCHED","DELIVERED","CANCELLED","REFUNDED"];
    if(!allowed.includes(status))return NextResponse.json({error:"Invalid order status."},{status:400});
    const existing=await prisma.order.findUnique({where:{id:params.id},select:{id:true,status:true}});
    if(!existing)return NextResponse.json({error:"Order not found."},{status:404});
    const updated=await prisma.$transaction([
      prisma.order.update({where:{id:params.id},data:{status}}),
      prisma.auditLog.create({data:{actorId:admin.id,action:"UPDATE",entityType:"Order",entityId:params.id,metadata:{from:existing.status,to:status}}})
    ]);
    return NextResponse.json({message:"Order status updated.",status:updated[0].status});
  }catch(error){console.error("ICD order status error:",error);return NextResponse.json({error:"Order status could not be updated."},{status:500});}
}
