import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { orderTrackingLookupSchema } from "@/lib/schemas";

function matchesContact(
  order: { customerEmail: string; customerPhone: string },
  contact: string,
) {
  const normalizedContact = contact.trim().toLocaleLowerCase("tr-TR");

  return [order.customerEmail, order.customerPhone].some(
    (value) => value.trim().toLocaleLowerCase("tr-TR") === normalizedContact,
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params;
  const url = new URL(request.url);
  const parsedLookup = orderTrackingLookupSchema.safeParse({
    orderNumber,
    contact: url.searchParams.get("contact"),
  });

  if (!parsedLookup.success) {
    return NextResponse.json({ message: "Sipariş numarası ve iletişim bilgisi gerekli." }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      select: {
        orderNumber:true, status:true, paymentStatus:true, createdAt:true,
        customerEmail:true, customerPhone:true,
        items:{select:{id:true,productId:true,productName:true,quantity:true,totalPrice:true}},
      },
    });

    if (!order || !matchesContact(order, parsedLookup.data.contact)) {
      return NextResponse.json({ message: "Sipariş bulunamadı. Numarayı ve siparişte kullandığınız iletişim bilgisini kontrol edin." }, { status: 404 });
    }

    return NextResponse.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      items: order.items.map(item => ({...item, totalPrice:Number(item.totalPrice)})),
    }, {headers: {"Cache-Control":"private, no-store"}});
  } catch {
    return NextResponse.json({message:"Sipariş şu anda sorgulanamıyor. Lütfen tekrar deneyin."}, {status:503});
  }
}
