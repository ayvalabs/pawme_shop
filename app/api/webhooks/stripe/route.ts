import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { adminDb } from '@/lib/firebase-admin';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const userId = session.metadata?.userId;
    const orderItemsRaw = session.metadata?.orderItems;

    if (!userId || !orderItemsRaw) {
      console.error('Missing metadata in checkout session');
      return NextResponse.json({ received: true });
    }

    try {
      const orderItems = JSON.parse(orderItemsRaw);
      const subtotal = orderItems.reduce(
        (s: number, i: any) => s + i.price * i.quantity,
        0
      );
      const shipping = subtotal >= 5000 ? 0 : 599;
      const tax = Math.round(subtotal * 0.08);
      const total = subtotal + shipping + tax;

      // Create order in Firestore
      const orderData = {
        userId,
        userEmail: session.customer_email || '',
        userName: '',
        items: orderItems.map((i: any) => ({
          productId: i.productId,
          productName: i.name,
          productImage: '',
          price: i.price,
          quantity: i.quantity,
        })),
        subtotal,
        shipping,
        tax,
        total,
        status: 'paid',
        stripeSessionId: session.id,
        stripePaymentIntentId: session.payment_intent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const orderRef = await adminDb.collection('shopOrders').add(orderData);

      // Update user's orders array
      const userRef = adminDb.collection('shopUsers').doc(userId);
      const userDoc = await userRef.get();
      if (userDoc.exists) {
        const existingOrders = userDoc.data()?.orders || [];
        await userRef.update({
          orders: [...existingOrders, orderRef.id],
        });
      }

      // Update inventory
      for (const item of orderItems) {
        const productsSnap = await adminDb
          .collection('shopProducts')
          .where('id', '==', item.productId)
          .limit(1)
          .get();

        if (!productsSnap.empty) {
          const productDoc = productsSnap.docs[0];
          const currentInventory = productDoc.data().inventory || 0;
          await productDoc.ref.update({
            inventory: Math.max(0, currentInventory - item.quantity),
            updatedAt: new Date().toISOString(),
          });
        }
      }

      // Send receipt email
      if (session.customer_email) {
        const itemsHtml = orderItems
          .map(
            (i: any) =>
              `<tr>
                <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;">${i.name}</td>
                <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;text-align:center;">${i.quantity}</td>
                <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;text-align:right;">$${(i.price * i.quantity / 100).toFixed(2)}</td>
              </tr>`
          )
          .join('');

        await resend.emails.send({
          from: `PawMe Shop <${process.env.SENDER_EMAIL || 'shop@ayvalabs.com'}>`,
          to: session.customer_email,
          subject: `Order Confirmed — #${orderRef.id.slice(0, 8).toUpperCase()}`,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;background:#fff;">
              <div style="background:#E12878;padding:30px;text-align:center;border-radius:12px 12px 0 0;">
                <h1 style="margin:0;color:#fff;font-size:24px;">🐾 PawMe Shop</h1>
              </div>
              <div style="padding:30px;">
                <h2 style="color:#111;margin:0 0 8px;">Thank you for your order!</h2>
                <p style="color:#6b7280;margin:0 0 24px;">Order #${orderRef.id.slice(0, 8).toUpperCase()}</p>
                
                <table style="width:100%;border-collapse:collapse;font-size:14px;">
                  <thead>
                    <tr style="border-bottom:2px solid #e5e7eb;">
                      <th style="text-align:left;padding:8px 0;color:#374151;">Item</th>
                      <th style="text-align:center;padding:8px 0;color:#374151;">Qty</th>
                      <th style="text-align:right;padding:8px 0;color:#374151;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                </table>

                <div style="margin-top:20px;padding-top:16px;border-top:2px solid #e5e7eb;">
                  <div style="display:flex;justify-content:space-between;font-size:14px;color:#6b7280;margin-bottom:4px;">
                    <span>Subtotal</span>
                    <span>$${(subtotal / 100).toFixed(2)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:14px;color:#6b7280;margin-bottom:4px;">
                    <span>Shipping</span>
                    <span>${shipping === 0 ? 'Free' : '$' + (shipping / 100).toFixed(2)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:14px;color:#6b7280;margin-bottom:8px;">
                    <span>Tax</span>
                    <span>$${(tax / 100).toFixed(2)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;color:#111;">
                    <span>Total</span>
                    <span>$${(total / 100).toFixed(2)}</span>
                  </div>
                </div>

                <p style="margin-top:24px;color:#6b7280;font-size:14px;">
                  We'll send you a shipping confirmation email once your order ships. If you have any questions, reply to this email.
                </p>
              </div>
              <div style="background:#f9fafb;padding:20px;text-align:center;border-radius:0 0 12px 12px;">
                <p style="margin:0;color:#9ca3af;font-size:12px;">© ${new Date().getFullYear()} PawMe Shop by Ayva Labs</p>
              </div>
            </div>
          `,
        });
      }

      console.log('Order created:', orderRef.id);
    } catch (error) {
      console.error('Error processing order:', error);
    }
  }

  return NextResponse.json({ received: true });
}
