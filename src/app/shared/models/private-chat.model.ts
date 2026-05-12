export interface IPrivateChatRoom {
  id?: string;
  members: string[];
  lastMessage?: string;
  lastMessageTime?: Date;
}

export class PrivateChat implements IPrivateChatRoom {
  id?: string;
  members: string[];
  lastMessage?: string;
  lastMessageTime?: Date;

  constructor(members: string[]) {
    this.members = members;
  }
}
