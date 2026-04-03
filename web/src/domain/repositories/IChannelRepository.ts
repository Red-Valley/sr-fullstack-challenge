import type { Channel, ChannelWithCount } from "../entities/Channel";

export interface IChannelRepository {
  create(channel: Channel): void;
  findAll(): ChannelWithCount[];
  findByName(name: string): Channel | null;
  findById(id: string): Channel | null;
  findOrCreate(name: string): Channel;
}
