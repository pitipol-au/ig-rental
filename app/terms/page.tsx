// app/terms/page.tsx
//
// Terms for using the automated DM assistant. Deliberately says
// nothing about late fees, damage charges, or refund amounts: those
// are the shop's decisions, made and stated by staff, and inventing
// them here would put numbers in writing that no code enforces.

import type { Metadata } from 'next';
import LegalPage from '../../components/LegalPage';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      thaiSummary="ข้อความตอบกลับใน DM ส่วนใหญ่มาจากระบบอัตโนมัติ การจองจะสมบูรณ์เมื่อแอดมินยืนยันและได้รับมัดจำแล้วเท่านั้น เรื่องการชำระเงินแอดมินจะเป็นผู้แจ้งเองเสมอ หากข้อมูลจากระบบอัตโนมัติไม่ตรงกับที่แอดมินแจ้ง ให้ยึดตามแอดมิน"
    >
      <h2>About this service</h2>
      <p>
        Our shop rents out items through Instagram. Messages sent to our
        Instagram business account may be answered by an automated
        assistant. By messaging us, you agree to these terms and to our{' '}
        <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>Automated replies</h2>
      <ul>
        <li>
          Replies about items, availability, and prices are generated
          automatically from our catalog and booking calendar.
        </li>
        <li>
          Automated replies are for information only. If anything an
          automated reply says differs from what a member of staff tells
          you, what the staff member says applies.
        </li>
        <li>
          You can ask to speak to a person at any time by saying so in the
          chat.
        </li>
      </ul>

      <h2>Bookings</h2>
      <ul>
        <li>
          When you confirm the items and dates, you receive a booking
          number and the total amount of rental fee plus deposit.
        </li>
        <li>
          A booking is confirmed only after a member of staff has confirmed
          it and the deposit has been received. Until then, the dates are
          not guaranteed.
        </li>
        <li>
          Pickup, return, deposit refund, and any charges for late return
          or damage follow the shop&apos;s rental conditions, which staff
          will tell you before you pay.
        </li>
      </ul>

      <h2>Payments</h2>
      <p>
        The automated assistant never asks for payment, sends bank details
        or QR codes, or confirms that a payment was received. Payment
        details are only ever sent by a member of staff. If you receive
        payment instructions that look automated, please ask staff to
        confirm them before paying.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Please do not send unlawful, abusive, or misleading content, or
        attempt to interfere with the service.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will change the effective date at
        the top of this page when we do. For questions, send a direct
        message to our shop&apos;s Instagram account.
      </p>
    </LegalPage>
  );
}
