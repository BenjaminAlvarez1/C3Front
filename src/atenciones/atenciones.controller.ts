import {
  Controller,
  Get,
  HttpException,
  InternalServerErrorException,
  Param,
} from '@nestjs/common';
import { AtencionesService } from './atenciones.service';
import { AtencionBffDto } from './dto/atencion-bff.dto';
import { AtencionMapper } from './mappers/atencion.mapper';

@Controller('atenciones')
export class AtencionesController {
  constructor(
    private readonly atencionesService: AtencionesService,
    private readonly atencionMapper: AtencionMapper,
  ) {}

  @Get()
  async findAll(): Promise<AtencionBffDto[]> {
    try {
      const atencionesApi = await this.atencionesService.findAll();
      return this.atencionMapper.toBffDtoList(atencionesApi);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno al procesar el listado de atenciones médicas',
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<AtencionBffDto> {
    try {
      const atencionApi = await this.atencionesService.findById(id);
      return this.atencionMapper.toBffDto(atencionApi);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error interno al procesar el detalle de la atención médica',
      );
    }
  }
}
