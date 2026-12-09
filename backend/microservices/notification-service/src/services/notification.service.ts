import {inject} from '@loopback/core';
import {NotificationRepository} from '../repositories/notification.repository';
import {Notification} from '../models/notification.model';
import {HttpErrors} from '@loopback/rest';

export class NotificationService {
  constructor(
    @inject('repositories.NotificationRepository')
    private notificationRepository: NotificationRepository,
  ) {}

  async createNotification(
    userId: number,
    title: string,
    message: string,
    type: string,
  ): Promise<Notification> {
    return this.notificationRepository.create({
      user_id: userId,
      title,
      message,
      type,
      is_read: false,
      created_at: new Date(),
    });
  }

  async getUserNotification(userId: number): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: {user_id: userId},
      order: ['created_at DESC'],
    });
  }

  async getNotificationById(userId: number, id: number): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: {
        id: id,
        user_id: userId,
      },
    });
    if (!notification) {
      throw new HttpErrors.NotFound('Notification not found');
    }
    return notification;
  }

  async markAsRead(userId: number, id: number): Promise<Notification> {
    const notification = await this.getNotificationById(userId, id);
    if (!notification) {
      throw new HttpErrors.NotFound('Notification not found');
    }
    await this.notificationRepository.updateById(id, {
      is_read: true,
    });
    return this.getNotificationById(userId, id);
  }

  async updateNotification(
    userId: number,
    id: number,
    data: Partial<Notification>,
  ): Promise<Notification> {
    await this.getNotificationById(userId, id);
    const updatedData: Partial<Notification> = {};

    if (data.title !== undefined) {
      updatedData.title = data.title;
    }
    if (data.message !== undefined) {
      updatedData.message = data.message;
    }

    if (data.type !== undefined) {
      updatedData.type = data.type;
    }

    if (data.is_read !== undefined) {
      updatedData.is_read = data.is_read;
    }

    await this.notificationRepository.updateById(id, updatedData);
    return this.getNotificationById(userId, id);
  }

  async deleteNotification(
    userId: number,
    notificationId: number,
  ): Promise<void> {
    await this.getNotificationById(userId, notificationId);

    await this.notificationRepository.deleteById(notificationId);
  }

  async countUserNotifications(userId: number): Promise<number> {
    const result = await this.notificationRepository.count({
      user_id: userId,
    });

    return result.count;
  }

  async countUnreadNotifications(userId: number): Promise<number> {
    const result = await this.notificationRepository.count({
      user_id: userId,
      is_read: false,
    });

    return result.count;
  }
}
