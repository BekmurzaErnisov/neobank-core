import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

@Processor('notification_queue')
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    switch (job.name) {
      case 'send_email_job':
        const { to, subject } = job.data;
        this.logger.log(`📥 [Очередь] Найдена задача Email для: ${to}`);
        await new Promise((res) => setTimeout(res, 2000));
        this.logger.log(`📧 [Успех] Письмо на адрес "${to}" успешно отправлено! Тема: ${subject}`);
        break;

      case 'send_sms_job':
        const { phoneNumber, text } = job.data;
        this.logger.log(`📥 [Очередь] Найдена задача СМС для: ${phoneNumber}`);
        await new Promise((res) => setTimeout(res, 1500));
        this.logger.log(`📱 [Успех] СМС на номер ${phoneNumber} доставлено. Текст: "${text}"`);
        break;

      default:
        this.logger.warn(`⚠️ Неизвестная задача: ${job.name}`);
    }
  }
}
