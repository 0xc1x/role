import type { AppRole, OrderStatus } from '@0xc1x/role-commons';

/**
 * El grafo de transiciones y su efecto sobre el stock viven en el contrato
 * compartido: el panel de back office deriva de ahí las mismas opciones legales
 * que la API exige, para que no puedan discrepar. Se reexportan aquí porque este
 * módulo sigue siendo la puerta del dominio de órdenes.
 */
export {
  isTransitionAllowed,
  ORDER_TRANSITIONS,
  shouldRestockOnTransition,
  STOCK_HOLDING_STATUSES,
} from '@0xc1x/role-commons';

/** Active (non-terminal) order statuses — used for "one active order per offer/user". */
export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'confirmed',
  'ready_for_pickup',
  'picked_up',
] as const;

/**
 * Who may perform a transition to the target status.
 *
 * La autoridad es el RPC `set_order_status` de Supabase, no una matriz escrita
 * acá: `canManageLocation` es el resultado de `public.can_manage_location` para
 * la sucursal del pedido, resuelto en la base sobre la misma transacción.
 *
 * El negocio opera HASTA `ready_for_pickup`. La entrega (`picked_up`,
 * `completed`) exige el código de recogida y vive en `validatePickupCode`;
 * `expired` lo fija el sistema. Admin siempre puede dentro del grafo.
 */
export function canActorTransition(
  actorRole: AppRole,
  from: OrderStatus,
  to: OrderStatus,
  opts: { isOrderOwner: boolean; canManageLocation: boolean },
): boolean {
  if (actorRole === 'admin') return true;

  if (to === 'cancelled') {
    // Consumer can cancel early; the business can cancel operationally.
    if (opts.isOrderOwner && (from === 'pending' || from === 'confirmed')) {
      return true;
    }
    if (
      opts.canManageLocation &&
      (from === 'pending' ||
        from === 'confirmed' ||
        from === 'ready_for_pickup')
    ) {
      return true;
    }
    return false;
  }

  // `set_order_status` reserva expired al sistema. El expirador de esta API
  // tiene su propio método y no pasa por acá.
  if (to === 'expired') return false;

  // Sin código no se entrega: picked_up y completed NO son destinos del negocio.
  if (
    (to === 'confirmed' || to === 'ready_for_pickup') &&
    opts.canManageLocation
  ) {
    return true;
  }

  return false;
}

/**
 * Whether the viewer may see `pickup_code`.
 * Consumer owner and admin always; business only from ready_for_pickup onward.
 */
export function canViewPickupCode(opts: {
  status: OrderStatus;
  isOrderOwner: boolean;
  isBusinessOwner: boolean;
  isAdmin: boolean;
}): boolean {
  if (opts.isAdmin || opts.isOrderOwner) return true;
  if (!opts.isBusinessOwner) return false;
  return (
    opts.status === 'ready_for_pickup' ||
    opts.status === 'picked_up' ||
    opts.status === 'completed'
  );
}
