export interface IUser {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Date;
  lowerDisplayName: string;
  photoURL?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
  likes?: string[];
  blockedUsers?: string[];
}

export class User implements IUser {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Date;
  lowerDisplayName: string;
  photoURL?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
  likes?: string[];
  blockedUsers?: string[];

  constructor(
    uid: string,
    email: string,
    displayName: string,
    photoURL: string = '',
    bio: string = '',
    followers: string[] = [],
    following: string[] = [],
    likes: string[] = []
  ) {
    this.uid = uid;
    this.email = email;
    this.displayName = displayName;
    this.lowerDisplayName = displayName.toLowerCase();
    this.photoURL = photoURL;
    this.bio = bio;
    this.followers = followers;
    this.following = following;
    this.likes = likes;
    this.blockedUsers = [];
    this.createdAt = new Date();
  }
}
