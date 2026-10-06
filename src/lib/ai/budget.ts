// Tope de gasto diario (UTC). Cada operación reserva su peor caso antes de llamar al
// proveedor y luego ajusta al costo real, así varias peticiones simultáneas no rebasan
// el tope. Al llegar a `dailyBudgetUsd` se apaga la voz; al llegar a `dailyHardLimitUsd`
// también se pausa el texto hasta el día siguiente.
import { toMicros, fromMicros } from "./pricing";
import { dayKey, secondsUntilDayEnd, type CounterStore } from "./store";

export type BudgetTier = "voice" | "text";

export type Reservation = { micros: number; settle(actualUsd: number): Promise<void>; release(): Promise<void> };

export class DailyBudget {
  constructor(
    private store: CounterStore,
    private limits: { dailyBudgetUsd: number; dailyHardLimitUsd: number },
    private now: () => Date = () => new Date(),
  ) {}

  private key() {
    return `chat:spend:${dayKey(this.now())}`;
  }

  async spentUsd() {
    return fromMicros(await this.store.getNumber(this.key()));
  }

  /** true mientras el gasto del día no llegue al presupuesto de voz. */
  async voiceAvailable() {
    return (await this.spentUsd()) < this.limits.dailyBudgetUsd;
  }

  async textAvailable() {
    return (await this.spentUsd()) < this.limits.dailyHardLimitUsd;
  }

  /**
   * Reserva `usd` contra el límite del nivel indicado. Devuelve null si no cabe.
   * La voz se mide contra el presupuesto; el texto, contra el límite duro.
   */
  async reserve(usd: number, tier: BudgetTier): Promise<Reservation | null> {
    const key = this.key();
    const ttl = secondsUntilDayEnd(this.now());
    const limit = toMicros(tier === "voice" ? this.limits.dailyBudgetUsd : this.limits.dailyHardLimitUsd);
    const micros = toMicros(usd);
    const total = await this.store.incrBy(key, micros, ttl);
    if (total > limit) {
      await this.store.incrBy(key, -micros, ttl);
      return null;
    }
    let open = true;
    return {
      micros,
      settle: async (actualUsd: number) => {
        if (!open) return;
        open = false;
        const delta = toMicros(actualUsd) - micros;
        if (delta !== 0) await this.store.incrBy(key, delta, ttl);
      },
      release: async () => {
        if (!open) return;
        open = false;
        await this.store.incrBy(key, -micros, ttl);
      },
    };
  }
}
