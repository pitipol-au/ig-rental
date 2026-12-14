// app/privacy/page.tsx
//
// Every statement here must match what the code actually does. If you
// change what is stored, who processes it, or how long it is kept
// (MESSAGE_RETENTION_DAYS in lib/conversations.ts), change this page
// in the same commit.

import type { Metadata } from 'next';
import LegalPage from '../../components/LegalPage';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      thaiSummary="ร้านใช้ระบบตอบข้อความอัตโนมัติกับ DM Instagram ของร้าน เพื่อตอบคำถามสินค้าและรับการจองชุดเช่า ข้อความของคุณจะถูกส่งให้ผู้ให้บริการ AI ประมวลผลเพื่อสร้างคำตอบ ประวัติแชตเก็บไว้ 90 วัน ระบบไม่รับชำระเงินเอง และคุณขอให้ลบข้อมูลได้ทุกเมื่อผ่าน DM ของร้าน"
    >
      <h2>What this application does</h2>
      <p>
        This application answers Instagram direct messages sent to our
        shop&apos;s Instagram business account. It replies to questions
        about items available for rent, collects booking details, and
        checks whether an item is available on the requested dates. A
        member of staff takes over the conversation for payments,
        complaints, or whenever you ask to speak to a person.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Messages you send us</strong>: the text of your messages
          and any images you send, such as product photos or payment slips.
        </li>
        <li>
          <strong>Instagram profile information</strong> that Instagram
          makes available to the business you message: your
          Instagram-scoped user ID, name, username, profile picture, and
          follower count.
        </li>
        <li>
          <strong>Booking details</strong>: the items, colours, sizes,
          pickup and return dates, prices, deposits, booking status, and
          any name, phone number, or address you choose to give us.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To reply to your messages and answer questions about our items.</li>
        <li>To create, confirm, and manage your rental booking.</li>
        <li>
          To let our staff see the conversation and continue it when a
          person needs to reply.
        </li>
        <li>
          To produce internal daily summaries for the shop owner, such as
          the number of enquiries and items customers asked for.
        </li>
      </ul>
      <p>
        We do not use your information for advertising, and we do not sell
        it.
      </p>

      <h2>Automated replies and AI processing</h2>
      <p>
        Replies are generated automatically. To do this, the text of your
        message, recent messages in the same conversation, and images you
        send are processed by an AI language model provided by Typhoon
        (opentyphoon.ai). Prices, deposits, and booking totals in replies
        are calculated by our own system, not by the AI model.
      </p>

      <h2>Payments</h2>
      <p>
        This application never handles payments. It does not send bank
        account details or payment QR codes and does not confirm that a
        payment has been received. A member of staff handles all payment
        matters directly.
      </p>

      <h2>Who processes your information</h2>
      <p>
        We share your information only with service providers that run
        this application on our behalf:
      </p>
      <ul>
        <li>Meta Platforms (Instagram), which delivers the messages;</li>
        <li>Typhoon (opentyphoon.ai), which generates replies;</li>
        <li>Vercel, which hosts the application;</li>
        <li>Neon, which stores conversations and bookings in a database;</li>
        <li>Upstash, which keeps short-lived conversation state.</li>
      </ul>
      <p>
        We do not share your information with anyone else unless the law
        requires us to.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>
          Conversation messages are deleted automatically after 90 days.
        </li>
        <li>
          Short-lived conversation state (recent context, language, and
          whether staff have taken over) expires within 24 hours.
        </li>
        <li>
          Booking records are kept as the shop&apos;s business records
          until you ask us to delete them, unless the law requires us to
          keep them longer.
        </li>
      </ul>

      <h2>Your choices and rights</h2>
      <p>
        You can ask to speak to a person at any time by saying so in the
        chat. You can ask us for a copy of your information, ask us to
        correct it, or ask us to delete it. See our{' '}
        <a href="/data-deletion">Data Deletion</a> page for how to request
        deletion.
      </p>

      <h2>Contact</h2>
      <p>
        For any question about this policy or your information, send a
        direct message to our shop&apos;s Instagram account.
      </p>

      <h2>Changes</h2>
      <p>
        If we change this policy, we will update the effective date at the
        top of this page.
      </p>
    </LegalPage>
  );
}
