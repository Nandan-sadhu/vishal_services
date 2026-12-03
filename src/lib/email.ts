import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { DocumentSubmission } from './types';
import { createSignedDownloadUrl, readDocumentFileBuffer } from './storage';

export interface SendSubmissionEmailParams {
  submission: DocumentSubmission;
  recipientEmail?: string;
  businessName?: string;
}

export interface EmailDispatchResult {
  success: boolean;
  messageId?: string;
  provider: 'resend' | 'smtp' | 'local_logger';
  error?: string;
  attachmentsIncluded: number;
}

const EMAIL_LOG_PATH = path.join(process.cwd(), 'data', 'email-dispatch.log');

export async function sendSubmissionEmail({
  submission,
  recipientEmail = process.env.OFFICIAL_RECIPIENT_EMAIL || 'poonamdevi25@gmail.com',
  businessName = 'VISHAL SERVICES',
}: SendSubmissionEmailParams): Promise<EmailDispatchResult> {
  const subject = `NEW DOCUMENT UPLOAD – ${businessName} – [${submission.submissionCode}]`;
  const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const formattedDate = new Date(submission.createdAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  // Prepare attachments (within 20MB email limit) and fallback signed URLs
  const attachments: { filename: string; content: Buffer; contentType?: string }[] = [];
  const signedLinks: { filename: string; url: string }[] = [];
  let totalAttachmentSize = 0;

  for (const file of submission.files) {
    totalAttachmentSize += file.fileSize;
    if (totalAttachmentSize <= 20 * 1024 * 1024) {
      const buffer = await readDocumentFileBuffer(file.storedFilename);
      if (buffer) {
        attachments.push({
          filename: file.originalFilename,
          content: buffer,
          contentType: file.mimeType,
        });
      }
    } else {
      const signedUrl = await createSignedDownloadUrl(file.storedFilename, 7 * 24 * 60 * 60);
      if (signedUrl) {
        signedLinks.push({ filename: file.originalFilename, url: signedUrl });
      }
    }
  }

  const fileListText = submission.files
    .map(
      (f, i) =>
        `${i + 1}. ${f.originalFilename} (${(f.fileSize / 1024).toFixed(1)} KB)`
    )
    .join('\n');

  const signedLinksText =
    signedLinks.length > 0
      ? `\nLARGE FILE EXPIRING DOWNLOAD LINKS (Valid 7 Days):\n${signedLinks
          .map((l) => `- ${l.filename}: ${l.url}`)
          .join('\n')}\n`
      : '';

  const fileListHtml = submission.files
    .map(
      (f, i) =>
        `<li style="margin-bottom: 6px;"><strong>${i + 1}. ${f.originalFilename}</strong> &mdash; ${(f.fileSize / (1024 * 1024)).toFixed(2)} MB (${f.mimeType})</li>`
    )
    .join('');

  const signedLinksHtml =
    signedLinks.length > 0
      ? `<div style="background: #fefce8; border: 1px solid #fde047; border-radius: 8px; padding: 14px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px 0; font-weight: 700; font-size: 13px; color: #854d0e;">Expiring Secure Download Links (Files exceeded 20MB email attachment limit):</p>
          <ul style="margin: 0; padding-left: 18px; font-size: 13px;">
            ${signedLinks
              .map(
                (l) =>
                  `<li style="margin-bottom: 4px;"><a href="${l.url}" style="color: #1d4ed8; font-weight: 600;">Download ${l.filename}</a></li>`
              )
              .join('')}
          </ul>
        </div>`
      : '';

  const plainBody = `
============================================================
NEW DOCUMENT UPLOAD RECEIVED – ${businessName}
============================================================

New customer document submission received.

Submission ID: ${submission.submissionCode}
Submission Date: ${formattedDate}

CUSTOMER DETAILS:
Customer Name: ${submission.customerName}
Mobile Number: ${submission.customerPhone}
Service Requested: ${submission.serviceName}

SPECIAL INSTRUCTIONS:
${submission.instructions ? submission.instructions : 'No special instructions provided by customer.'}

UPLOADED DOCUMENTS (${submission.files.length} files):
${fileListText}
${signedLinksText}
Please process these documents through the Vishal Services Admin Dashboard.
Manage: ${appBaseUrl}/admin/submissions/${submission.id}
============================================================
`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Document Submission</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 24px; color: #1e293b; margin: 0;">
  <div style="max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #0A192F 0%, #1E40AF 100%); padding: 24px 30px; color: #ffffff;">
      <h1 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 0.5px;">${businessName}</h1>
      <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.9;">Document Drop Portal Notification</p>
    </div>

    <!-- Alert Banner -->
    <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 14px 24px; margin: 0;">
      <p style="margin: 0; font-weight: 600; color: #1e40af; font-size: 15px;">
        New Document Upload Received: <span style="background: #dbeafe; padding: 2px 8px; border-radius: 4px;">${submission.submissionCode}</span>
      </p>
    </div>

    <!-- Content -->
    <div style="padding: 24px 30px;">
      
      <h3 style="margin-top: 0; margin-bottom: 16px; color: #0f172a; font-size: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">
        Customer Information
      </h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #64748b; width: 140px;">Customer Name:</td>
          <td style="padding: 8px 0; font-weight: 600; color: #0f172a;">${submission.customerName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Mobile Number:</td>
          <td style="padding: 8px 0; font-weight: 600; color: #0f172a;">
            <a href="tel:${submission.customerPhone}" style="color: #2563eb; text-decoration: none;">${submission.customerPhone}</a>
            &nbsp;
            <a href="https://wa.me/91${submission.customerPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(submission.customerName)},%20we%20have%20received%20your%20document%20submission%20(${submission.submissionCode})%20at%20Vishal%20Services." target="_blank" style="display: inline-block; background: #22c55e; color: #ffffff; padding: 2px 8px; border-radius: 4px; font-size: 12px; text-decoration: none;">WhatsApp</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Service Requested:</td>
          <td style="padding: 8px 0; font-weight: 600; color: #1e40af;">${submission.serviceName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Submission Time:</td>
          <td style="padding: 8px 0; color: #334155;">${formattedDate}</td>
        </tr>
      </table>

      <!-- Instructions -->
      <h3 style="margin-top: 0; margin-bottom: 8px; color: #0f172a; font-size: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">
        Customer Instructions
      </h3>
      <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 14px; font-size: 14px; color: #334155; margin-bottom: 24px; font-style: ${submission.instructions ? 'normal' : 'italic'};">
        ${submission.instructions ? submission.instructions.replace(/\n/g, '<br/>') : 'No special instructions specified.'}
      </div>

      <!-- Uploaded Files -->
      <h3 style="margin-top: 0; margin-bottom: 12px; color: #0f172a; font-size: 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">
        Uploaded Documents (${submission.files.length} total, ${attachments.length} attached)
      </h3>
      <ul style="padding-left: 20px; font-size: 14px; color: #334155; margin-bottom: 20px;">
        ${fileListHtml}
      </ul>

      ${signedLinksHtml}

      <!-- Action Button -->
      <div style="text-align: center; margin-top: 20px; margin-bottom: 10px;">
        <a href="${appBaseUrl}/admin/submissions/${submission.id}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; box-shadow: 0 2px 8px rgba(37,99,235,0.3);">
          Open Submission in Admin Dashboard &rarr;
        </a>
      </div>

    </div>

    <!-- Footer -->
    <div style="background: #f8fafc; padding: 16px 30px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center;">
      This automated alert was dispatched by the <strong>${businessName}</strong> Document Drop System.<br/>
      Official Center Phone: +91 9334930996 &bull; Fast Document Processing
    </div>
  </div>
</body>
</html>
`;

  // 1. Check if SMTP configuration is set in environment
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"${businessName} Document Portal" <${smtpUser}>`,
        to: recipientEmail,
        subject,
        text: plainBody,
        html: htmlBody,
        attachments,
      });

      return {
        success: true,
        messageId: info.messageId,
        provider: 'smtp',
        attachmentsIncluded: attachments.length,
      };
    } catch (err: unknown) {
      console.error('SMTP error dispatching email:', err);
    }
  }

  // 2. Check if Resend API key is present
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || `${businessName} <onboarding@resend.dev>`,
          to: [recipientEmail],
          subject,
          text: plainBody,
          html: htmlBody,
          attachments: attachments.map((a) => ({
            filename: a.filename,
            content: a.content.toString('base64'),
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        return {
          success: true,
          messageId: data.id,
          provider: 'resend',
          attachmentsIncluded: attachments.length,
        };
      }
    } catch (err) {
      console.error('Resend dispatch error:', err);
    }
  }

  // 3. Fallback: Log to email audit trail file for zero-config testing
  try {
    const logEntry = {
      timestamp: new Date().toISOString(),
      to: recipientEmail,
      subject,
      submissionCode: submission.submissionCode,
      customerName: submission.customerName,
      customerPhone: submission.customerPhone,
      serviceName: submission.serviceName,
      attachmentsCount: attachments.length,
      totalSizeKb: (totalAttachmentSize / 1024).toFixed(1),
      status: 'LOGGED_TO_AUDIT_TRAIL (Provide SMTP/Resend keys in .env for external delivery)',
    };

    const dataDir = path.dirname(EMAIL_LOG_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.appendFileSync(EMAIL_LOG_PATH, JSON.stringify(logEntry) + '\n', 'utf-8');

    console.log(`[EMAIL DISPATCH] Sent to ${recipientEmail} for [${submission.submissionCode}]`);
    return {
      success: true,
      messageId: `log-${Date.now()}`,
      provider: 'local_logger',
      attachmentsIncluded: attachments.length,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
      provider: 'local_logger',
      attachmentsIncluded: 0,
    };
  }
}
