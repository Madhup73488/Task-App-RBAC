import { BrevoClient } from '@getbrevo/brevo';
import env from '../config/env';

const brevo = new BrevoClient({ apiKey: env.BREVO_API_KEY });

export async function sendInvitationEmail(
  toEmail: string,
  inviteToken: string,
  projectName: string,
): Promise<void> {
  const inviteUrl = `${env.CLIENT_URL}/invitations/accept?token=${inviteToken}`;

  await brevo.transactionalEmails.sendTransacEmail({
    sender: { name: 'Project Management', email: 'studymaterialfrommp@gmail.com' },
    to: [{ email: toEmail }],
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
