import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderStatus, PaymentStatus } from '../config/enum.js';
import { Order } from '../orders/entities/oders-entity.js';
import { CreatePaymentDto } from './dto/payment.dto.js';
import { Payment } from './entities/payment.entity.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly dataSource: DataSource,
  ) {}

  // menampilkan semua pembayaran beserta order
  async findAll(): Promise<Payment[]> {
    return await this.paymentRepository.find({
      relations: { order: true },
      order: { createdAt: 'DESC' },
    });
  }

  // menampilkan pembayaran berdasarkan id
  async findById(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: { order: true },
    });

    if (!payment) {
      throw new NotFoundException(`Payment ${id} tidak ditemukan`);
    }

    return payment;
  }

  // menyimpan pembayaran baru dan menyinkronkan status order dalam 1 transaksi
  async create(paymentData: CreatePaymentDto): Promise<Payment> {
    return await this.dataSource.transaction(async (manager) => {
      const order = await manager.findOneBy(Order, {
        id: paymentData.orderId,
      });
      if (!order) {
        throw new NotFoundException(
          `Order ${paymentData.orderId} tidak ditemukan`,
        );
      }

      const existingPayment = await manager.findOneBy(Payment, {
        orderId: paymentData.orderId,
      });
      if (existingPayment) {
        throw new ConflictException(
          `Order ${paymentData.orderId} sudah memiliki data pembayaran`,
        );
      }

      const status = paymentData.status ?? PaymentStatus.PENDING;
      const paidAt =
        status === PaymentStatus.PAID
          ? (paymentData.paidAt ?? new Date())
          : (paymentData.paidAt ?? null);

      const newPayment = manager.create(Payment, {
        orderId: paymentData.orderId,
        paymentMethod: paymentData.paymentMethod,
        amount: paymentData.amount ?? Number(order.totalAmount),
        status,
        paidAt,
      });

      const savedPayment = await manager.save(Payment, newPayment);

      // perbarui status order jika pembayaran sudah lunas
      if (status === PaymentStatus.PAID) {
        order.status = OrderStatus.PAID;
        await manager.save(Order, order);
      }

      savedPayment.order = order;
      return savedPayment;
    });
  }

  // mengubah pembayaran dan menyinkronkan status order
  async update(id: string, updatePayment: CreatePaymentDto): Promise<Payment> {
    return await this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOneBy(Payment, { id });
      if (!payment) {
        throw new NotFoundException(`Payment ${id} tidak ditemukan`);
      }

      const order = await manager.findOneBy(Order, {
        id: updatePayment.orderId,
      });
      if (!order) {
        throw new NotFoundException(
          `Order ${updatePayment.orderId} tidak ditemukan`,
        );
      }

      if (updatePayment.orderId !== payment.orderId) {
        const duplicate = await manager.findOneBy(Payment, {
          orderId: updatePayment.orderId,
        });
        if (duplicate) {
          throw new ConflictException(
            `Order ${updatePayment.orderId} sudah memiliki data pembayaran`,
          );
        }
      }

      const status = updatePayment.status ?? payment.status;
      const paidAt =
        status === PaymentStatus.PAID
          ? (updatePayment.paidAt ?? payment.paidAt ?? new Date())
          : (updatePayment.paidAt ?? payment.paidAt);

      const updatedPayment = manager.merge(Payment, payment, {
        orderId: updatePayment.orderId,
        paymentMethod: updatePayment.paymentMethod,
        amount: updatePayment.amount ?? payment.amount,
        status,
        paidAt,
      });

      const savedPayment = await manager.save(Payment, updatedPayment);

      if (status === PaymentStatus.PAID) {
        order.status = OrderStatus.PAID;
        await manager.save(Order, order);
      } else if (status === PaymentStatus.REFUNDED) {
        order.status = OrderStatus.CANCELLED;
        await manager.save(Order, order);
      }

      savedPayment.order = order;
      return savedPayment;
    });
  }

  // menghapus pembayaran
  async remove(id: string): Promise<{ message: string; deletedId: string }> {
    await this.findById(id);

    await this.paymentRepository.delete(id);

    return {
      message: `Payment ${id} berhasil dihapus`,
      deletedId: id,
    };
  }
}