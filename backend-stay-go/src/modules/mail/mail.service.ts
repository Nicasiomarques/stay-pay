import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface MailConfig {
  host?: string;
  port: number;
  user?: string;
  pass?: string;
  from: string;
  production: boolean;
}

export function readMailConfig(env: NodeJS.ProcessEnv = process.env): MailConfig {
  const config: MailConfig = {
    host: env.SMTP_HOST || undefined,
    port: Number(env.SMTP_PORT || 587),
    user: env.SMTP_USER || undefined,
    pass: env.SMTP_PASS || undefined,
    from: env.MAIL_FROM || 'StayGo <no-reply@staygo.ao>',
    production: env.NODE_ENV === 'production',
  };
  // Fail at startup: in production a reset code must never end up in the logs instead of an inbox.
  if (config.production && (!config.host || !env.MAIL_FROM)) {
    throw new Error('SMTP_HOST and MAIL_FROM are required in production (password reset emails)');
  }
  return config;
}

/**
 * Sends transactional email over SMTP (nodemailer). Without SMTP_HOST (development / test) the
 * message is written to the log instead; that fallback is impossible in production (see readMailConfig).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly config: MailConfig;
  private readonly transporter: Transporter | null;

  constructor() {
    this.config = readMailConfig();
    this.transporter = this.config.host
      ? nodemailer.createTransport({
          host: this.config.host,
          port: this.config.port,
          secure: this.config.port === 465,
          auth: this.config.user ? { user: this.config.user, pass: this.config.pass } : undefined,
        })
      : null;
  }

  async send(message: MailMessage): Promise<void> {
    if (!this.transporter) {
      if (this.config.production) return; // unreachable: readMailConfig throws first
      this.logger.warn(
        `SMTP not configured, email not sent. To: ${message.to} | ${message.subject}\n${message.text}`,
      );
      return;
    }
    await this.transporter.sendMail({ from: this.config.from, ...message });
  }

  async sendPasswordResetCode(to: string, code: string, ttlMinutes: number): Promise<void> {
    await this.send({
      to,
      subject: 'StayGo: código para redefinir a palavra-passe',
      text:
        `O seu código para redefinir a palavra-passe é ${code}.\n` +
        `É válido durante ${ttlMinutes} minutos. Se não pediu esta alteração, ignore este email.`,
    });
  }
}
