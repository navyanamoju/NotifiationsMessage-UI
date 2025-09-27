
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../src/env/environment';
import { INotification } from '../interfaces/notification-message-interface.';

@Injectable({
  providedIn: 'root',
})
export class NotificationMessageService {
 private apiUrl = `${environment.apiUrl}/NotificationsMessage`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getById(id: number): Observable<INotification> {
    return this.http.get<INotification>(`${this.apiUrl}/${id}`);
  }

  create(notification: INotification): Observable<Notification> {
    return this.http.post<Notification>(this.apiUrl, notification);
  }

  update(id: number, notification: INotification): Observable<Notification> {
    return this.http.put<Notification>(`${this.apiUrl}/${id}`, notification);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
