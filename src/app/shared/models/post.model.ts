export interface IPost {
  id?: string;
  userID: string;
  songId: string;
  artistName: string;
  songName: string;
  albumArt: string;
  caption: string;
  createdAt: Date;
  externalUri: string;
  previewUrl: string;
  postType: string;
  commentCounter: number;
  likeCounter: number;
  tags?: string[];
}

export class Post implements IPost {
  id?: string;
  userID: string;
  songId: string;
  artistName: string;
  songName: string;
  albumArt: string;
  caption: string;
  createdAt: Date;
  externalUri: string;
  previewUrl: string;
  postType: string;
  commentCounter: number;
  likeCounter: number;
  tags?: string[];

  constructor(
    userID: string,
    songId: string,
    artistName: string,
    songName: string,
    albumArt: string,
    caption: string,
    externalUri: string,
    previewUrl: string,
    postType: string,
    commentCounter: number,
    likeCounter: number,
    tags?: string[]
  ) {
    this.userID = userID;
    this.songId = songId;
    this.artistName = artistName;
    this.songName = songName;
    this.albumArt = albumArt;
    this.caption = caption;
    this.createdAt = new Date();
    this.externalUri = externalUri;
    this.previewUrl = previewUrl;
    this.postType = postType;
    this.commentCounter = commentCounter;
    this.likeCounter = likeCounter;
    this.tags = tags || [];
  }
}
