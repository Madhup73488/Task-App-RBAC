import { BrevoClient } from '@getbrevo/brevo';
import { Resend } from 'resend';
import env from '../config/env';

const brevo = new BrevoClient({ apiKey: env.BREVO_API_KEY });
const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
const sender = { name: env.EMAIL_SENDER_NAME, email: env.EMAIL_FROM };

async function sendTransactionalEmail(options: {
  toEmail: string;
  subject: string;
  htmlContent: string;
}): Promise<void> {
  const provider = resend ? 'Resend' : env.BREVO_API_KEY ? 'Brevo' : 'None';
  console.info(`[EMAIL] Sending transactional email via ${provider} to ${options.toEmail}`);

  try {
    if (resend) {
      await resend.emails.send({
        from: `${sender.name} <${sender.email}>`,
        to: [options.toEmail],
        subject: options.subject,
        html: options.htmlContent,
      });
      return;
    }

    if (env.BREVO_API_KEY) {
      await brevo.transactionalEmails.sendTransacEmail({
        sender,
        to: [{ email: options.toEmail }],
        subject: options.subject,
        htmlContent: options.htmlContent,
      });
      return;
    }

    throw new Error('No email provider configured. Set RESEND_API_KEY or BREVO_API_KEY.');
  } catch (err) {
    console.error('[EMAIL ERROR]', provider, err instanceof Error ? err.message : err);
    console.error(err);
    throw err;
  }
}

export async function sendInvitationEmail(
  toEmail: string,
  inviteToken: string,
  projectName: string,
): Promise<void> {
  const inviteUrl = `${env.CLIENT_URL}/invitations/accept?token=${inviteToken}`;

  await sendTransactionalEmail({
    toEmail,
    subject: `You've been invited to join ${projectName}`,
    htmlContent: `
      <h2>You've been invited!</h2>
      <p>You have been invited to join the project <strong>${projectName}</strong>.</p>
      <p>Click the link below to accept your invitation:</p>
      <a href="${inviteUrl}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;border-radius:6px;text-decoration:none;">
        Accept Invitation
      </a>
      <p>This link will expire in 48 hours.</p>
      <p>If you did not expect this invitation, you can ignore this email.</p>
    `,
  });
}

export async function sendTicketAssignmentEmail(
  toEmail: string,
  ticketTitle: string,
  projectName: string,
  ticketUrl: string,
): Promise<void> {
  await sendTransactionalEmail({
    toEmail,
    subject: `You've been assigned to ${ticketTitle}`,
    htmlContent: `
      <h2>New ticket assignment</h2>
      <p>You have been assigned to <strong>${ticketTitle}</strong> in the <strong>${projectName}</strong> project.</p>
      <p>Open the ticket here:</p>
      <a href="${ticketUrl}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;border-radius:6px;text-decoration:none;">
        View Ticket
      </a>
      <p>If you do not want these assignment emails, update your notification preference in the app.</p>
    `,
  });
}
