export interface IGroupChatRoom {
  id?: string;
  members: string[];
  name: string;
  admin: string;
  lastMessage?: string;
  lastMessageTime?: Date;
}

export class GroupChat implements IGroupChatRoom {
  id?: string;
  members: string[];
  name: string;
  admin: string;
  lastMessage?: string;
  lastMessageTime?: Date;

  constructor(members: string[], name: string, admin: string) {
    this.members = members;
    this.name = name;
    this.admin = admin;
  }
}
