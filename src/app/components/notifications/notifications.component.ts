import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationMessageService } from '../../services/notifications.service';

import { INotification } from '../../interfaces/notification-message-interface.';
import { CommonModule } from '@angular/common';
import { NotificationChannel } from '../../enums/channel-enum';
import { Subscription } from 'rxjs';
import { HtmlEditorPredefinedToolbarItem } from 'devextreme/ui/html_editor';
import { ToolbarItem } from 'devextreme/ui/popup';



@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',

})
export class NotificationsComponent {
  subscription: Subscription = new Subscription;
  notifications: INotification[] = [];
  notificationForm!: FormGroup;
  selectedNotification!: INotification | null;
  channelOptions: string[] | undefined;
  notificationChannel=NotificationChannel;
  toastVisible = false;
  toastMessage = '';
  IsmessageIdVisible=true;
  selectedRowKeys:number[]=[]

toolbarOptions: (HtmlEditorPredefinedToolbarItem | ToolbarItem)[] = [
  'undo', 'redo', 'separator',
  'bold', 'italic', 'underline', 'strike', 'separator',
  'font', 'size', 'separator',
  'color', 'background', 'separator',
  'alignLeft', 'alignCenter', 'alignRight', 'alignJustify'
];

  showToast(message: string) {
    this.toastMessage = message;
    this.toastVisible = true;
  }

constructor(private fb: FormBuilder, private notificationService: NotificationMessageService) {}

  ngOnInit(): void {
    this.channelOptions = Object.values(this.notificationChannel);
    this.loadNotifications();

    this.notificationForm = this.fb.group({
      messageId:[''],
      notificationSubject: ['', Validators.required],
      notificationBody: ['', Validators.required],
      notificationChannel: ['', Validators.required],
      notificationFooter: [''],
      noOfTimesToRepeat:0,
      repeatNotification:[''],
      NotificationHeading:[''],
      notificationMessageID:0
      
    });
  }

  onAdd(){
    this.selectedNotification=null;
     this.notificationForm.reset({
    notificationMessageID: 0,
    notificationChannel: 'Email', // set default values if needed
    NotificationHeading: '',
    notificationSubject: '',
    notificationBody: '',
    notificationFooter: '',
    repeatEvery: null,
    noOfTimesToRepeat: null,
    repeatNotification: '',
    useDocumentTemplate: '',
    documentTemplateID: null
  });
    this.IsmessageIdVisible=false
    
  }


  loadNotifications(): void {
  this.notificationService.getAll().subscribe({
    next: (data) => {
      this.notifications = data;

      // Auto-select first notification if available
      if (this.notifications.length > 0) {
          this.IsmessageIdVisible=true;
        const first = this.notifications[0];
        this.selectedNotification = first;
        console.log(first.messageId)
        this.selectedRowKeys = [first.notificationMessageID]; // highlight first row
        this.patchForm(first);
      } else {
        this.selectedNotification = null;
        this.IsmessageIdVisible=false;
        this.selectedRowKeys = [];
        this.notificationForm.reset();
      }
    },
    error: (err) => {
      console.error('Failed to load notifications:', err);
      this.notifications = [];
    }
  });
}

patchForm(notification: any) {
  this.notificationForm.patchValue({
    notificationMessageID: notification.notificationMessageID,
    notificationChannel: notification.notificationChannel,
    notificationHeading: notification.notificationHeading,
    notificationSubject: notification.notificationSubject,
    notificationBody: notification.notificationBody,
    notificationFooter: notification.notificationFooter,
    repeatEvery: notification.repeatEvery,
    noOfTimesToRepeat: notification.noOfTimesToRepeat,
    repeatNotification: notification.repeatNotification,
    useDocumentTemplate: notification.useDocumentTemplate,
    documentTemplateID: notification.documentTemplateID,
    messageId:notification.messageId
  });
  console.log(this.notificationForm.value)
}

  onSelect(notification: INotification): void {
    this.IsmessageIdVisible=true
    this.selectedNotification = notification;
     this.selectedRowKeys = [notification.notificationMessageID]
    console.log(this.selectedNotification)
    this.notificationForm.patchValue(notification);
  }

  onSubmit(): void {
    if (this.selectedNotification) {
      // update
      this.notificationForm.value.notificationMessageID=this.selectedNotification.notificationMessageID
      console.log(this.notificationForm.value)

      this.subscription = this.notificationService.update(
      this.selectedNotification.notificationMessageID!,
      this.notificationForm.value
    ).subscribe({
      next: () => {
        this.loadNotifications();
        this.showToast('Notification updated successfully!');
      },
      error: (err) => {
        console.error('Update failed:', err);
        this.showToast('Failed to update notification!');
      }
    });
    } else {
      console.log(this.notificationForm.value)
      // create
      const createData = { ...this.notificationForm.value }; // clone form value
      delete createData.messageID;
      this.notificationService.create(createData)
        .subscribe(() => {
          this.loadNotifications();
         this.showToast('Notification Message added successfully!');
        }
      );
    }
    this.notificationForm.reset();
    this.selectedNotification = null;
  }

  onDelete(id: number): void {
     // Show confirm dialog
  const confirmed = confirm('Are you sure you want to delete this notification?');
  if (!confirmed) return;

  // Call delete API
  this.notificationService.delete(id).subscribe({
    next: () => {
      this.loadNotifications(); 
      this.selectedNotification = null; 
      this.showToast('Notification deleted successfully!'); 
    },
    error: (err) => {
      console.error('Delete failed:', err);
      this.showToast('Failed to delete notification!'); 
    }
  });
  }

  onRepeatToggle(e: any) {
  this.notificationForm.get('repeatNotification')?.setValue(e.value ? 'Yes' : 'No');
}
ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
