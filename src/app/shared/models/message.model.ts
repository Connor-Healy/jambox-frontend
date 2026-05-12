export interface IMessage {
  id?: string;
  chatRoomID: string;
  createdAt: Date;
  message: string;
  senderID: string;
  senderName: string;
}

export class Message implements IMessage {
  id?: string;
  chatRoomID: string;
  createdAt: Date;
  message: string;
  senderID: string;
  senderName: string;

  constructor(
    chatRoomID: string,
    createdAt: Date,
    message: string,
    senderID: string,
    senderName: string
  ) {
    this.chatRoomID = chatRoomID;
    this.createdAt = createdAt;
    this.message = message;
    this.senderID = senderID;
    this.senderName = senderName;
  }
}
