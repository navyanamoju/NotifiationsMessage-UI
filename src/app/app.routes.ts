import { Routes } from '@angular/router';
import { NotificationsComponent } from './components/notifications/notifications.component';



export const routes: Routes = [
  { path: '', redirectTo: '/notifications', pathMatch: 'full' },
  { path: '**', component: NotificationsComponent }
];
