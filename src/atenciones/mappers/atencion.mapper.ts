import { Injectable } from '@nestjs/common';
import { AtencionApiDto } from '../dto/atencion-api.dto';
import { AtencionBffDto } from '../dto/atencion-bff.dto';

@Injectable()
export class AtencionMapper {
  toBffDto(apiData: AtencionApiDto): AtencionBffDto {
    return {
      id: apiData.id,
      paciente: this.formatearNombre(
        apiData.pacienteNombre,
        apiData.pacienteApellido,
      ),
      medico: this.formatearNombre(
        apiData.medicoNombre,
        apiData.medicoApellido,
      ),
      especialidad: this.normalizarEspecialidad(apiData.especialidad),
      fechaHora: apiData.fechaHora,
      prevision: apiData.prevision,
      copago: this.calcularCopago(apiData.valorConsulta, apiData.prevision),
      estado: apiData.estado,
    };
  }

  toBffDtoList(apiDataList: AtencionApiDto[]): AtencionBffDto[] {
    return apiDataList.map((atencion) => this.toBffDto(atencion));
  }

  formatearNombre(nombre: string, apellido: string): string {
    const nombreLimpio = (nombre ?? '').trim();
    const apellidoLimpio = (apellido ?? '').trim();

    if (!nombreLimpio) {
      return apellidoLimpio;
    }

    const inicial = nombreLimpio.charAt(0).toUpperCase();
    return apellidoLimpio ? `${inicial}. ${apellidoLimpio}` : `${inicial}.`;
  }

  normalizarEspecialidad(especialidad: string): string {
    return (especialidad ?? '').trim().toLowerCase();
  }

  // FONASA: 20%, ISAPRE: 30%, PARTICULAR: 100%
  calcularCopago(valorConsulta: number, prevision: string): number {
    const valor = Number(valorConsulta) || 0;
    const previsionNormalizada = (prevision ?? '').trim().toUpperCase();

    switch (previsionNormalizada) {
      case 'FONASA':
        return Math.round(valor * 0.2);
      case 'ISAPRE':
        return Math.round(valor * 0.3);
      case 'PARTICULAR':
        return Math.round(valor);
      default:
        return Math.round(valor);
    }
  }
}
