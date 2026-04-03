export interface Channel {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface ChannelWithCount extends Channel {
  notificationCount: number;
}
