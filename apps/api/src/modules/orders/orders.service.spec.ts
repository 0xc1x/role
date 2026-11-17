import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { OffersRepository } from '../offers/offers.repository';
import { BusinessesRepository } from '../businesses/businesses.repository';
import { NotificationHandlers } from '../notifications/notification.handlers';
import type { OrderStatus } from '@0xc1x/role-commons';

const mockAuthUser = {
  id: 'user-1',
  email: 'test@test.com',
  role: 'user' as const,
};

const mockBusinessUser = {
  id: 'business-1',
  email: 'biz@test.com',
  role: 'business' as const,
};

const mockAdminUser = {
  id: 'admin-1',
  email: 'admin@test.com',
  role: 'admin' as const,
};

const mockStrangerUser = {
  id: 'user-2',
  email: 'stranger@test.com',
  role: 'user' as const,
};

const makeOrderRow = (overrides: Record<string, any> = {}) => ({
  id: 'order-1',
  user_id: 'user-1',
  offer_id: 'offer-1',
  business_id: 'business-1',
  order_number: 'RLE-240101-ABC123',
  status: 'pending' as OrderStatus,
  price: '9.99',
  original_price: '19.99',
  pickup_code: 'ABC123',
  pickup_time: new Date('2025-01-01T10:00:00Z'),
  coupon_id: null,
  commission_rate: '0.1000',
  platform_fee: '1.00',
  net_amount: '8.99',
  payout_id: null,
  created_at: new Date('2025-01-01T00:00:00Z'),
  updated_at: new Date('2025-01-01T00:00:00Z'),
  ...overrides,
});

const makeOfferRow = (overrides: Record<string, any> = {}) => ({
  id: 'offer-1',
  business_id: 'business-1',
  business_location_id: 'location-1',
  title: 'Test Offer',
  description: null,
  image: null,
  original_price: '19.99',
  discounted_price: '9.99',
  discount_percentage: '50.00',
  stock: 10,
  initial_stock: 10,
  pickup_start: new Date('2025-01-01T10:00:00Z'),
  pickup_end: new Date(Date.now() + 86400000), // tomorrow
  is_active: true,
  includes: null,
  allergens: null,
  rating: '4.5',
  review_count: 10,
  created_at: new Date('2025-01-01T00:00:00Z'),
  updated_at: new Date('2025-01-01T00:00:00Z'),
  ...overrides,
});

const makeOrderWithBusiness = (overrides: Record<string, any> = {}) => ({
  order: makeOrderRow(),
  ...overrides,
});

const makeCouponRow = (overrides: Record<string, any> = {}) => ({
  id: 'coupon-1',
  business_id: 'business-1',
  code: 'PROMO10',
  name: 'Promo',
  type: 'percentage' as const,
  value: '10',
  min_order_amount: '0',
  max_uses: null,
  used_count: 0,
  is_active: true,
  expires_at: null,
  created_at: new Date('2025-01-01T00:00:00Z'),
  updated_at: new Date('2025-01-01T00:00:00Z'),
  ...overrides,
});

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepository: jest.Mocked<OrdersRepository>;
  let offersRepository: jest.Mocked<OffersRepository>;
  let businessesRepository: jest.Mocked<BusinessesRepository>;
  const getFlag = jest.fn().mockReturnValue(false);

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: {
            transaction: jest.fn(),
            setEventActor: jest.fn(),
            lockIdempotencyKey: jest.fn(),
            findByUserAndIdempotencyKey: jest.fn(),
            findActiveByUserAndOffer: jest.fn(),
            findByIdWithBusiness: jest.fn(),
            findByIdForUpdate: jest.fn(),
            listForUser: jest.fn(),
            listForBusiness: jest.fn(),
            listForAdmin: jest.fn(),
            listEvents: jest.fn(),
            updateStatus: jest.fn(),
            insertOrder: jest.fn(),
            nextOrderNumber: jest.fn(),
            findCommissionRate: jest.fn(),
            findCouponByCodeForUpdate: jest.fn(),
            incrementCouponUsedCount: jest.fn(),
            accrueBusinessBalance: jest.fn(),
          },
        },
        {
          provide: OffersRepository,
          useValue: {
            findByIdForUpdate: jest.fn(),
            isBusinessAvailableForOffers: jest.fn(),
            decrementStock: jest.fn(),
            incrementStock: jest.fn(),
            findOrderCandidatesToExpire: jest.fn(),
          },
        },
        {
          // The ONE answer to «is this my business?». The service asks it and
          // states what it demands of the answer; it never asks the old
          // `business_ownership` table.
          provide: BusinessesRepository,
          useValue: {
            roleOf: jest.fn(),
            canManageLocation: jest.fn(),
            ownedBusinessIds: jest.fn(),
          },
        },
        { provide: ConfigService, useValue: { get: getFlag } },
      ],
    }).compile();

    service = module.get(OrdersService);
    ordersRepository = module.get(OrdersRepository);
    offersRepository = module.get(OffersRepository);
    businessesRepository = module.get(BusinessesRepository);

    jest.resetAllMocks();

    (ordersRepository.transaction as jest.Mock).mockImplementation(
      async (fn: (tx: any) => Promise<any>) => fn({}),
    );

    // The membership model answers for `mockBusinessUser` and for nobody else.
    // Before the consolidation the fixture carried `business_owner_id` and the
    // service compared it by id; now the answer is a ROLE, and the role is what
    // the caller requires.
    businessesRepository.roleOf.mockImplementation(
      async (_businessId: string, userId: string) =>
        userId === mockBusinessUser.id ? 'owner' : null,
    );
    // `can_manage_location` en SQL: el dueño alcanza todas las sucursales del
    // negocio; un miembro sólo las de su alcance. Este default replica el caso
    // del fixture y los tests de alcance lo sobrescriben.
    businessesRepository.canManageLocation.mockImplementation(
      async (_tx: unknown, _businessId: string, _locationId: string, userId: string) =>
        userId === mockBusinessUser.id,
    );
  });

  describe('create (espejo de reserve_offer)', () => {
    const body = { offer_id: 'offer-1' };
    const createdOrder = makeOrderRow({
      id: 'order-1',
      user_id: 'user-1',
      pickup_code: 'ABCDEF',
    });

    const mockHappyPath = (offer = makeOfferRow()) => {
      offersRepository.findByIdForUpdate.mockResolvedValue(offer);
      offersRepository.isBusinessAvailableForOffers.mockResolvedValue(true);
      ordersRepository.findActiveByUserAndOffer.mockResolvedValue(null);
      ordersRepository.findCommissionRate.mockResolvedValue('0.1000');
      offersRepository.decrementStock.mockResolvedValue(true);
      ordersRepository.nextOrderNumber.mockResolvedValue('FD-2026-0825-001');
      ordersRepository.insertOrder.mockResolvedValue(createdOrder);
    };

    it('feliz: crea orden con snapshot de comisión y contrato del RPC', async () => {
      mockHappyPath();

      const result = await service.create(mockAuthUser, body);

      expect(result).toMatchObject({
        replayed: false,
        order: {
          id: 'order-1',
          status: 'pending',
          pickup_code: 'ABCDEF',
        },
      });
      // Snapshot de comisión sobre el precio final tras cupón (sin cupón aquí)
      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          commission_rate: '0.1',
          platform_fee: '1', // round(9.99 * 0.10, 2) = 1.00
          net_amount: '8.99', // 9.99 - 1.00
          coupon_id: null,
        }),
      );
    });

    it.each([
      [
        'oferta inexistente/inactiva',
        makeOfferRow({ is_active: false }),
        'OFFER_NOT_FOUND',
      ],
      ['stock insuficiente', makeOfferRow({ stock: 0 }), 'OFFER_OUT_OF_STOCK'],
      [
        'ventana vencida',
        makeOfferRow({ pickup_end: new Date('2020-01-01T00:00:00Z') }),
        'OFFER_EXPIRED',
      ],
    ])('%s → mismo código de error que el RPC', async (_name, offer, code) => {
      mockHappyPath(offer);

      await expect(service.create(mockAuthUser, body)).rejects.toThrow(code);
    });

    it('negocio no aprobado o inactivo no puede reservarse', async () => {
      mockHappyPath();
      offersRepository.isBusinessAvailableForOffers.mockResolvedValue(false);

      await expect(service.create(mockAuthUser, body)).rejects.toThrow(
        'OFFER_NOT_FOUND',
      );
      expect(offersRepository.decrementStock).not.toHaveBeenCalled();
    });

    it('duplicado activo → DUPLICATE_RESERVATION', async () => {
      offersRepository.findByIdForUpdate.mockResolvedValue(makeOfferRow());
      offersRepository.isBusinessAvailableForOffers.mockResolvedValue(true);
      ordersRepository.findActiveByUserAndOffer.mockResolvedValue(
        makeOrderRow({ id: 'existing' }),
      );

      await expect(service.create(mockAuthUser, body)).rejects.toThrow(
        'DUPLICATE_RESERVATION',
      );
    });

    it('condición de carrera en stock → OFFER_OUT_OF_STOCK', async () => {
      mockHappyPath();
      offersRepository.decrementStock.mockResolvedValue(false);

      await expect(service.create(mockAuthUser, body)).rejects.toThrow(
        'OFFER_OUT_OF_STOCK',
      );
    });

    it('cupón porcentual: descuento acotado al precio y comisión sobre el final', async () => {
      mockHappyPath();
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ type: 'percentage', value: '50' }), // 9.99 → 5.00
      );

      await service.create(mockAuthUser, { ...body, coupon_code: 'PROMO10' });

      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          price: '4.995', // 9.99 - 4.995
          coupon_id: 'coupon-1',
          platform_fee: '0.5', // round(4.995 * 0.1, 2)
          net_amount: '4.5',
        }),
      );
      expect(ordersRepository.incrementCouponUsedCount).toHaveBeenCalledWith(
        expect.anything(),
        'coupon-1',
      );
    });

    it('cupón fijo mayor al precio: descuento acotado (precio final 0)', async () => {
      mockHappyPath();
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ type: 'fixed', value: '50' }),
      );

      await service.create(mockAuthUser, { ...body, coupon_code: 'X' });

      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ price: '0', net_amount: '0' }),
      );
    });

    it('cupón agotado → COUPON_EXHAUSTED sin decrementar stock', async () => {
      mockHappyPath();
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ max_uses: 5, used_count: 5 }),
      );

      await expect(
        service.create(mockAuthUser, { ...body, coupon_code: 'X' }),
      ).rejects.toThrow('COUPON_EXHAUSTED');
      // The exhaustion code keeps its own identity: the new code must not
      // shadow it, or clients that already handle COUPON_EXHAUSTED break.
      await expect(
        service.create(mockAuthUser, { ...body, coupon_code: 'X' }),
      ).rejects.not.toThrow('COUPON_NOT_APPLICABLE');
      expect(offersRepository.decrementStock).not.toHaveBeenCalled();
    });

    it('mínimo no alcanzado → COUPON_MIN_NOT_MET', async () => {
      mockHappyPath();
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ min_order_amount: '20' }),
      );

      await expect(
        service.create(mockAuthUser, { ...body, coupon_code: 'X' }),
      ).rejects.toThrow('COUPON_MIN_NOT_MET');
      await expect(
        service.create(mockAuthUser, { ...body, coupon_code: 'X' }),
      ).rejects.not.toThrow('COUPON_NOT_APPLICABLE');
    });

    it('cupón global (business_id null): aplica igual que el del negocio', async () => {
      mockHappyPath();
      // business_id null = cupón global de plataforma: no es `wrong_business`,
      // aplica en ofertas de cualquier negocio.
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ business_id: null, value: '20' }), // 9.99 → 7.99
      );

      await service.create(mockAuthUser, { ...body, coupon_code: 'GLOBAL10' });

      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          price: '7.992', // 9.99 * 0.8 (el espejo no redondea el precio)
          coupon_id: 'coupon-1',
        }),
      );
      expect(ordersRepository.incrementCouponUsedCount).toHaveBeenCalledWith(
        expect.anything(),
        'coupon-1',
      );
    });

    it('sin cupón: la ruta feliz no consulta cupones (comportamiento intacto)', async () => {
      mockHappyPath();

      await service.create(mockAuthUser, body);

      expect(ordersRepository.findCouponByCodeForUpdate).not.toHaveBeenCalled();
      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ price: '9.99', coupon_id: null }),
      );
    });

    it('sin idempotency_key no se lockea ni se busca (el camino viejo, intacto)', async () => {
      // A reservation without a key must cost exactly what it cost before the
      // key existed: no advisory lock, no extra lookup, null persisted.
      mockHappyPath();

      await service.create(mockAuthUser, body);

      expect(ordersRepository.lockIdempotencyKey).not.toHaveBeenCalled();
      expect(
        ordersRepository.findByUserAndIdempotencyKey,
      ).not.toHaveBeenCalled();
      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ idempotency_key: null }),
      );
    });

    it('con idempotency_key: lockea y persiste la clave normalizada', async () => {
      mockHappyPath();
      ordersRepository.findByUserAndIdempotencyKey.mockResolvedValue(null);

      await service.create(mockAuthUser, {
        ...body,
        idempotency_key: '  retry-1  ',
      });

      // The RPC hashes the trimmed key, so the trimmed key is also what gets
      // stored; anything else would split one logical key into two rows.
      expect(ordersRepository.lockIdempotencyKey).toHaveBeenCalledWith(
        expect.anything(),
        'user-1',
        'retry-1',
      );
      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ idempotency_key: 'retry-1' }),
      );
    });

    it('clave ya usada: devuelve la orden original sin decrementar stock', async () => {
      mockHappyPath();
      const existing = makeOrderRow({ id: 'order-original', coupon_id: null });
      ordersRepository.findByUserAndIdempotencyKey.mockResolvedValue(existing);

      const result = await service.create(mockAuthUser, {
        ...body,
        idempotency_key: 'retry-1',
      });

      expect(result.replayed).toBe(true);
      expect(result.order.id).toBe('order-original');
      // No second reservation: no stock, no insert, no folio, no coupon.
      expect(offersRepository.decrementStock).not.toHaveBeenCalled();
      expect(ordersRepository.insertOrder).not.toHaveBeenCalled();
      expect(ordersRepository.nextOrderNumber).not.toHaveBeenCalled();
      // And the offer is never even read: the RPC resolves the key first.
      expect(offersRepository.findByIdForUpdate).not.toHaveBeenCalled();
    });

    it('clave usada con otra oferta → IDEMPOTENCY_KEY_REUSED', async () => {
      mockHappyPath();
      ordersRepository.findByUserAndIdempotencyKey.mockResolvedValue(
        makeOrderRow({ offer_id: 'offer-2' }),
      );

      await expect(
        service.create(mockAuthUser, {
          ...body,
          idempotency_key: 'retry-1',
        }),
      ).rejects.toThrow('IDEMPOTENCY_KEY_REUSED');
      expect(offersRepository.decrementStock).not.toHaveBeenCalled();
    });

    it('clave usada con otro cupón → IDEMPOTENCY_KEY_REUSED', async () => {
      mockHappyPath();
      ordersRepository.findByUserAndIdempotencyKey.mockResolvedValue(
        makeOrderRow({ coupon_id: 'coupon-1' }),
      );
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ id: 'coupon-otro' }),
      );

      await expect(
        service.create(mockAuthUser, {
          ...body,
          coupon_code: 'PROMO10',
          idempotency_key: 'retry-1',
        }),
      ).rejects.toThrow('IDEMPOTENCY_KEY_REUSED');
      expect(ordersRepository.insertOrder).not.toHaveBeenCalled();
    });

    it('clave usada con el mismo cupón → replay de la orden original', async () => {
      mockHappyPath();
      ordersRepository.findByUserAndIdempotencyKey.mockResolvedValue(
        makeOrderRow({ id: 'order-original', coupon_id: 'coupon-1' }),
      );
      ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(
        makeCouponRow({ id: 'coupon-1' }),
      );

      const result = await service.create(mockAuthUser, {
        ...body,
        coupon_code: 'PROMO10',
        idempotency_key: 'retry-1',
      });

      expect(result.replayed).toBe(true);
      expect(result.order.id).toBe('order-original');
      expect(ordersRepository.incrementCouponUsedCount).not.toHaveBeenCalled();
    });

    describe('cupón rejection: COUPON_NOT_APPLICABLE con reason', () => {
      /**
       * Every rejection path must be observable by the client. The old code
       * skipped the whole block on a miss and produced a full-price order.
       */
      it.each([
        [
          'inexistente',
          null,
          'COUPON_NOT_APPLICABLE: not_found - El cupon no existe',
        ],
        [
          'de otro negocio',
          makeCouponRow({ business_id: 'business-otro' }),
          'COUPON_NOT_APPLICABLE: wrong_business - El cupon pertenece a otro negocio',
        ],
        [
          'inactivo',
          makeCouponRow({ is_active: false }),
          'COUPON_NOT_APPLICABLE: inactive - El cupon esta inactivo',
        ],
        [
          'vencido',
          makeCouponRow({ expires_at: new Date('2000-01-01T00:00:00Z') }),
          'COUPON_NOT_APPLICABLE: expired - El cupon ya vencio',
        ],
      ])(
        'cupón %s → COUPON_NOT_APPLICABLE con la razón en el mensaje',
        async (_name, coupon, message) => {
          mockHappyPath();
          ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(coupon);

          await expect(
            service.create(mockAuthUser, { ...body, coupon_code: 'NOPE' }),
          ).rejects.toThrow(message);
        },
      );

      it('el rechazo ocurre antes de consumir stock, escribir orden o mutar el cupón', async () => {
        mockHappyPath();
        ordersRepository.findCouponByCodeForUpdate.mockResolvedValue(null);

        await expect(
          service.create(mockAuthUser, { ...body, coupon_code: 'NOPE' }),
        ).rejects.toThrow('COUPON_NOT_APPLICABLE');

        expect(offersRepository.decrementStock).not.toHaveBeenCalled();
        expect(ordersRepository.insertOrder).not.toHaveBeenCalled();
        expect(
          ordersRepository.incrementCouponUsedCount,
        ).not.toHaveBeenCalled();
      });
    });

    it('folio FD-YYYY-MMDD-NNN generado por la secuencia SQL compartida', async () => {
      mockHappyPath();

      await service.create(mockAuthUser, body);

      expect(ordersRepository.nextOrderNumber).toHaveBeenCalledTimes(1);
      expect(ordersRepository.insertOrder).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ order_number: 'FD-2026-0825-001' }),
      );
    });

    it('pickup code: 6 chars del charset sin ambiguos', async () => {
      mockHappyPath();

      const result = await service.create(mockAuthUser, body);

      expect(result.order.pickup_code).toMatch(
        /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/,
      );
    });
  });

  describe('cancelOrder (espejo de cancel_order)', () => {
    it('feliz: cancela y restaura stock; el trigger registra el evento', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ user_id: 'user-1', status: 'pending' }),
        }),
      );
      ordersRepository.updateStatus.mockResolvedValue(
        makeOrderRow({ status: 'cancelled' }),
      );

      const result = await service.cancelOrder(mockAuthUser, 'order-1');

      expect(result.status).toBe('cancelled');
      expect(offersRepository.incrementStock).toHaveBeenCalledWith(
        expect.anything(),
        'offer-1',
        1,
      );
    });

    it('ORDER_NOT_FOUND cuando la orden no existe', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(null);

      await expect(service.cancelOrder(mockAuthUser, 'x')).rejects.toThrow(
        'ORDER_NOT_FOUND',
      );
    });

    it('NOT_ORDER_OWNER cuando no es dueño', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ user_id: 'someone-else' }),
        }),
      );

      await expect(
        service.cancelOrder(mockAuthUser, 'order-1'),
      ).rejects.toThrow('NOT_ORDER_OWNER');
    });

    it.each(['completed', 'cancelled', 'expired', 'picked_up'] as const)(
      '%s → CANNOT_CANCEL',
      async (status) => {
        ordersRepository.findByIdForUpdate.mockResolvedValue(
          makeOrderWithBusiness({
            order: makeOrderRow({ user_id: 'user-1', status }),
          }),
        );

        await expect(
          service.cancelOrder(mockAuthUser, 'order-1'),
        ).rejects.toThrow('CANNOT_CANCEL');
      },
    );
  });

  describe('validatePickupCode (espejo de validate_pickup_code)', () => {
    const businessLocked = (overrides: Record<string, any> = {}) =>
      makeOrderWithBusiness({
        order: makeOrderRow({
          user_id: 'consumer-1',
          status: 'ready_for_pickup',
          ...overrides,
        }),
      });

    const happyMocks = (locked = businessLocked()) => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue({
        ...locked.order,
        status: 'completed',
      });
    };

    it('feliz: completa la orden; el trigger registra el evento', async () => {
      happyMocks();

      const result = await service.validatePickupCode(
        mockBusinessUser,
        'order-1',
        'ABC123',
      );

      expect(result.status).toBe('completed');
    });

    // SQL autoriza validate_pickup_code por can_manage_location, no por rol.
    // Un miembro con alcance de la sucursal puede entregar; uno sin alcance no.
    it('permite validar la recogida a un miembro con alcance de sucursal', async () => {
      happyMocks();
      businessesRepository.roleOf.mockResolvedValue('manager');
      businessesRepository.canManageLocation.mockResolvedValue(true);

      const result = await service.validatePickupCode(
        mockBusinessUser,
        'order-1',
        'ABC123',
      );

      expect(result.status).toBe('completed');
    });

    it('rechaza validar la recogida sin alcance sobre la sucursal del pedido', async () => {
      happyMocks();
      businessesRepository.canManageLocation.mockResolvedValue(false);

      await expect(
        service.validatePickupCode(mockBusinessUser, 'order-1', 'ABC123'),
      ).rejects.toThrow('UNAUTHORIZED');
      expect(ordersRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('UNAUTHORIZED si el caller no es el dueño del negocio (o no existe)', async () => {
      happyMocks(businessLocked());

      await expect(
        service.validatePickupCode(mockAdminUser, 'order-1', 'ABC123'),
      ).rejects.toThrow('UNAUTHORIZED');

      ordersRepository.findByIdForUpdate.mockResolvedValue(null);
      await expect(
        service.validatePickupCode(mockBusinessUser, 'nope', 'ABC123'),
      ).rejects.toThrow('UNAUTHORIZED');
    });

    it('INVALID_CODE con código incorrecto', async () => {
      happyMocks();

      await expect(
        service.validatePickupCode(mockBusinessUser, 'order-1', 'WRONG1'),
      ).rejects.toThrow('INVALID_CODE');
    });

    it.each(['pending', 'confirmed', 'completed', 'cancelled'] as const)(
      '%s → INVALID_STATUS',
      async (status) => {
        happyMocks(businessLocked({ status }));

        await expect(
          service.validatePickupCode(mockBusinessUser, 'order-1', 'ABC123'),
        ).rejects.toThrow('INVALID_STATUS');
      },
    );
  });

  describe('listMine', () => {
    it('should return paginated orders for user', async () => {
      const items = [
        makeOrderRow({ id: 'order-1' }),
        makeOrderRow({ id: 'order-2' }),
      ];
      ordersRepository.listForUser.mockResolvedValue({ items, total: 2 });

      const result = await service.listMine(mockAuthUser, {
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
      expect(result.meta.total_pages).toBe(1);
    });
  });

  describe('listForBusiness', () => {
    it('should return orders for business owner', async () => {
      const items = [
        makeOrderRow({ id: 'order-1', user_id: 'user-1' }),
        makeOrderRow({ id: 'order-2', user_id: 'user-2' }),
      ];
      ordersRepository.listForBusiness.mockResolvedValue({ items, total: 2 });
      businessesRepository.ownedBusinessIds.mockResolvedValue(['business-1']);

      const result = await service.listForBusiness(mockBusinessUser, {
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
    });

    it('should throw ForbiddenException when user owns no business', async () => {
      businessesRepository.ownedBusinessIds.mockResolvedValue([]);

      await expect(
        service.listForBusiness(mockBusinessUser, { page: 1, limit: 10 }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw UnprocessableEntityException when user owns multiple businesses without business_id', async () => {
      businessesRepository.ownedBusinessIds.mockResolvedValue(['b1', 'b2']);

      await expect(
        service.listForBusiness(mockBusinessUser, { page: 1, limit: 10 }),
      ).rejects.toThrow(UnprocessableEntityException);
    });

    it('should throw ForbiddenException when user does not own specified business', async () => {
      businessesRepository.roleOf.mockResolvedValue(null);

      await expect(
        service.listForBusiness(mockBusinessUser, {
          business_id: 'other-business',
          page: 1,
          limit: 10,
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('listForAdmin', () => {
    // El nombre del negocio viene del join de la MISMA query: si el panel
    // tuviera que pedirlo aparte, la pantalla de soporte haría N+1.
    const makeAdminRow = (overrides: Record<string, any> = {}) => ({
      id: 'order-1',
      order_number: 'FD-2026-0101-001',
      status: 'pending' as OrderStatus,
      business_id: 'business-1',
      business_name: 'Café Central',
      offer_id: 'offer-1',
      offer_title: 'Mesa de sobrantes',
      price: '9.99',
      original_price: '19.99',
      pickup_start: new Date('2025-01-01T10:00:00Z'),
      pickup_end: new Date('2025-01-01T18:00:00Z'),
      created_at: new Date('2025-01-01T00:00:00Z'),
      updated_at: new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    });

    it('pagina y devuelve el total del repositorio', async () => {
      ordersRepository.listForAdmin.mockResolvedValue({
        items: [makeAdminRow()],
        total: 42,
      });

      const result = await service.listForAdmin({ page: 3, limit: 10 });

      expect(ordersRepository.listForAdmin).toHaveBeenCalledWith({
        status: undefined,
        businessId: undefined,
        stuckOnly: false,
        page: 3,
        limit: 10,
      });
      expect(result.data).toHaveLength(1);
      // El total es del conjunto filtrado, no de la página: un "1 de 1" sobre
      // 42 filas haría creer al operador que ya lo vio todo.
      expect(result.meta).toEqual({
        page: 3,
        limit: 10,
        total: 42,
        total_pages: 5,
      });
    });

    it.each([
      [
        'status',
        { status: 'confirmed' as OrderStatus },
        { status: 'confirmed' },
      ],
      [
        'business_id',
        { business_id: 'business-9' },
        { businessId: 'business-9' },
      ],
    ])('aplica el filtro %s', async (_name, query, expected) => {
      ordersRepository.listForAdmin.mockResolvedValue({
        items: [],
        total: 0,
      });

      await service.listForAdmin({ page: 1, limit: 10, ...query });

      expect(ordersRepository.listForAdmin).toHaveBeenCalledWith(
        expect.objectContaining(expected),
      );
    });

    it('stuck=true busca la ventana de pickup vencida sin terminar', async () => {
      ordersRepository.listForAdmin.mockResolvedValue({ items: [], total: 0 });

      await service.listForAdmin({ page: 1, limit: 10, stuck: true });

      expect(ordersRepository.listForAdmin).toHaveBeenCalledWith(
        expect.objectContaining({ stuckOnly: true }),
      );
    });

    it('stuck=false no invierte el filtro: no hay un conjunto complementario útil', async () => {
      ordersRepository.listForAdmin.mockResolvedValue({ items: [], total: 0 });

      await service.listForAdmin({ page: 1, limit: 10, stuck: false });

      expect(ordersRepository.listForAdmin).toHaveBeenCalledWith(
        expect.objectContaining({ stuckOnly: false }),
      );
    });

    it('resuelve el nombre del negocio y marca la orden atascada', async () => {
      ordersRepository.listForAdmin.mockResolvedValue({
        items: [
          makeAdminRow({ pickup_end: new Date('2020-01-01T18:00:00Z') }),
          makeAdminRow({
            id: 'order-2',
            pickup_end: new Date('2999-01-01T18:00:00Z'),
          }),
        ],
        total: 2,
      });

      const result = await service.listForAdmin({ page: 1, limit: 10 });

      expect(result.data[0]).toMatchObject({
        business_name: 'Café Central',
        offer_title: 'Mesa de sobrantes',
        is_stuck: true,
      });
      expect(result.data[1]?.is_stuck).toBe(false);
    });

    it('deja business_name en null cuando el join no resuelve', async () => {
      ordersRepository.listForAdmin.mockResolvedValue({
        items: [makeAdminRow({ business_name: null })],
        total: 1,
      });

      const result = await service.listForAdmin({ page: 1, limit: 10 });

      expect(result.data[0]?.business_name).toBeNull();
    });
  });

  describe('getById', () => {
    it('should return order when user is owner', async () => {
      const row = makeOrderWithBusiness({
        order: makeOrderRow({ user_id: 'user-1' }),
      });
      ordersRepository.findByIdWithBusiness.mockResolvedValue(row);

      const result = await service.getById(mockAuthUser, 'order-1');

      expect(result.id).toBe('order-1');
      expect(result.pickup_code).toBe('ABC123'); // owner sees pickup code
    });

    it('should return order when user is business owner', async () => {
      const row = makeOrderWithBusiness({
        order: makeOrderRow({ user_id: 'user-1' }),
      });
      ordersRepository.findByIdWithBusiness.mockResolvedValue(row);

      const result = await service.getById(mockBusinessUser, 'order-1');

      expect(result.id).toBe('order-1');
    });

    it('should hide pickup_code from business before ready_for_pickup', async () => {
      const row = makeOrderWithBusiness({
        order: makeOrderRow({ user_id: 'user-1', status: 'confirmed' }),
      });
      ordersRepository.findByIdWithBusiness.mockResolvedValue(row);

      const result = await service.getById(mockBusinessUser, 'order-1');

      expect(result.pickup_code).toBeNull();
    });

    it('should show pickup_code to business at ready_for_pickup', async () => {
      const row = makeOrderWithBusiness({
        order: makeOrderRow({ user_id: 'user-1', status: 'ready_for_pickup' }),
      });
      ordersRepository.findByIdWithBusiness.mockResolvedValue(row);

      const result = await service.getById(mockBusinessUser, 'order-1');

      expect(result.pickup_code).toBe('ABC123');
    });

    it('should throw NotFoundException when order not found', async () => {
      (ordersRepository.findByIdWithBusiness as jest.Mock).mockResolvedValue(
        null,
      );

      await expect(
        service.getById(mockAuthUser, 'nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is stranger', async () => {
      const row = makeOrderWithBusiness({
        order: makeOrderRow({ user_id: 'other-user' }),
      });
      ordersRepository.findByIdWithBusiness.mockResolvedValue(row);

      await expect(service.getById(mockAuthUser, 'order-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('listEvents', () => {
    const makeEventRow = (overrides: Record<string, any> = {}) => ({
      id: 'event-1',
      order_id: 'order-1',
      status: 'confirmed' as OrderStatus,
      previous_status: 'pending' as OrderStatus | null,
      changed_by: 'user-1',
      reason: 'Reserva creada',
      metadata: { source: 'database' },
      created_at: new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    });

    it('returns the timeline paginated and without the internal columns', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness(),
      );
      ordersRepository.listEvents.mockResolvedValue({
        items: [makeEventRow()],
        total: 12,
      });

      const result = await service.listEvents(mockAuthUser, 'order-1', {
        page: 2,
        limit: 10,
      });

      expect(result.meta).toEqual({
        page: 2,
        limit: 10,
        total: 12,
        total_pages: 2,
      });
      expect(result.data[0]).toEqual({
        status: 'confirmed',
        previous_status: 'pending',
        reason: 'Reserva creada',
        created_at: '2025-01-01T00:00:00.000Z',
      });
    });

    it('allows the order owner', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness(),
      );
      ordersRepository.listEvents.mockResolvedValue({ items: [], total: 0 });

      await expect(
        service.listEvents(mockAuthUser, 'order-1', { page: 1, limit: 20 }),
      ).resolves.toMatchObject({ data: [] });
    });

    // The business panel needs the timeline of the orders it owns. Narrowing
    // this to the order owner is the regression this case exists to catch.
    it('allows the business that owns the order', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness(),
      );
      ordersRepository.listEvents.mockResolvedValue({ items: [], total: 0 });

      await expect(
        service.listEvents(mockBusinessUser, 'order-1', {
          page: 1,
          limit: 20,
        }),
      ).resolves.toMatchObject({ data: [] });
    });

    it('allows an admin who is neither owner nor business owner', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ user_id: 'other' }),
        }),
      );
      ordersRepository.listEvents.mockResolvedValue({ items: [], total: 0 });

      await expect(
        service.listEvents(mockAdminUser, 'order-1', { page: 1, limit: 20 }),
      ).resolves.toMatchObject({ data: [] });
    });

    it('forbids a stranger and reads nothing', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ user_id: 'other' }),
        }),
      );

      await expect(
        service.listEvents(mockAuthUser, 'order-1', { page: 1, limit: 20 }),
      ).rejects.toThrow(ForbiddenException);
      expect(ordersRepository.listEvents).not.toHaveBeenCalled();
    });

    it('throws NotFound for an order that does not exist', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(null);

      await expect(
        service.listEvents(mockAuthUser, 'missing', { page: 1, limit: 20 }),
      ).rejects.toThrow(NotFoundException);
      expect(ordersRepository.listEvents).not.toHaveBeenCalled();
    });

    it('passes the pagination through to the repository', async () => {
      ordersRepository.findByIdWithBusiness.mockResolvedValue(
        makeOrderWithBusiness(),
      );
      ordersRepository.listEvents.mockResolvedValue({ items: [], total: 0 });

      await service.listEvents(mockAuthUser, 'order-1', { page: 3, limit: 5 });

      expect(ordersRepository.listEvents).toHaveBeenCalledWith('order-1', {
        page: 3,
        limit: 5,
      });
    });
  });

  describe('updateStatus', () => {
    // El early return de "ya está en ese estado" NO puede preceder a la
    // autorización: filtraría la orden a cualquier autenticado que conozca el id.
    it('rejects a stranger even when the requested status is the current one', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ status: 'confirmed', user_id: 'user-1' }),
        }),
      );
      businessesRepository.canManageLocation.mockResolvedValue(false);

      await expect(
        service.updateStatus(mockStrangerUser, 'order-1', {
          status: 'confirmed',
        }),
      ).rejects.toThrow(ForbiddenException);
      expect(ordersRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('returns the order to its owner when the requested status is the current one', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ status: 'confirmed', user_id: 'user-1' }),
        }),
      );

      const result = await service.updateStatus(mockAuthUser, 'order-1', {
        status: 'confirmed',
      });

      expect(result.status).toBe('confirmed');
      expect(ordersRepository.updateStatus).not.toHaveBeenCalled();
    });

    // La API escribe con service_role: RLS no la cubre. El permiso tiene que
    // salir de la misma función SQL que usa el RPC set_order_status.
    it('lets the business advance only up to ready_for_pickup, never to completed', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(
        makeOrderWithBusiness({
          order: makeOrderRow({ status: 'picked_up', user_id: 'consumer-1' }),
        }),
      );
      ordersRepository.updateStatus.mockResolvedValue(
        makeOrderRow({ status: 'completed', user_id: 'consumer-1' }),
      );
      businessesRepository.canManageLocation.mockResolvedValue(true);

      await expect(
        service.updateStatus(mockBusinessUser, 'order-1', {
          status: 'completed',
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should transition order status when allowed', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', user_id: 'user-1' }),
      });
      const updated = makeOrderRow({ status: 'confirmed', user_id: 'user-1' });

      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(updated);
      businessesRepository.roleOf.mockResolvedValue('owner');

      const result = await service.updateStatus(mockBusinessUser, 'order-1', {
        status: 'confirmed',
      });

      expect(result.status).toBe('confirmed');
      expect(ordersRepository.updateStatus).toHaveBeenCalledWith(
        expect.anything(),
        'order-1',
        'confirmed',
        'pending',
      );
    });

    it('should restore stock when cancelling from stock-holding status', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', user_id: 'user-1' }),
      });
      const updated = makeOrderRow({ status: 'cancelled', user_id: 'user-1' });

      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(updated);
      businessesRepository.roleOf.mockResolvedValue('owner');

      await service.updateStatus(mockBusinessUser, 'order-1', {
        status: 'cancelled',
      });

      expect(offersRepository.incrementStock).toHaveBeenCalledWith(
        expect.anything(),
        'offer-1',
        1,
      );
    });

    it('should not restore stock when completing order', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'picked_up', user_id: 'user-1' }),
      });
      const updated = makeOrderRow({ status: 'completed', user_id: 'user-1' });

      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(updated);
      businessesRepository.roleOf.mockResolvedValue('owner');

      // El negocio ya no puede completar por PATCH: admin sí, dentro del grafo.
      await service.updateStatus(mockAdminUser, 'order-1', {
        status: 'completed',
      });

      expect(offersRepository.incrementStock).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when order not found', async () => {
      ordersRepository.findByIdForUpdate.mockResolvedValue(null);

      await expect(
        service.updateStatus(mockAuthUser, 'nonexistent', {
          status: 'confirmed',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw UnprocessableEntityException for invalid transition', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'completed', user_id: 'user-1' }),
      });
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);

      await expect(
        service.updateStatus(mockAdminUser, 'order-1', { status: 'pending' }),
      ).rejects.toThrow(UnprocessableEntityException);
    });

    it('should throw ForbiddenException when user cannot transition', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', user_id: 'user-1' }),
      });
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);

      await expect(
        service.updateStatus(mockAuthUser, 'order-1', { status: 'confirmed' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException when concurrent status change', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', user_id: 'user-1' }),
      });
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(null);

      await expect(
        service.updateStatus(mockBusinessUser, 'order-1', {
          status: 'confirmed',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should allow consumer to cancel early order', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', user_id: 'user-1' }),
      });
      const updated = makeOrderRow({ status: 'cancelled', user_id: 'user-1' });

      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(updated);
      businessesRepository.roleOf.mockResolvedValue('owner');

      const result = await service.updateStatus(mockAuthUser, 'order-1', {
        status: 'cancelled',
      });

      expect(result.status).toBe('cancelled');
    });

    it('should allow admin to do any valid transition', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'picked_up', user_id: 'user-1' }),
      });
      const updated = makeOrderRow({ status: 'completed', user_id: 'user-1' });

      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(updated);
      businessesRepository.roleOf.mockResolvedValue('owner');

      const result = await service.updateStatus(mockAdminUser, 'order-1', {
        status: 'completed',
      });

      expect(result.status).toBe('completed');
    });

    it('espejo dormido: sin flag NO acumula earnings (el trigger SQL lo hace)', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'picked_up', user_id: 'user-1' }),
      });
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(
        makeOrderRow({ status: 'completed' }),
      );
      businessesRepository.roleOf.mockResolvedValue('owner');

      getFlag.mockReturnValue(false);
      await service.updateStatus(mockAdminUser, 'order-1', {
        status: 'completed',
      });

      expect(ordersRepository.accrueBusinessBalance).not.toHaveBeenCalled();
    });

    it('espejo activo (flag): acumula net_amount al completar', async () => {
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'picked_up', user_id: 'user-1' }),
      });
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(
        makeOrderRow({ status: 'completed' }),
      );
      businessesRepository.roleOf.mockResolvedValue('owner');

      getFlag.mockImplementation(
        (key: string) => key === 'ENABLE_API_MIRROR_ORDERS',
      );
      await service.updateStatus(mockAdminUser, 'order-1', {
        status: 'completed',
      });

      expect(ordersRepository.accrueBusinessBalance).toHaveBeenCalledWith(
        expect.anything(),
        'business-1',
        '8.99',
      );
    });
  });

  describe('expireStaleOrders', () => {
    it('should expire pending orders and restore stock', async () => {
      const candidate = { orderId: 'order-1' };
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', offer_id: 'offer-1' }),
      });

      offersRepository.findOrderCandidatesToExpire.mockResolvedValue([
        candidate,
      ]);
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(
        makeOrderRow({ status: 'expired', offer_id: 'offer-1' }),
      );

      const result = await service.expireStaleOrders();

      expect(result.expired).toBe(1);
      expect(offersRepository.incrementStock).toHaveBeenCalledWith(
        expect.anything(),
        'offer-1',
        1,
      );
    });

    it('should skip orders not in pending/ready_for_pickup', async () => {
      const candidate = { orderId: 'order-1' };
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'confirmed', offer_id: 'offer-1' }),
      });

      offersRepository.findOrderCandidatesToExpire.mockResolvedValue([
        candidate,
      ]);
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);

      const result = await service.expireStaleOrders();

      expect(result.expired).toBe(0);
      expect(ordersRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('should skip when updateStatus returns null (concurrent change)', async () => {
      const candidate = { orderId: 'order-1' };
      const locked = makeOrderWithBusiness({
        order: makeOrderRow({ status: 'pending', offer_id: 'offer-1' }),
      });

      offersRepository.findOrderCandidatesToExpire.mockResolvedValue([
        candidate,
      ]);
      ordersRepository.findByIdForUpdate.mockResolvedValue(locked);
      ordersRepository.updateStatus.mockResolvedValue(null);

      const result = await service.expireStaleOrders();

      expect(result.expired).toBe(0);
    });
  });
});
describe('OrdersService.emitOrderChange (notificaciones)', () => {
  test('flag activo dispara handler; rechazo no lanza', async () => {
    const onOrderStatusChanged = jest.fn();
    const module = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: {
            transaction: jest.fn(),
            setEventActor: jest.fn(),
            lockIdempotencyKey: jest.fn(),
            findByUserAndIdempotencyKey: jest.fn(),
            findActiveByUserAndOffer: jest.fn(),
            findByIdWithBusiness: jest.fn(),
            findByIdForUpdate: jest.fn(),
            listForUser: jest.fn(),
            listForBusiness: jest.fn(),
            listForAdmin: jest.fn(),
            listEvents: jest.fn(),
            updateStatus: jest.fn(),
            insertOrder: jest.fn(),
            nextOrderNumber: jest.fn(),
            findCommissionRate: jest.fn(),
            findCouponByCodeForUpdate: jest.fn(),
            incrementCouponUsedCount: jest.fn(),
            accrueBusinessBalance: jest.fn(),
          },
        },
        {
          provide: OffersRepository,
          useValue: {
            findByIdForUpdate: jest.fn(),
            isBusinessAvailableForOffers: jest.fn(),
            decrementStock: jest.fn(),
            incrementStock: jest.fn(),
            findOrderCandidatesToExpire: jest.fn(),
          },
        },
        {
          provide: BusinessesRepository,
          useValue: {
            roleOf: jest.fn(),
            canManageLocation: jest.fn(),
            ownedBusinessIds: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue(true) },
        },
        { provide: NotificationHandlers, useValue: { onOrderStatusChanged } },
      ],
    }).compile();
    const svc = module.get(OrdersService);

    onOrderStatusChanged.mockResolvedValue(undefined);
    (
      svc as unknown as { emitOrderChange: (id: string) => void }
    ).emitOrderChange('o1');
    await new Promise((r) => setImmediate(r));
    expect(onOrderStatusChanged).toHaveBeenCalledWith('o1');

    onOrderStatusChanged.mockRejectedValue(new Error('expo down'));
    (
      svc as unknown as { emitOrderChange: (id: string) => void }
    ).emitOrderChange('o2');
    await new Promise((r) => setImmediate(r));
    expect(onOrderStatusChanged).toHaveBeenCalledWith('o2');
  });
});
