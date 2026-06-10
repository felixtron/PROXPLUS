import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ChannelService } from './channel.service';
import { CreateChannelDto, UpdateChannelDto } from './dto/channel.dto';

@Controller('channels')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Post()
  async create(@Body() dto: CreateChannelDto) {
    return this.channelService.create(dto);
  }

  @Get()
  async findAll(@Query('tenantId') tenantId: string) {
    return this.channelService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.channelService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateChannelDto) {
    return this.channelService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.channelService.remove(id);
  }
}
