
export interface NotificationServiceProxy {
  createNotification(
    notification: {
      user_id: number;
      title: string;
      message: string;
      type: string;
    },
    serviceSecret: string,
  ): Promise<object>;
}
