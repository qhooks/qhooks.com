type Leg = {kind: string; order: Record<string, unknown>};
export function orderReservationKey(leg: Leg, group: string): string;
export function orderReservationAmount(legs: Leg[], group: string): bigint;
