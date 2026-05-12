export interface INotification {
  id?: string;
  userId: string;
  body: string;
  createdAt: Date;
  type: string;
  read: boolean;
  chatRoomID?: string;
}
