import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectQueue('notification_queue') 
    private readonly notificationQueue: Queue,
  ) {}

  async sendEmail(to: string, subject: string, body: string) {
    await this.notificationQueue.add('send_email_job', { to, subject, body }, {
      attempts: 3,
      backoff: 5000,
    });
  }

  async sendSms(phoneNumber: string, text: string) {
    await this.notificationQueue.add('send_sms_job', { phoneNumber, text }, {
      attempts: 3,
      backoff: 5000,
    });
  }
}
