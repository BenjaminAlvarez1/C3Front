import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { AtencionApiDto } from './dto/atencion-api.dto';

@Injectable()
export class AtencionesService {
  private readonly logger = new Logger(AtencionesService.name);
  private readonly httpClient: AxiosInstance;

  constructor() {
    this.httpClient = axios.create({
      baseURL: process.env.MOCK_API_URL || 'http://localhost:3001/api',
      timeout: 5000,
    });
  }

  async findAll(): Promise<AtencionApiDto[]> {
    try {
      const response = await this.httpClient.get<AtencionApiDto[]>('/atenciones');
      return response.data;
    } catch (error) {
      this.logger.error(
        'Error al consultar el listado de atenciones en la API externa',
      );
      throw new InternalServerErrorException(
        'No fue posible obtener el listado de atenciones médicas desde el servicio central',
      );
    }
  }

  async findById(id: string): Promise<AtencionApiDto> {
    try {
      const response = await this.httpClient.get<AtencionApiDto>(
        `/atenciones/${encodeURIComponent(id)}`,
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new NotFoundException(
          `Atención médica con ID '${id}' no encontrada`,
        );
      }

      this.logger.error(
        `Error al consultar la atención médica '${id}' en la API externa`,
      );
      throw new InternalServerErrorException(
        'No fue posible obtener el detalle de la atención médica desde el servicio central',
      );
    }
  }
}
