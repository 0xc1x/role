import type { AppRole, OrderStatus } from '@0xc1x/role-commons';
import {
  ACTIVE_ORDER_STATUSES,
  canActorTransition,
  canViewPickupCode,
  isTransitionAllowed,
  ORDER_TRANSITIONS,
  shouldRestockOnTransition,
  STOCK_HOLDING_STATUSES,
} from './order-status.machine';

const ALL_STATUSES = Object.keys(ORDER_TRANSITIONS) as OrderStatus[];
const ALL_ROLES: AppRole[] = ['user', 'business', 'admin'];

describe('order status machine', () => {
  describe('transition graph', () => {
    it('allows pending → confirmed', () => {
      expect(isTransitionAllowed('pending', 'confirmed')).toBe(true);
    });

    it('rejects completed → pending', () => {
      expect(isTransitionAllowed('completed', 'pending')).toBe(false);
    });

    it('has no transitions out of terminal states', () => {
      expect(ORDER_TRANSITIONS.completed).toEqual([]);
      expect(ORDER_TRANSITIONS.cancelled).toEqual([]);
      expect(ORDER_TRANSITIONS.expired).toEqual([]);
    });

    it.each(
      ALL_STATUSES.flatMap((from) =>
        ALL_STATUSES.map((to) => ({
          from,
          to,
          allowed: (ORDER_TRANSITIONS[from] as readonly string[]).includes(to),
        })),
      ),
    )(
      'isTransitionAllowed($from → $to) === $allowed',
      ({ from, to, allowed }) => {
        expect(isTransitionAllowed(from, to)).toBe(allowed);
      },
    );
  });

  describe('canActorTransition matrix', () => {
    const ownershipCases = [
      { isOrderOwner: true, canManageLocation: false, label: 'order-owner' },
      { isOrderOwner: false, canManageLocation: true, label: 'business-with-scope' },
      { isOrderOwner: false, canManageLocation: false, label: 'stranger' },
      { isOrderOwner: true, canManageLocation: true, label: 'both' },
    ] as const;

    it.each(
      ALL_ROLES.flatMap((role) =>
        ALL_STATUSES.flatMap((from) =>
          ALL_STATUSES.flatMap((to) =>
            ownershipCases.map((own) => ({
              role,
              from,
              to,
              ...own,
              expected: canActorTransition(role, from, to, {
                isOrderOwner: own.isOrderOwner,
                canManageLocation: own.canManageLocation,
              }),
            })),
          ),
        ),
      ),
    )(
      '$role | $from→$to | $label => $expected',
      ({ role, from, to, isOrderOwner, canManageLocation, expected }) => {
        expect(
          canActorTransition(role, from, to, { isOrderOwner, canManageLocation }),
        ).toBe(expected);
      },
    );

    it('lets consumer cancel early orders', () => {
      expect(
        canActorTransition('user', 'pending', 'cancelled', {
          isOrderOwner: true,
          canManageLocation: false,
        }),
      ).toBe(true);
    });

    it('blocks consumer from confirming', () => {
      expect(
        canActorTransition('user', 'pending', 'confirmed', {
          isOrderOwner: true,
          canManageLocation: false,
        }),
      ).toBe(false);
    });

    it('lets business with location scope advance to ready_for_pickup', () => {
      expect(
        canActorTransition('business', 'confirmed', 'ready_for_pickup', {
          isOrderOwner: false,
          canManageLocation: true,
        }),
      ).toBe(true);
    });

    it('blocks business without location scope from advancing', () => {
      expect(
        canActorTransition('business', 'confirmed', 'ready_for_pickup', {
          isOrderOwner: false,
          canManageLocation: false,
        }),
      ).toBe(false);
    });

    it('blocks business without location scope from expiring', () => {
      expect(
        canActorTransition('business', 'pending', 'expired', {
          isOrderOwner: false,
          canManageLocation: false,
        }),
      ).toBe(false);
    });

    it('lets admin do anything allowed by graph', () => {
      expect(
        canActorTransition('admin', 'picked_up', 'completed', {
          isOrderOwner: false,
          canManageLocation: false,
        }),
      ).toBe(true);
    });

    // Espejo de la restricción de `set_order_status` (SQL): picked_up,
    // completed y expired son del sistema. El negocio entrega con el código.
    it('does not let the business mark picked_up or completed (pickup code required)', () => {
      const scoped = { isOrderOwner: false, canManageLocation: true };
      expect(
        canActorTransition('business', 'ready_for_pickup', 'picked_up', scoped),
      ).toBe(false);
      expect(
        canActorTransition('business', 'picked_up', 'completed', scoped),
      ).toBe(false);
      expect(
        canActorTransition('business', 'ready_for_pickup', 'completed', scoped),
      ).toBe(false);
    });

    it('reserves expired to the system even for a scoped business', () => {
      expect(
        canActorTransition('business', 'ready_for_pickup', 'expired', {
          isOrderOwner: false,
          canManageLocation: true,
        }),
      ).toBe(false);
    });
  });

  describe('shouldRestockOnTransition', () => {
    it.each(STOCK_HOLDING_STATUSES)(
      'restocks when cancelling from %s',
      (from) => {
        expect(shouldRestockOnTransition(from, 'cancelled')).toBe(true);
      },
    );

    it('restocks when expiring from pending/ready', () => {
      expect(shouldRestockOnTransition('pending', 'expired')).toBe(true);
      expect(shouldRestockOnTransition('ready_for_pickup', 'expired')).toBe(
        true,
      );
    });

    it('does not restock after pickup', () => {
      expect(shouldRestockOnTransition('picked_up', 'completed')).toBe(false);
      expect(shouldRestockOnTransition('completed', 'cancelled')).toBe(false);
    });
  });

  describe('canViewPickupCode', () => {
    it('shows code to order owner always', () => {
      expect(
        canViewPickupCode({
          status: 'pending',
          isOrderOwner: true,
          isBusinessOwner: false,
          isAdmin: false,
        }),
      ).toBe(true);
    });

    it('hides code from business until ready_for_pickup', () => {
      expect(
        canViewPickupCode({
          status: 'confirmed',
          isOrderOwner: false,
          isBusinessOwner: true,
          isAdmin: false,
        }),
      ).toBe(false);
      expect(
        canViewPickupCode({
          status: 'ready_for_pickup',
          isOrderOwner: false,
          isBusinessOwner: true,
          isAdmin: false,
        }),
      ).toBe(true);
    });

    it('shows code to admin always', () => {
      expect(
        canViewPickupCode({
          status: 'pending',
          isOrderOwner: false,
          isBusinessOwner: false,
          isAdmin: true,
        }),
      ).toBe(true);
    });
  });

  describe('constants', () => {
    it('defines active and stock-holding sets', () => {
      expect(ACTIVE_ORDER_STATUSES).toContain('pending');
      expect(ACTIVE_ORDER_STATUSES).not.toContain('cancelled');
      expect(STOCK_HOLDING_STATUSES).not.toContain('picked_up');
    });
  });
});
