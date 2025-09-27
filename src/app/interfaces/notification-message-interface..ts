import { NotificationChannel } from '../enums/channel-enum';
export interface INotification {
  notificationMessageID:number;
  messageId: string;     // e.g., N001
  notificationSubject: string;       // e.g., "Password Reset"
  channel: NotificationChannel;
  body: string;          // HTML or text content
}