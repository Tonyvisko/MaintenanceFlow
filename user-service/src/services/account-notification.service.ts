import nodemailer from 'nodemailer';
import * as amqplib from 'amqplib';
import { config } from '../config/environment';

interface InvitationEmailPayload {
    email: string;
    fullName: string;
    activationLink: string;
}

interface UserEventPayload {
    eventType: string;
    userId?: string;
    email: string;
    fullName?: string;
    role?: string;
    status?: string;
    activationLink?: string;
    timestamp: string;
}

export class AccountNotificationService {
    private static transporter: nodemailer.Transporter | null = null;
    private static connection: any = null;
    private static channel: any = null;

    static async sendAccountInvitation(payload: InvitationEmailPayload): Promise<boolean> {
        const { email, fullName, activationLink } = payload;

        if (!config.smtpHost || !config.smtpUser || !config.smtpPassword) {
            console.log(`[Mail] SMTP not configured. Invitation link for ${email}: ${activationLink}`);
            return false;
        }

        if (!this.transporter) {
            this.transporter = nodemailer.createTransport({
                host: config.smtpHost,
                port: config.smtpPort,
                secure: config.smtpSecure,
                auth: {
                    user: config.smtpUser,
                    pass: config.smtpPassword,
                },
            });
        }

        try {
            await this.transporter.sendMail({
                from: config.smtpFrom,
                to: email,
                subject: 'Activate your MaintenanceFlow account',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2>Welcome to MaintenanceFlow</h2>
                        <p>Hello ${fullName || email},</p>
                        <p>An administrator created an account for you. Please activate it by clicking the button below.</p>
                        <p><a href="${activationLink}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">Activate account</a></p>
                        <p>If the button does not work, copy and open this link:</p>
                        <p>${activationLink}</p>
                        <p>This link will expire after 24 hours.</p>
                    </div>
                `,
            });

            console.log(`[Mail] Invitation email sent to ${email}`);
            return true;
        } catch (error) {
            console.warn(`[Mail] Failed to send invitation email to ${email}:`, error);
            return false;
        }
    }

    static async publishUserEvent(eventType: string, payload: UserEventPayload): Promise<boolean> {
        if (!config.rabbitmqUrl) {
            console.log(`[RabbitMQ] RabbitMQ URL not configured. Event skipped: ${eventType}`);
            return false;
        }

        try {
            if (!this.connection) {
                this.connection = await amqplib.connect(config.rabbitmqUrl);
            }
            if (!this.channel && this.connection) {
                this.channel = await this.connection.createChannel();
                await this.channel.assertExchange('maintenanceflow.user', 'topic', { durable: true });
            }

            if (!this.channel) {
                throw new Error('RabbitMQ channel is not available');
            }

            this.channel.publish(
                'maintenanceflow.user',
                eventType,
                Buffer.from(JSON.stringify(payload)),
                { persistent: true }
            );

            console.log(`[RabbitMQ] Published event ${eventType} for ${payload.email}`);
            return true;
        } catch (error) {
            console.warn(`[RabbitMQ] Failed to publish event ${eventType}:`, error);
            return false;
        }
    }
}
