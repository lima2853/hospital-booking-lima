import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.ts';
import { logger } from '../utils/logger.ts';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailDeliveryResult {
  provider: 'smtp' | 'dev-logger';
  delivered: boolean;
  messageId?: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<EmailDeliveryResult>;
}

const devEmailLog: Array<EmailMessage & { timestamp: string }> = [];

class SmtpEmailProvider implements EmailProvider {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }

  async send(message: EmailMessage): Promise<EmailDeliveryResult> {
    const info = await this.transporter.sendMail({
      from: env.smtp.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return {
      provider: 'smtp',
      delivered: true,
      messageId: info.messageId,
    };
  }
}

class DevelopmentEmailLogger implements EmailProvider {
  async send(message: EmailMessage): Promise<EmailDeliveryResult> {
    devEmailLog.push({
      ...message,
      timestamp: new Date().toISOString(),
    });
    if (devEmailLog.length > 50) {
      devEmailLog.shift();
    }
    logger.info('Development email logger recorded notification', {
      provider: 'dev-logger',
      subject: message.subject,
    });
    return {
      provider: 'dev-logger',
      delivered: false,
    };
  }
}

function createEmailProvider(): EmailProvider {
  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    return new SmtpEmailProvider();
  }
  return new DevelopmentEmailLogger();
}

const emailProvider = createEmailProvider();

export async function dispatchNotificationEmail(
  message: EmailMessage
): Promise<EmailDeliveryResult> {
  try {
    return await emailProvider.send(message);
  } catch (error) {
    logger.error('Email dispatch failed', {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      provider: env.smtp.host ? 'smtp' : 'dev-logger',
      delivered: false,
    };
  }
}

export function getEmailProviderMode(): 'smtp' | 'dev-logger' {
  return env.smtp.host && env.smtp.user && env.smtp.pass ? 'smtp' : 'dev-logger';
}

export function getRecentDevEmails() {
  return [...devEmailLog];
}
