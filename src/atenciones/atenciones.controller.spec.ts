import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AtencionesController } from './atenciones.controller';
import { AtencionesService } from './atenciones.service';
import { AtencionApiDto } from './dto/atencion-api.dto';
import { AtencionMapper } from './mappers/atencion.mapper';

describe('AtencionesController', () => {
  let controller: AtencionesController;
  let service: jest.Mocked<AtencionesService>;

  const sampleApiData: AtencionApiDto = {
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
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AtencionesController],
      providers: [
        AtencionMapper,
        {
          provide: AtencionesService,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AtencionesController>(AtencionesController);
    service = module.get(AtencionesService);
  });

  it('findAll debe retornar el listado transformado al formato BFF', async () => {
    service.findAll.mockResolvedValueOnce([sampleApiData]);

    const result = await controller.findAll();

    expect(result).toEqual([
      {
        id: 'AT-101',
        paciente: 'C. Valenzuela',
        medico: 'R. Munoz',
        especialidad: 'cardiologia',
        fechaHora: '2026-12-01T09:30:00Z',
        prevision: 'FONASA',
        copago: 9000,
        estado: 'CONFIRMADA',
      },
    ]);
  });

  it('findOne debe retornar el detalle transformado al formato BFF', async () => {
    service.findById.mockResolvedValueOnce(sampleApiData);

    const result = await controller.findOne('AT-101');

    expect(result).toEqual({
      id: 'AT-101',
      paciente: 'C. Valenzuela',
      medico: 'R. Munoz',
      especialidad: 'cardiologia',
      fechaHora: '2026-12-01T09:30:00Z',
      prevision: 'FONASA',
      copago: 9000,
      estado: 'CONFIRMADA',
    });
  });

  it('findOne debe propagar NotFoundException (404) cuando el ID no existe', async () => {
    service.findById.mockRejectedValueOnce(
      new NotFoundException("Atención médica con ID 'NO-EXISTE' no encontrada"),
    );

    await expect(controller.findOne('NO-EXISTE')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('findAll debe retornar InternalServerErrorException (500) ante fallo del servicio', async () => {
    service.findAll.mockRejectedValueOnce(
      new InternalServerErrorException('Servicio externo no disponible'),
    );

    await expect(controller.findAll()).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
