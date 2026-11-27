import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { AtencionesService } from './atenciones.service';
import { AtencionApiDto } from './dto/atencion-api.dto';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AtencionesService', () => {
  let service: AtencionesService;
  let mockGet: jest.Mock;

  const sampleAtencion: AtencionApiDto = {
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

  beforeEach(() => {
    mockGet = jest.fn();
    mockedAxios.create.mockReturnValue({
      get: mockGet,
    } as any);
    mockedAxios.isAxiosError.mockImplementation(
      (payload: any): payload is AxiosError => Boolean(payload?.isAxiosError),
    );

    service = new AtencionesService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('findAll debe retornar el listado completo desde Mockoon', async () => {
    mockGet.mockResolvedValueOnce({ data: [sampleAtencion] });

    const result = await service.findAll();

    expect(mockGet).toHaveBeenCalledWith('/atenciones');
    expect(result).toEqual([sampleAtencion]);
  });

  it('findAll debe lanzar InternalServerErrorException cuando Mockoon está caído', async () => {
    mockGet.mockRejectedValueOnce(new Error('connect ECONNREFUSED 127.0.0.1:3001'));

    await expect(service.findAll()).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('findById debe retornar una atención existente', async () => {
    mockGet.mockResolvedValueOnce({ data: sampleAtencion });

    const result = await service.findById('AT-101');

    expect(mockGet).toHaveBeenCalledWith('/atenciones/AT-101');
    expect(result).toEqual(sampleAtencion);
  });

  it('findById debe lanzar NotFoundException cuando Mockoon responde 404', async () => {
    const axios404Error = {
      isAxiosError: true,
      message: 'Not Found',
      response: {
        status: 404,
        statusText: 'Not Found',
        data: { statusCode: 404, message: 'Atención médica no encontrada' },
      },
    };
    mockGet.mockRejectedValueOnce(axios404Error);

    await expect(service.findById('NO-EXISTE')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('findById debe lanzar InternalServerErrorException ante error 500 o indisponibilidad', async () => {
    const axios500Error = {
      isAxiosError: true,
      message: 'Internal Server Error',
      response: {
        status: 500,
        statusText: 'Internal Server Error',
        data: { statusCode: 500, message: 'Error interno' },
      },
    };
    mockGet.mockRejectedValueOnce(axios500Error);

    await expect(service.findById('AT-101')).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
