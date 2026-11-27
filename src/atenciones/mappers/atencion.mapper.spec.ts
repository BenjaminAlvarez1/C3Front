import { AtencionApiDto } from '../dto/atencion-api.dto';
import { AtencionMapper } from './atencion.mapper';

describe('AtencionMapper', () => {
  let mapper: AtencionMapper;

  const mockAtenciones: AtencionApiDto[] = [
    {
      id: 'AT-101',
      pacienteRut: '19876543-2',
      pacienteNombre: 'Constanza',
      pacienteApellido: 'Valenzuela',
      medicoNombre: 'Roberto',
      medicoApellido: 'Munoz',
      especialidad: 'CARDIOLOGIA',
      fechaHora: '2026-12-01T09:30:00Z',
      prevision: 'FONASA',
      valorConsulta: 45000,
      estado: 'CONFIRMADA',
      boxAtencion: 'Box 304 - Piso 3',
      observacionesInternas: 'Paciente con antecedentes de hipertensión arterial',
      sucursal: 'Clínica Viña del Mar',
      codigoArancelario: 'CARD-01-FON',
    },
    {
      id: 'AT-102',
      pacienteRut: '17654321-K',
      pacienteNombre: 'Diego',
      pacienteApellido: 'Martinez',
      medicoNombre: 'Camila',
      medicoApellido: 'Fernandez',
      especialidad: 'TRAUMATOLOGIA',
      fechaHora: '2026-12-01T11:00:00Z',
      prevision: 'ISAPRE',
      valorConsulta: 60000,
      estado: 'PENDIENTE',
      boxAtencion: 'Box 102 - Piso 1',
      observacionesInternas: 'Revisión radiografía de tobillo izquierdo',
      sucursal: 'Centro Médico Reñaca',
      codigoArancelario: 'TRAUM-04-ISA',
    },
    {
      id: 'AT-103',
      pacienteRut: '20123456-7',
      pacienteNombre: 'Valentina',
      pacienteApellido: 'Rivas',
      medicoNombre: 'Matias',
      medicoApellido: 'Sepulveda',
      especialidad: 'PEDIATRIA',
      fechaHora: '2026-12-01T14:15:00Z',
      prevision: 'PARTICULAR',
      valorConsulta: 50000,
      estado: 'REALIZADA',
      boxAtencion: 'Box 208 - Piso 2',
      observacionesInternas: 'Control de niño sano 4 años',
      sucursal: 'Clínica Viña del Mar',
      codigoArancelario: 'PED-02-PART',
    },
  ];

  beforeEach(() => {
    mapper = new AtencionMapper();
  });

  it('debe transformar correctamente una atención FONASA y descartar campos confidenciales', () => {
    const resultado = mapper.toBffDto(mockAtenciones[0]);

    expect(resultado).toEqual({
      id: 'AT-101',
      paciente: 'C. Valenzuela',
      medico: 'R. Munoz',
      especialidad: 'cardiologia',
      fechaHora: '2026-12-01T09:30:00Z',
      prevision: 'FONASA',
      copago: 9000,
      estado: 'CONFIRMADA',
    });

    expect(resultado).not.toHaveProperty('pacienteRut');
    expect(resultado).not.toHaveProperty('boxAtencion');
    expect(resultado).not.toHaveProperty('observacionesInternas');
    expect(resultado).not.toHaveProperty('sucursal');
    expect(resultado).not.toHaveProperty('codigoArancelario');
    expect(resultado).not.toHaveProperty('valorConsulta');
  });

  it('debe calcular el 30% de copago para ISAPRE', () => {
    const resultado = mapper.toBffDto(mockAtenciones[1]);

    expect(resultado.paciente).toBe('D. Martinez');
    expect(resultado.medico).toBe('C. Fernandez');
    expect(resultado.especialidad).toBe('traumatologia');
    expect(resultado.copago).toBe(18000);
  });

  it('debe calcular el 100% de copago para PARTICULAR', () => {
    const resultado = mapper.toBffDto(mockAtenciones[2]);

    expect(resultado.paciente).toBe('V. Rivas');
    expect(resultado.medico).toBe('M. Sepulveda');
    expect(resultado.especialidad).toBe('pediatria');
    expect(resultado.copago).toBe(50000);
  });

  it('debe transformar una colección completa con toBffDtoList', () => {
    const lista = mapper.toBffDtoList(mockAtenciones);

    expect(lista).toHaveLength(3);
    expect(lista.map((item) => item.copago)).toEqual([9000, 18000, 50000]);
  });
});
