import Decimal from "decimal.js";
import { DeudaConEstado, PagoDeuda } from "../domain/Deuda";
import { CambiosDeuda, DeudaPort, NuevaDeuda, NuevoPagoDeuda } from "../domain/DeudaPort";

export class DeudaApplication {
    constructor(private port: DeudaPort) {}

    async create(usuarioId: number, data: Omit<NuevaDeuda, 'deu_usuario_id'>): Promise<number> {
        return this.port.create({ ...data, deu_usuario_id: usuarioId });
    }

    async update(id: number, usuarioId: number, changes: CambiosDeuda): Promise<boolean> {
        const deuda = await this.port.findRaw(id, usuarioId);
        if (!deuda) throw new Error("Deuda no encontrada");
        if (deuda.deu_estado === 'pagada' || deuda.deu_estado === 'cancelada') {
            throw new Error("No se puede modificar una deuda pagada o cancelada");
        }
        return this.port.update(id, usuarioId, changes);
    }

    async cancelar(id: number, usuarioId: number): Promise<boolean> {
        const deuda = await this.port.findRaw(id, usuarioId);
        if (!deuda) throw new Error("Deuda no encontrada");
        if (deuda.deu_estado === 'pagada') throw new Error("No se puede cancelar una deuda ya pagada");
        if (deuda.deu_estado === 'cancelada') throw new Error("La deuda ya está cancelada");
        return this.port.cancelar(id, usuarioId);
    }

    async findById(id: number, usuarioId: number): Promise<DeudaConEstado | null> {
        return this.port.findById(id, usuarioId);
    }

    async findAll(usuarioId: number, estado?: string): Promise<DeudaConEstado[]> {
        const estadosValidos = ['activa', 'vencida', 'pagada', 'cancelada'];
        if (estado && !estadosValidos.includes(estado)) throw new Error("Estado inválido");
        return this.port.findAll(usuarioId, estado as any);
    }

    async pagar(
        usuarioId: number,
        deudaId: number,
        data: Omit<NuevoPagoDeuda, 'pde_deuda_id' | 'pde_usuario_id'>
    ): Promise<{ pde_id: number; tra_id: number }> {
        const deuda = await this.port.findRaw(deudaId, usuarioId);
        if (!deuda) throw new Error("Deuda no encontrada");
        if (deuda.deu_estado === 'pagada') throw new Error("La deuda ya está pagada");
        if (deuda.deu_estado === 'cancelada') throw new Error("No se puede pagar una deuda cancelada");

        const saldo = await this.port.getSaldoPendiente(deudaId, usuarioId);
        if (new Decimal(data.pde_monto).greaterThan(new Decimal(saldo))) {
            throw new Error("El pago supera el saldo pendiente de la deuda");
        }

        const interes = data.pde_monto_interes ?? "0";
        if (new Decimal(interes).greaterThan(new Decimal(data.pde_monto))) {
            throw new Error("El monto de interés no puede superar el monto total del pago");
        }

        return this.port.pagar({ ...data, pde_deuda_id: deudaId, pde_usuario_id: usuarioId, pde_monto_interes: interes });
    }

    async getPagos(deudaId: number, usuarioId: number): Promise<PagoDeuda[]> {
        const deuda = await this.port.findRaw(deudaId, usuarioId);
        if (!deuda) throw new Error("Deuda no encontrada");
        return this.port.getPagos(deudaId, usuarioId);
    }
}
