import type { ChannelWithCount, Channel } from "@/domain/entities/Channel";
import type { IChannelRepository } from "@/domain/repositories/IChannelRepository";

export class ChannelService {
  constructor(private readonly channelRepo: IChannelRepository) {}

  findAll(): ChannelWithCount[] {
    return this.channelRepo.findAll();
  }

  findOrCreate(name: string): Channel {
    return this.channelRepo.findOrCreate(name);
  }
}
