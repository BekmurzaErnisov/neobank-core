// Деньги считаем в тыйынах (1 сом = 100 тыйын) целыми числами.
// Так мы не теряем копейки на дробных числах JS: 0.1 + 0.2 !== 0.3.

export function toTiyins(amount: string): number {
  return Math.round(Number(amount) * 100);
}

export function fromTiyins(tiyins: number): string {
  return (tiyins / 100).toFixed(2);
}
