import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { isValidEmail } from '@/lib/utils';

export const runtime = 'nodejs';

const ALLOWED_EXTENSIONS = new Set([
  '.stl',
  '.step',
  '.stp',
  '.obj',
  '.3mf',
  '.zip',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // 4MB direct attachment limit for serverless/email safety

function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';

    let payload: Record<string, string> = {};
    let uploadedFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      for (const [key, val] of formData.entries()) {
        if (val instanceof File) {
          if (val.size > 0) {
            uploadedFile = val;
          }
        } else {
          payload[key] = sanitizeText(val);
        }
      }
    } else if (contentType.includes('application/json')) {
      const json = await request.json();
      for (const [key, val] of Object.entries(json || {})) {
        payload[key] = sanitizeText(val);
      }
    } else {
      return NextResponse.json(
        { success: false, message: 'Unsupported request format.' },
        { status: 400 }
      );
    }

    const enquiryCategory = sanitizeText(payload.enquiryType || 'manufacturing', 60);
    const fullName = sanitizeText(payload.fullName || payload.name, 120);
    const companyName = sanitizeText(payload.companyName, 160);
    const email = sanitizeText(payload.email, 160);
    const whatsapp = sanitizeText(payload.whatsapp || payload.phone, 40);
    const serviceRequired = sanitizeText(payload.serviceRequired, 120);
    const materialPreference = sanitizeText(payload.materialPreference || payload.material, 100);
    const estimatedQuantity = sanitizeText(payload.estimatedQuantity || payload.quantity, 80);
    const designAvailability = sanitizeText(payload.designAvailability, 120);
    const projectDescription = sanitizeText(payload.projectDescription || payload.notes, 3000);
    const statueSize = sanitizeText(payload.statueSize || payload.height, 80);
    const finishPreference = sanitizeText(payload.finishPreference || payload.finish, 120);
    const deliveryLocation = sanitizeText(payload.deliveryLocation || payload.location, 160);
    const largeFileNotice = sanitizeText(payload.attachedFileName, 240);

    // Server-side validation
    if (!fullName) {
      return NextResponse.json(
        { success: false, message: 'Full name is required.' },
        { status: 400 }
      );
    }

    if (!whatsapp || whatsapp.replace(/\D/g, '').length < 8) {
      return NextResponse.json(
        { success: false, message: 'A valid WhatsApp number is required.' },
        { status: 400 }
      );
    }

    if (enquiryCategory === 'manufacturing' && !email) {
      return NextResponse.json(
        { success: false, message: 'Business or contact email is required.' },
        { status: 400 }
      );
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // Validate file if uploaded
    let fileSummary = largeFileNotice || 'No file attached';
    let attachmentBase64: string | null = null;
    let safeFileName = '';

    if (uploadedFile) {
      const ext = `.${uploadedFile.name.split('.').pop()?.toLowerCase() || ''}`;
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          {
            success: false,
            message: `File format "${ext}" is not permitted. Supported formats: STL, STEP, STP, OBJ, 3MF, ZIP, PDF, PNG, JPG, WEBP.`,
          },
          { status: 400 }
        );
      }

      if (uploadedFile.size > MAX_ATTACHMENT_BYTES) {
        return NextResponse.json(
          {
            success: false,
            message: 'Uploaded file exceeds the 4MB direct web attachment limit. Please submit the form without attaching the file and share the CAD archive directly via WhatsApp.',
          },
          { status: 400 }
        );
      }

      const arrayBuffer = await uploadedFile.arrayBuffer();
      attachmentBase64 = Buffer.from(arrayBuffer).toString('base64');
      safeFileName = path.basename(uploadedFile.name).replace(/[^\w.-]/g, '_');
      fileSummary = `${safeFileName} (${(uploadedFile.size / 1024).toFixed(1)} KB)`;
    }

    const referenceId = `LXY-${enquiryCategory === 'custom-statue' ? 'ST' : 'MFG'}-${Date.now()
      .toString(36)
      .toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const record = {
      referenceId,
      timestamp,
      enquiryCategory,
      fullName,
      companyName: companyName || undefined,
      email: email || undefined,
      whatsapp,
      serviceRequired: serviceRequired || undefined,
      materialPreference: materialPreference || undefined,
      estimatedQuantity: estimatedQuantity || undefined,
      designAvailability: designAvailability || undefined,
      statueSize: statueSize || undefined,
      finishPreference: finishPreference || undefined,
      deliveryLocation: deliveryLocation || undefined,
      projectDescription,
      fileSummary,
    };

    // Persist sanitized metadata securely in a non-public temporary audit log (never exposed in public/)
    try {
      const privateLogDir = path.join(os.tmpdir(), 'layerxyz-private-enquiries');
      await fs.mkdir(privateLogDir, { recursive: true });
      await fs.writeFile(
        path.join(privateLogDir, `${referenceId}.json`),
        JSON.stringify(record, null, 2),
        'utf8'
      );
    } catch {
      // Non-fatal on read-only environments
    }

    // 1. Optional Webhook delivery (for confidential backend CRM / automation)
    let webhookDelivered = false;
    const webhookUrl = process.env.INQUIRY_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const res = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
        webhookDelivered = res.ok;
      } catch (err) {
        console.warn('Webhook delivery skipped:', err);
      }
    }

    // 2. Email delivery via Resend API when configured
    let emailDelivered = false;
    const resendKey = process.env.RESEND_API_KEY;
    const targetEmail =
      process.env.ENQUIRY_NOTIFICATION_EMAIL ||
      process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
      'studio@layerxyz.com';
    const fromEmail =
      process.env.ENQUIRY_FROM_EMAIL || 'Layer XYZ Enquiries <onboarding@resend.dev>';

    if (resendKey) {
      try {
        const rows = Object.entries(record)
          .filter(([, v]) => Boolean(v))
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 12px;border:1px solid #e8dccb;font-weight:600;">${escapeHtml(
                k
              )}</td><td style="padding:6px 12px;border:1px solid #e8dccb;">${escapeHtml(
                String(v)
              )}</td></tr>`
          )
          .join('');

        const emailBody: Record<string, unknown> = {
          from: fromEmail,
          to: [targetEmail],
          reply_to: email || undefined,
          subject: `[Layer XYZ] ${
            enquiryCategory === 'custom-statue' ? 'Custom Statue Enquiry' : 'Manufacturing Quote Request'
          } (${referenceId}) — ${fullName}`,
          html: `
            <div style="font-family:sans-serif;color:#242321;max-width:640px;">
              <h2 style="margin-bottom:8px;">New Layer XYZ Enquiry (${escapeHtml(referenceId)})</h2>
              <p style="color:#6F6B63;font-size:13px;">Confidential customer submission logged at ${escapeHtml(timestamp)}.</p>
              <table style="border-collapse:collapse;width:100%;font-size:13px;">${rows}</table>
            </div>
          `,
        };

        if (attachmentBase64 && safeFileName) {
          emailBody.attachments = [
            {
              filename: safeFileName,
              content: attachmentBase64,
            },
          ];
        }

        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailBody),
        });

        emailDelivered = emailRes.ok;
      } catch (err) {
        console.warn('Email notification failed:', err);
      }
    }

    return NextResponse.json({
      success: true,
      referenceId,
      emailDelivered,
      webhookDelivered,
      message:
        'Your confidential enquiry has been logged cleanly. Please use the WhatsApp link below if you wish to share large CAD assemblies or discuss timeline directly.',
    });
  } catch (error) {
    console.error('Enquiry API error:', error);
    return NextResponse.json(
      { success: false, message: 'Unable to process request right now. Please reach us directly on WhatsApp.' },
      { status: 500 }
    );
  }
}
