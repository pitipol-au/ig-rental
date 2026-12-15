// app/api/customer-data/route.ts
//
// Delete one customer's data, from the button on their chat page.
// The work and the rules are in lib/customerData.ts.
//
// Behind the login cookie: listed in proxy.ts's matcher. Without that
// line anyone could wipe any customer's history by guessing an id.
//
// 409 when the customer still has an active booking, with the order
// numbers, so the dashboard can say which bookings to close first.

import { deleteCustomerData } from '../../../lib/customerData';

export const dynamic = 'force-dynamic';

export async function DELETE(req: Request) {
  let customerId = '';
  try {
    const body = await req.json();
    customerId = String(body?.customerId ?? '').trim();
  } catch {
    // Falls through to the 400 below.
  }

  if (!customerId) {
    return Response.json({ ok: false, error: 'bad customerId' }, { status: 400 });
  }

  try {
    const result = await deleteCustomerData(customerId);

    if (!result.ok) {
      return Response.json(result, { status: 409 });
    }

    // The id only, never the name: this log line is the record that
    // the deletion happened, and must not itself keep what was deleted.
    console.log(
      `[DATA DELETED] ${customerId} — ${result.deletedOrders} booking(s), ` +
      `conversation ${result.deletedConversation ? 'deleted' : 'not found'}`
    );
    return Response.json(result);
  } catch (err) {
    console.error(`[DATA DELETE FAILED] ${customerId}:`, err);
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
