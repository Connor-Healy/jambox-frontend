import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';
import { TabsPage } from './layout/tabs/tabs.page';
import { AuthCallbackPage } from './pages/auth-callback/auth-callback.page';
import { CommentsPage } from './pages/comments/comments.page';
import { CreatePostPage } from './pages/create-post/create-post.page';
import { DiscoverPage } from './pages/discover/discover.page';
import { GroupChatPage } from './pages/group-chat/group-chat.page';
import { GroupChatsPage } from './pages/group-chats/group-chats.page';
import { HomePage } from './pages/home/home.page';
import { LoginPage } from './pages/login/login.page';
import { NotificationsPage } from './pages/notifications/notifications.page';
import { PrivateChatPage } from './pages/private-chat/private-chat.page';
import { PrivateChatsPage } from './pages/private-chats/private-chats.page';
import { ProfilePage } from './pages/profile/profile.page';
import { SearchPage } from './pages/search/search.page';
import { SettingsPage } from './pages/settings/settings.page';
import { SignUpPage } from './pages/sign-up/sign-up.page';
import { TaggedPostsPage } from './pages/tagged-posts/tagged-posts.page';
import { TagsPage } from './pages/tags/tags.page';
import { UserProfilePage } from './pages/user-profile/user-profile.page';

export const appRoutes: Routes = [
  {
    path: 'tabs',
    canActivate: [authGuard],
    component: TabsPage,
    children: [
      { path: 'home', component: HomePage },
      { path: 'discover', component: DiscoverPage },
      { path: 'notifications', component: NotificationsPage },
      { path: 'profile', component: ProfilePage },
      { path: 'settings', component: SettingsPage },
      { path: 'search', component: SearchPage },
      { path: 'chats', component: PrivateChatsPage },
      { path: 'chat/:id', component: PrivateChatPage },
      { path: 'group-chats', component: GroupChatsPage },
      { path: 'group-chat/:id', component: GroupChatPage },
      { path: 'tags', component: TagsPage },
      { path: 'tag/:tag', component: TaggedPostsPage },
      { path: 'user/:userId', component: UserProfilePage },
      { path: 'comments/:postId', component: CommentsPage },
      { path: 'create-post', component: CreatePostPage },
      { path: '', pathMatch: 'full', redirectTo: 'home' },
    ],
  },
  { path: 'login', component: LoginPage },
  { path: 'signUp', component: SignUpPage },
  { path: 'auth/callback', component: AuthCallbackPage },
  { path: '', pathMatch: 'full', redirectTo: '/tabs/home' },
  { path: '**', redirectTo: '/tabs/home' },
];
