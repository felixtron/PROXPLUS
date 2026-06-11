import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ZernioService } from './zernio.service';

@Module({
  imports: [HttpModule],
  providers: [ZernioService],
  exports: [ZernioService],
})
export class ZernioModule {}
