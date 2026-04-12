import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getDB } from "@/lib/db";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
    const body = await request.json();
    const { order } = body;

    if (!order) {
      return NextResponse.json(
        { error: "Order data is required" },
        { status: 400 }
      );
    }

    // Check if email notifications are enabled
    const db = await getDB();
    const settings = await db
      .collection("settings")
      .findOne({ type: "admin" });

    if (settings?.notifications?.emailOnOrder === false) {
      console.log("📧 Order email notifications disabled — skipping");
      return NextResponse.json({ success: true, skipped: true });
    }

    // Get store name from settings
    const storeName = settings?.storeName || "Blaqo Techstore";

    const itemsList = order.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #f0f0f0">${item.name}</td>
            <td style="padding:8px;border-bottom:1px solid #f0f0f0;text-align:center">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #f0f0f0;text-align:right">₦${((item.price * item.quantity) / 100).toLocaleString()}</td>
          </tr>`
      )
      .join("");

    const emailHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb">
        <div style="background:#4f46e5;padding:32px;text-align:center">
          <h1 style="color:white;margin:0;font-size:24px">${storeName} 🛒</h1>
          <p style="color:#c7d2fe;margin:8px 0 0">Order Confirmation</p>
        </div>
        <div style="padding:32px">
          <h2 style="color:#1f2937;margin:0 0 8px">Thank you, ${order.delivery.name}! 🎉</h2>
          <p style="color:#6b7280;margin:0 0 24px">Your order has been placed successfully.</p>
          <div style="background:#f9fafb;border-radius:12px;padding:16px;margin-bottom:24px">
            <p style="margin:0;font-size:12px;color:#9ca3af;font-weight:600;text-transform:uppercase">Order ID</p>
            <p style="margin:4px 0 0;color:#4f46e5;font-weight:700;font-size:14px">#${order.id}</p>
          </div>
          <h3 style="color:#1f2937;margin:0 0 12px;font-size:16px">Items Ordered</h3>
          <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
            <thead>
              <tr style="background:#f9fafb">
                <th style="padding:8px;text-align:left;font-size:12px;color:#6b7280;text-transform:uppercase">Item</th>
                <th style="padding:8px;text-align:center;font-size:12px;color:#6b7280;text-transform:uppercase">Qty</th>
                <th style="padding:8px;text-align:right;font-size:12px;color:#6b7280;text-transform:uppercase">Price</th>
              </tr>
            </thead>
            <tbody>${itemsList}</tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding:12px 8px;font-weight:700;color:#1f2937">Total</td>
                <td style="padding:12px 8px;text-align:right;font-weight:700;color:#4f46e5;font-size:18px">₦${(order.total / 100).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
          <h3 style="color:#1f2937;margin:0 0 12px;font-size:16px">Delivery Details</h3>
          <div style="background:#f9fafb;border-radius:12px;padding:16px;margin-bottom:24px">
            <p style="margin:0 0 4px;color:#374151"><strong>Name:</strong> ${order.delivery.name}</p>
            <p style="margin:0 0 4px;color:#374151"><strong>Phone:</strong> ${order.delivery.phone}</p>
            <p style="margin:0 0 4px;color:#374151"><strong>Address:</strong> ${order.delivery.address}, ${order.delivery.city}</p>
            <p style="margin:0;color:#374151"><strong>Payment:</strong> ${order.paymentMethod}</p>
          </div>
          <div style="background:#ecfdf5;border-radius:12px;padding:16px;text-align:center">
            <p style="margin:0;color:#059669;font-weight:700">
              ${order.status === "Paid" ? "✅ Payment Confirmed" : "⏳ Pay on Delivery — We'll contact you shortly"}
            </p>
          </div>
        </div>
        <div style="background:#f9fafb;padding:24px;text-align:center;border-top:1px solid #e5e7eb">
          <p style="margin:0;color:#9ca3af;font-size:12px">© ${new Date().getFullYear()} ${storeName} · ${settings?.storeAddress || "Nigeria"}</p>
          <p style="margin:4px 0 0;color:#9ca3af;font-size:12px">Questions? Email us at ${settings?.storeEmail || "hello@blaqo.com"}</p>
        </div>
      </div>
    `;

    await resend.emails.send({
      from: `${storeName} <onboarding@resend.dev>`,
      to: order.delivery.email,
      subject: `✅ Order Confirmed — #${order.id.slice(-8)} | ${storeName}`,
      html: emailHtml,
    });

    console.log("✅ Email sent to:", order.delivery.email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}