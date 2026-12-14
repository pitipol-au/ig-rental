// app/data-deletion/page.tsx
//
// The "Data deletion instructions URL" given to Meta. Deletion is a
// manual request handled by staff: there is no self-service endpoint
// and no Meta data-deletion callback, so this page must not claim one.

import type { Metadata } from 'next';
import LegalPage from '../../components/LegalPage';

export const metadata: Metadata = { title: 'Data Deletion' };

export default function DataDeletion() {
  return (
    <LegalPage
      title="Data Deletion Instructions"
      thaiSummary="ต้องการให้ลบข้อมูล ให้ส่ง DM มาที่ Instagram ของร้าน พิมพ์ว่า &quot;ขอลบข้อมูล&quot; แอดมินจะลบประวัติแชต ข้อมูลโปรไฟล์ และข้อมูลการจองของคุณภายใน 30 วัน แล้วแจ้งกลับทาง DM"
    >
      <h2>What can be deleted</h2>
      <p>
        On request, we delete the information this application holds about
        you:
      </p>
      <ul>
        <li>your conversation messages and any images you sent;</li>
        <li>
          the Instagram profile information we stored (name, username,
          profile picture, and follower count);
        </li>
        <li>your booking records.</li>
      </ul>
      <p>
        Conversation messages are also deleted automatically after 90 days
        even if you do not ask.
      </p>

      <h2>How to request deletion</h2>
      <ol>
        <li>Open Instagram and go to our shop&apos;s account.</li>
        <li>
          Send us a direct message saying{' '}
          <strong>&quot;Please delete my data&quot;</strong> (or{' '}
          <strong>&quot;ขอลบข้อมูล&quot;</strong>).
        </li>
        <li>
          A member of staff will reply to confirm the request. We may ask
          you to confirm it comes from your own account.
        </li>
      </ol>

      <h2>What happens next</h2>
      <ul>
        <li>We delete your information within 30 days of your request.</li>
        <li>We confirm by direct message once it has been deleted.</li>
        <li>
          If you have a booking that is still active (for example, an item
          not yet returned or a deposit not yet refunded), we keep only
          what is needed to complete it and delete it once the booking is
          closed. If the law requires us to keep any record, we tell you
          which one and for how long.
        </li>
      </ul>

      <h2>Removing the app&apos;s access</h2>
      <p>
        This application acts only for our shop&apos;s own Instagram
        account and does not connect to your account. Messages you send
        after a deletion are handled again under our{' '}
        <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalPage>
  );
}
