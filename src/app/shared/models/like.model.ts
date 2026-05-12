export interface ILike {
  id?: string;
  postId: string;
  userID: string;
}

export class Like implements ILike {
  id?: string;
  postId: string;
  userID: string;

  constructor(postId: string, userID: string) {
    this.postId = postId;
    this.userID = userID;
  }
}
