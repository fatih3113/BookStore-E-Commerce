import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { Order } from './entities/order-entity.js';
import { Book } from '../books/entities/book-entity.js';
import { OrderItem } from '../order_items/entities/order-item-entity.js';
import {
  CreateOrderDto,
  FindOrdersQueryDto,
  UpdateOrderStatusDto,
} from './dto/orders_dto.js';

// alur status pesanan yang diperbolehkan
const ORDER_FLOW: Record<string, string[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  // mencari semua pesanan (filter opsional: customerId, status)
  async findAll(query: FindOrdersQueryDto): Promise<Order[]> {
    const where: FindOptionsWhere<Order> = {};
    if (query.customerId) where.customer = { id: query.customerId };
    if (query.status) where.status = query.status;

    return this.orderRepository.find({
      where,
      relations: { customer: true },
      order: { createdAt: 'DESC' },
    });
  }

  // detail pesanan: pelanggan, item (beserta buku), pembayaran, pengiriman
  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        customer: true,
        items: { book: true },
        payment: true,
        shipment: true,
      },
      withDeleted: true, // pelanggan/buku yang di-soft delete tetap tampil di riwayat
    });

    if (!order) {
      throw new NotFoundException(`Order dengan id ${id} tidak ditemukan`);
    }

    return order;
  }

  // user membeli produk
  async create(orderData: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      // 1. buat order baru
      const order = manager.create(Order, {
        customer: { id: orderData.customerId },
        orderNumber: this.generateOrderNumber(),
        status: 'pending',
        totalAmount: 0,
      });

      // 2. simpan order
      const savedOrder = await manager.save(order);

      // 3. membuat order detail untuk setiap item
      let totalAmount = 0;

      for (const item of orderData.items) {
        const book = await manager.findOne(Book, { where: { id: item.bookId } });
        if (!book) throw new NotFoundException('Buku tidak ditemukan');
        if (book.stock < item.quantity) {
          throw new BadRequestException(`Stok buku "${book.title}" tidak mencukupi`);
        }

        const subtotal = Number(book.price) * item.quantity;
        totalAmount += subtotal;

        const orderItem = manager.create(OrderItem, {
          order: savedOrder,
          book,
          quantity: item.quantity,
          price: Number(book.price),
          subtotal,
        });
        await manager.save(orderItem);

        // 4. kurangi stok produk
        book.stock -= item.quantity;
        if (book.stock === 0) book.isAvailable = false;
        await manager.save(book);
      }

      // 5. transaksi berhasil
      savedOrder.totalAmount = totalAmount;
      return manager.save(savedOrder);
    });
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.findOne(id);

    // cek alur status
    if (!ORDER_FLOW[order.status]?.includes(dto.status)) {
      throw new BadRequestException(
        `Status pesanan tidak dapat diubah dari "${order.status}" ke "${dto.status}"`,
      );
    }

    // status pesanan harus sesuai dengan pembayaran & pengiriman
    if (dto.status === 'paid' && order.payment?.status !== 'paid') {
      throw new BadRequestException(
        'Pesanan belum dapat berstatus paid: pembayaran belum berhasil',
      );
    }
    if (dto.status === 'shipped' && order.shipment?.status !== 'shipped') {
      throw new BadRequestException(
        'Pesanan belum dapat berstatus shipped: pengiriman belum dikirim',
      );
    }
    if (dto.status === 'completed' && order.shipment?.status !== 'delivered') {
      throw new BadRequestException(
        'Pesanan belum dapat berstatus completed: pesanan belum diterima',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      // pesanan dibatalkan -> kembalikan stok setiap buku
      if (dto.status === 'cancelled') {
        for (const item of order.items) {
          const newStock = item.book.stock + item.quantity;
          await manager.update(
            Book,
            { id: item.book.id },
            { stock: newStock, isAvailable: newStock > 0 },
          );
        }
      }

      await manager.update(Order, { id }, { status: dto.status });
    });

    return this.findOne(id);
  }

  // ---------- helper ----------

  private generateOrderNumber(): string {
    const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const random = Math.floor(100000 + Math.random() * 900000);
    return `ORD-${date}-${random}`;
  }
}