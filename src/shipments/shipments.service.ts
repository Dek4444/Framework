import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderStatus, ShipmentStatus } from '../config/enum.js';
import { Order } from '../orders/entities/oders-entity.js';
import { CreateShipmentDto } from './dto/shipment.dto.js';
import { Shipment } from './entities/shipment.entity.js';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    private readonly dataSource: DataSource,
  ) {}

  // menampilkan semua pengiriman beserta order
  async findAll(): Promise<Shipment[]> {
    return await this.shipmentRepository.find({
      relations: { order: true },
    });
  }

  // menampilkan pengiriman berdasarkan id
  async findById(id: string): Promise<Shipment> {
    const shipment = await this.shipmentRepository.findOne({
      where: { id },
      relations: { order: true },
    });

    if (!shipment) {
      throw new NotFoundException(`Shipment ${id} tidak ditemukan`);
    }

    return shipment;
  }

  // menyimpan pengiriman baru dan menyinkronkan status order dalam 1 transaksi
  async create(shipmentData: CreateShipmentDto): Promise<Shipment> {
    return await this.dataSource.transaction(async (manager) => {
      const order = await manager.findOneBy(Order, {
        id: shipmentData.orderId,
      });
      if (!order) {
        throw new NotFoundException(
          `Order ${shipmentData.orderId} tidak ditemukan`,
        );
      }

      const existingShipment = await manager.findOneBy(Shipment, {
        orderId: shipmentData.orderId,
      });
      if (existingShipment) {
        throw new ConflictException(
          `Order ${shipmentData.orderId} sudah memiliki data pengiriman`,
        );
      }

      const status = shipmentData.status ?? ShipmentStatus.PENDING;
      const shippedAt =
        status === ShipmentStatus.SHIPPED ||
        status === ShipmentStatus.DELIVERED
          ? (shipmentData.shippedAt ?? new Date())
          : (shipmentData.shippedAt ?? null);
      const deliveredAt =
        status === ShipmentStatus.DELIVERED
          ? (shipmentData.deliveredAt ?? new Date())
          : (shipmentData.deliveredAt ?? null);

      const newShipment = manager.create(Shipment, {
        orderId: shipmentData.orderId,
        courier: shipmentData.courier,
        trackingNumber: shipmentData.trackingNumber ?? null,
        status,
        shippedAt,
        deliveredAt,
      });

      const savedShipment = await manager.save(Shipment, newShipment);

      // perbarui status order sesuai status pengiriman
      if (status === ShipmentStatus.SHIPPED) {
        order.status = OrderStatus.SHIPPED;
        await manager.save(Order, order);
      } else if (status === ShipmentStatus.DELIVERED) {
        order.status = OrderStatus.COMPLETED;
        await manager.save(Order, order);
      }

      savedShipment.order = order;
      return savedShipment;
    });
  }

  // mengubah pengiriman dan menyinkronkan status order
  async update(
    id: string,
    updateShipment: CreateShipmentDto,
  ): Promise<Shipment> {
    return await this.dataSource.transaction(async (manager) => {
      const shipment = await manager.findOneBy(Shipment, { id });
      if (!shipment) {
        throw new NotFoundException(`Shipment ${id} tidak ditemukan`);
      }

      const order = await manager.findOneBy(Order, {
        id: updateShipment.orderId,
      });
      if (!order) {
        throw new NotFoundException(
          `Order ${updateShipment.orderId} tidak ditemukan`,
        );
      }

      if (updateShipment.orderId !== shipment.orderId) {
        const duplicate = await manager.findOneBy(Shipment, {
          orderId: updateShipment.orderId,
        });
        if (duplicate) {
          throw new ConflictException(
            `Order ${updateShipment.orderId} sudah memiliki data pengiriman`,
          );
        }
      }

      const status = updateShipment.status ?? shipment.status;
      const shippedAt =
        status === ShipmentStatus.SHIPPED ||
        status === ShipmentStatus.DELIVERED
          ? (updateShipment.shippedAt ?? shipment.shippedAt ?? new Date())
          : (updateShipment.shippedAt ?? shipment.shippedAt);
      const deliveredAt =
        status === ShipmentStatus.DELIVERED
          ? (updateShipment.deliveredAt ?? shipment.deliveredAt ?? new Date())
          : (updateShipment.deliveredAt ?? shipment.deliveredAt);

      const updatedShipment = manager.merge(Shipment, shipment, {
        orderId: updateShipment.orderId,
        courier: updateShipment.courier,
        trackingNumber:
          updateShipment.trackingNumber !== undefined
            ? updateShipment.trackingNumber
            : shipment.trackingNumber,
        status,
        shippedAt,
        deliveredAt,
      });

      const savedShipment = await manager.save(Shipment, updatedShipment);

      if (status === ShipmentStatus.SHIPPED) {
        order.status = OrderStatus.SHIPPED;
        await manager.save(Order, order);
      } else if (status === ShipmentStatus.DELIVERED) {
        order.status = OrderStatus.COMPLETED;
        await manager.save(Order, order);
      }

      savedShipment.order = order;
      return savedShipment;
    });
  }

  // menghapus pengiriman
  async remove(id: string): Promise<{ message: string; deletedId: string }> {
    await this.findById(id);

    await this.shipmentRepository.delete(id);

    return {
      message: `Shipment ${id} berhasil dihapus`,
      deletedId: id,
    };
  }
}