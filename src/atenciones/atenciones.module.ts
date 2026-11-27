import { Module } from '@nestjs/common';
import { AtencionesController } from './atenciones.controller';
import { AtencionesService } from './atenciones.service';
import { AtencionMapper } from './mappers/atencion.mapper';

@Module({
  controllers: [AtencionesController],
  providers: [AtencionesService, AtencionMapper],
})
export class AtencionesModule {}
