// app/dashboard/chats/[customerId]/DeleteDataButton.tsx
//
// Delete everything stored about this customer, for a "ขอลบข้อมูล"
// request (see /data-deletion and lib/customerData.ts).
//
// Placed at the bottom of the chat page, plain and small, because it
// is rare and cannot be undone. Two steps: the first press explains
// what goes, the second deletes. When the customer still has an active
// booking the server refuses and this shows which booking to close.
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { C, R } from '../../theme';
import { pick, type Locale } from '../../../../lib/i18n';

type State =
  | { kind: 'idle' }
  | { kind: 'confirm' }
  | { kind: 'busy' }
  | { kind: 'blocked'; orderNos: string[] }
  | { kind: 'error' };

export default function DeleteDataButton({
  customerId,
  locale,
}: {
  customerId: string;
  locale: Locale;
}) {
  const t = pick(locale);
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: 'idle' });

  const remove = async () => {
    setState({ kind: 'busy' });
    try {
      const res = await fetch('/api/customer-data', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ customerId }),
      });
      const data = await res.json();
      if (res.status === 409 && data.reason === 'active_orders') {
        setState({ kind: 'blocked', orderNos: data.activeOrderNos ?? [] });
        return;
      }
      if (!data.ok) throw new Error(data.error ?? 'failed');
      // The thread no longer exists, so go back to the list.
      router.push('/dashboard/chats');
      router.refresh();
    } catch {
      setState({ kind: 'error' });
    }
  };

  if (state.kind === 'blocked') {
    return (
      <div
        className="px-3 py-2.5"
        style={{ background: C.urgentTint, borderRadius: R.chip }}
      >
        <p className="text-[13px] font-semibold" style={{ color: C.urgent }}>
          {t('ยังลบไม่ได้ ลูกค้ามีการจองที่ยังไม่จบ', 'Not deleted: this customer has an open booking')}
        </p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed" style={{ color: C.ink2 }}>
          {t(
            `เปลี่ยนสถานะเป็น "คืนชุดแล้ว" หรือ "ยกเลิก" ก่อน แล้วค่อยกดลบอีกครั้ง: ${state.orderNos.join(', ')}`,
            `Mark it returned or cancelled first, then delete again: ${state.orderNos.join(', ')}`
          )}
        </p>
        <a
          href="/dashboard/orders"
          className="mt-1.5 inline-block text-[12.5px] font-semibold underline underline-offset-2"
          style={{ color: C.accent }}
        >
          {t('ไปหน้าการจอง', 'Go to bookings')}
        </a>
      </div>
    );
  }

  if (state.kind === 'confirm' || state.kind === 'busy') {
    return (
      <div
        className="px-3 py-2.5"
        style={{ background: C.urgentTint, borderRadius: R.chip }}
      >
        <p className="text-[13px] font-semibold" style={{ color: C.urgent }}>
          {t('ลบข้อมูลลูกค้าคนนี้ทั้งหมด?', 'Delete all of this customer’s data?')}
        </p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed" style={{ color: C.ink2 }}>
          {t(
            'ประวัติแชต ชื่อและรูปโปรไฟล์ และประวัติการจองทั้งหมดจะถูกลบถาวร กู้คืนไม่ได้ แชตใน Instagram ไม่ถูกลบ ถ้าลูกค้าทักมาใหม่ ผู้ช่วยจะตอบเหมือนลูกค้าใหม่',
            'Chat history, name and profile picture, and every booking are deleted for good. This cannot be undone. The Instagram thread itself is not touched; if they message again, the assistant treats them as a new customer.'
          )}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            onClick={remove}
            disabled={state.kind === 'busy'}
            className="min-h-[36px] px-3 text-[12.5px] font-bold text-white active:opacity-60 disabled:opacity-50"
            style={{ background: C.urgent, borderRadius: R.chip }}
          >
            {state.kind === 'busy' ? t('กำลังลบ…', 'Deleting…') : t('ลบถาวร', 'Delete for good')}
          </button>
          <button
            onClick={() => setState({ kind: 'idle' })}
            disabled={state.kind === 'busy'}
            className="min-h-[36px] px-3 text-[12.5px] font-semibold active:opacity-60 disabled:opacity-50"
            style={{ color: C.ink2 }}
          >
            {t('ยกเลิก', 'Cancel')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setState({ kind: 'confirm' })}
        className="min-h-[36px] text-[12.5px] font-semibold underline underline-offset-2 active:opacity-60"
        style={{ color: state.kind === 'error' ? C.urgent : C.ink3 }}
      >
        {state.kind === 'error'
          ? t('ลบไม่สำเร็จ ลองอีกครั้ง', 'Deletion failed — try again')
          : t('ลบข้อมูลลูกค้าคนนี้', 'Delete this customer’s data')}
      </button>
      <p className="text-[11.5px] leading-relaxed" style={{ color: C.ink3 }}>
        {t(
          'ใช้เมื่อลูกค้าขอให้ลบข้อมูล ต้องลบภายใน 30 วันหลังได้รับคำขอ แล้วแจ้งลูกค้าทาง DM',
          'For a deletion request. Delete within 30 days of the request, then tell the customer by DM.'
        )}
      </p>
    </div>
  );
}
