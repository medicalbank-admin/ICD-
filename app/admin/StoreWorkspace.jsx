import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAgent } from "@/lib/security/session";
import AdminStoreManager from "./AdminStoreManager";

export const dynamic = "force-dynamic";

export default async function StoreWorkspace({ tab }) {
  const admin = await getSessionAgent();
  if (!admin) redirect("/login");
  if (admin.status !== "ACTIVE") redirect("/pending");
  if (admin.role !== "ADMIN") redirect("/portal");

  const [products, orders] = await Promise.all([
    prisma.product.findMany({
      include: { caseFile: { include: { evidence: { orderBy: { sortOrder: "asc" } } } } },
      orderBy: { createdAt: "desc" }, take: 200
    }),
    prisma.order.findMany({
      include: { items: { include: { product: { select: { name: true, sku: true, imageUrl: true, images: true } } } } },
      orderBy: { createdAt: "desc" }, take: 200
    })
  ]);
  return <AdminStoreManager initialProducts={JSON.parse(JSON.stringify(products))} initialOrders={JSON.parse(JSON.stringify(orders))} initialTab={tab} />;
}
