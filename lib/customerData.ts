// lib/customerData.ts
//
// Deleting one customer's data, for the promise made on /data-deletion:
// a customer DMs "ขอลบข้อมูล", staff deletes their chat history,
// profile and bookings within 30 days.
//
// WHAT IS DELETED (everything this app keeps about a customer)
//   conversations  the row with their name, username, profile picture
//                  and follower count; its messages go with it
//                  (ON DELETE CASCADE in lib/db/schema.ts)
//   orders         their bookings, including the payment-slip link
//   Redis          the short-lived chat memory and flags
//
// WHAT BLOCKS IT
// A booking still in progress (pending_deposit, confirmed, picked_up).
// The deletion page promises to keep only what is needed to finish an
// active booking, and deleting it would also free the dates in the
// availability check while the item is still out. So the owner closes
// the booking (returned or cancelled) first, then deletes. Nothing is
// deleted at all in that case, so there is never a half-deleted
// customer.
//
// ORDER OF DELETION
// Redis first, then orders, then the conversation. If a step fails the
// caller gets an error and can press the button again: every step is
// safe to repeat. The conversation goes last because it is what the
// dashboard shows; while it is still there, the owner can see the
// deletion did not finish.
//
// AFTER DELETION
// The customer is unknown to the app again. If they message later the
// bot answers as it would any new customer, and a new record starts —
// /data-deletion says so ("Messages you send after a deletion are
// handled again under our Privacy Policy").
//
// NOT TOUCHED
// digests: daily counts and a model-written summary of the day's
// trade, with no names or ids in them.

import { and, eq, inArray } from 'drizzle-orm';
import { db, getShopId } from './db';
import { conversations, orders, type OrderStatus } from './db/schema';
import { forgetCustomer } from './memory';

/** Bookings that must be closed before their customer can be deleted. */
const ACTIVE_STATUSES: OrderStatus[] = ['pending_deposit', 'confirmed', 'picked_up'];

export type DeleteResult =
  | { ok: true; deletedOrders: number; deletedConversation: boolean }
  | { ok: false; reason: 'active_orders'; activeOrderNos: string[] };

export async function deleteCustomerData(customerId: string): Promise<DeleteResult> {
  const shopId = await getShopId();
  const mine = and(eq(orders.shopId, shopId), eq(orders.customerId, customerId));

  const active = await db
    .select({ orderNo: orders.orderNo })
    .from(orders)
    .where(and(mine, inArray(orders.status, ACTIVE_STATUSES)));

  if (active.length > 0) {
    return {
      ok: false,
      reason: 'active_orders',
      activeOrderNos: active.map(o => o.orderNo),
    };
  }

  await forgetCustomer(customerId);

  const deletedOrders = await db
    .delete(orders)
    .where(mine)
    .returning({ id: orders.id });

  const deletedConversation = await db
    .delete(conversations)
    .where(and(eq(conversations.shopId, shopId), eq(conversations.customerId, customerId)))
    .returning({ id: conversations.id });

  return {
    ok: true,
    deletedOrders: deletedOrders.length,
    deletedConversation: deletedConversation.length > 0,
  };
}
