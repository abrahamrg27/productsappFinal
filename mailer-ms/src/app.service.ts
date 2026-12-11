import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { envs } from './config/envs.js';

export interface OrderPaidPayload {
  id: string;
  customerEmail?: string | null;
  totalAmount: number;
  totalItem: number;
  tourDate?: string | Date | null;
  notes?: string | null;
  paidAt?: string | Date | null;
}

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private readonly resend = new Resend(envs.RESEND_API_KEY);

  async sendOrderPaidEmail(order: OrderPaidPayload) {
    if (!order.customerEmail) {
      this.logger.warn(
        `La orden ${order.id} no tiene customerEmail; se omite el envío de correo.`,
      );
      return;
    }

    const formattedDate = order.tourDate
      ? new Date(order.tourDate).toLocaleDateString('es-MX', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : 'Por confirmar';

    const { data, error } = await this.resend.emails.send({
      from: envs.MAIL_FROM,
      to: [order.customerEmail],
      subject: `Confirmación de reserva de tour #${order.id.slice(0, 8)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #111827; margin-bottom: 8px;">¡Tu reserva está confirmada!</h2>
          <p style="color: #4b5563;">Hemos recibido tu pago correctamente. Aquí tienes los detalles de tu reservación:</p>
          <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 6px 0;"><strong>ID de Orden:</strong> ${order.id}</p>
            <p style="margin: 6px 0;"><strong>Fecha del Tour:</strong> ${formattedDate}</p>
            <p style="margin: 6px 0;"><strong>Lugares / Tours reservados:</strong> ${order.totalItem}</p>
            <p style="margin: 6px 0;"><strong>Total Pagado:</strong> $${Number(order.totalAmount).toFixed(2)} MXN</p>
            ${order.notes ? `<p style="margin: 6px 0;"><strong>Notas:</strong> ${order.notes}</p>` : ''}
          </div>
          <p style="color: #6b7280; font-size: 13px;">Gracias por reservar con nosotros. Te esperamos en tu próximo recorrido.</p>
        </div>
      `,
    });

    if (error) {
      this.logger.error(
        `Error enviando correo con Resend para orden ${order.id}: ${error.message}`,
      );
      return;
    }

    this.logger.log(
      `Correo de confirmación enviado a ${order.customerEmail} (Resend ID: ${data?.id})`,
    );
  }
}