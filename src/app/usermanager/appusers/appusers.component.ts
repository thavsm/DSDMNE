import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from 'src/app/shared/user.service';
import { __assign } from 'tslib';
import { User } from 'src/app/shared/user.model'
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UserProfileComponent } from 'src/app/userprofile/userprofile.component';
import {MatTableModule} from '@angular/material/table';
import Swal from 'sweetalert2';
import { from, of } from 'rxjs';
import { catchError, concatMap, map, toArray } from 'rxjs/operators';
import { RowClassArgs } from '@progress/kendo-angular-grid';

							 
					  
					  
					   
 

declare var $: any;


@Component({
  selector: 'app-appusers',
  templateUrl: './appusers.component.html',
  styleUrls: ['./appusers.component.css']
})
export class AppusersComponent implements OnInit {

							  
					
			 
				

  constructor(public service: UserService, public dialog: MatDialog) { }

  
  formAdd: any;
  public displayedColumns = ['userName', 'email', 'province','role', 'update' ];
  //public userList = new MatTableDataSource<any>();
  public userList: any[];
  public isSystemAdministrator = false;
  public selectedKeys: string[] = [];
  public isDeletingUsers = false;
  public rowCallback = (context: RowClassArgs) => ({
    'selected-user-row': this.selectedKeys.indexOf(context.dataItem.email) !== -1
  });

  get selectedUserCount(): number {
    return this.selectedKeys.length;
  }

  @ViewChild(MatPaginator) paginator: MatPaginator;

  ngAfterViewInit() {
    //this.userList.paginator = this.paginator;
  }


  ngOnInit(): void {
    console.log('before');
    this.service.getUsers(); 
		this.refreshUsers();				
    this.service.getUserProfile().subscribe(res => {
      const roleId = Number(res['formData']['role']);
      this.isSystemAdministrator = roleId === 3;
    });
  }

  clickEdit(item: any) {    
    this.formAdd = item;
    let obj = {ParentName:'Users',data:this.formAdd};
    const dialogRef = this.dialog.open(UserProfileComponent 
    , {
      width: '50%',
      height: '75%',
      data: obj,
      disableClose:false
    });

    dialogRef.afterClosed().subscribe(result => {
		this.refreshUsers();				  
      console.log('The dialog was closed');      
    });
  }
   
	refreshUsers(){
    this.service.getAllUsers().subscribe(data => {
          this.userList = data.filter((value, index, self) =>
              self.findIndex(item => item.fullName === value.fullName && item.email === value.email && item.provinceName === value.provinceName && item.districtID === value.districtID && item.roleName === value.roleName) === index
          );
          const currentEmails = new Set(this.userList.map(user => user.email).filter(email => !!email));
          this.selectedKeys = this.selectedKeys.filter(email => currentEmails.has(email));
    });
  }	

  // Delete selected users after confirmation
  deleteSelectedUsers(): void {
    const users = (this.userList || []).filter(user => this.selectedKeys.indexOf(user.email) !== -1);
    if (!this.isSystemAdministrator || this.isDeletingUsers || users.length === 0) {
      return;
    }

    const title = document.createElement('div');
    title.style.color = '#ffffff';
    title.style.fontWeight = '400';
    title.style.textAlign = 'left';
    title.textContent = 'Are you sure you want to delete these users?';

    users.forEach(user => {
      const userName = document.createElement('span');
      userName.style.display = 'block';
      userName.style.color = '#ffeb3b';
      userName.style.fontWeight = '600';
      userName.style.marginTop = '4px';
      userName.textContent = user.email ? `${user.fullName} (${user.email})` : user.fullName;
      title.appendChild(userName);
    });

    Swal.fire({
      title,
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      toast: true,
      position: 'top',
      allowOutsideClick: false,
      confirmButtonColor: '#000000',
      cancelButtonColor: '#000000',
      background: '#CA0B00'
    }).then(result => {
      if (result.value) {
        this.deleteUsers(users);
      } else {
        this.selectedKeys = [];
      }
    });
  }

  private deleteUsers(users: any[]): void {
    this.isDeletingUsers = true;

    from(users).pipe(
      concatMap(user => this.service.deleteUserByEmail(user.email).pipe(
        map(() => ({ user, succeeded: true })),
        catchError(error => {
          console.error(`Failed to delete user ${user.email}`, error);
          return of({ user, succeeded: false });
        })
      )),
      toArray()
    ).subscribe({
      next: results => {
        const deletedUsers = results.filter(result => result.succeeded);
        const failedUsers = results.filter(result => !result.succeeded);
        const deletedEmails = new Set(deletedUsers.map(result => result.user.email));
        this.selectedKeys = this.selectedKeys.filter(email => !deletedEmails.has(email));
        this.isDeletingUsers = false;
        this.refreshUsers();

        const failedNames = failedUsers.map(result => result.user.fullName).join(', ');
        const message = failedUsers.length === 0
          ? `${deletedUsers.length} user${deletedUsers.length === 1 ? '' : 's'} deleted successfully`
          : `${deletedUsers.length} deleted; failed to delete ${failedNames}`;
        this.showNotification('top', 'center', message, '', failedUsers.length ? 'danger' : 'success');
      },
      error: error => {
        this.isDeletingUsers = false;
        console.error('Failed to process selected user deletions', error);
        this.showNotification('top', 'center', 'Failed to delete selected users.', '', 'danger');
      }
    });
  }

  clickDelete(item: any): void {
    const title = document.createElement('div');
    title.style.color = '#ffffff';
    title.style.fontWeight = '400';
    title.style.textAlign = 'left';
    title.textContent = 'Are you sure you want to delete this user?';

    const userName = document.createElement('span');
    userName.style.display = 'block';
    userName.style.color = '#ffeb3b';
    userName.style.fontWeight = '600';
    userName.style.marginTop = '4px';
    userName.textContent = item.fullName;
    title.appendChild(userName);

    Swal.fire({
      title,
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
        toast: true,
        position: 'top',
        allowOutsideClick: false,
        confirmButtonColor: '#000000',
        cancelButtonColor: '#000000',
        background: '#CA0B00'
      }).then(result => {
        if (result.value) {
          this.service.deleteUserByEmail(item.email).subscribe({
            next: () => {
              this.refreshUsers();
              this.showNotification('top', 'center', 'User deleted successfully', '', 'success');
            },
            error: error => {
              console.error('Failed to delete user', error);
              this.showNotification('top','center','Failed to delete user.','','danger');
            }
          });
        }
      });
  }

  showNotification(from: any, align: any, message: any, title: any, type: string): void {
    $.notify({
      icon: 'notifications',
      title,
      message
    }, {
      type,
      delay: 1500,
      timer: 1500,
      placement: {
        from,
        align
      },
      template: '<div data-notify="container" class="col-xs-11 col-sm-3 alert alert-{0}" role="alert">' +
        '<button mat-raised-button type="button" aria-hidden="true" class="close" data-notify="dismiss">  <i class="material-icons">close</i></button>' +
        '<i class="material-icons" data-notify="icon">notifications</i> ' +
        '<span data-notify="title">{1}</span> ' +
        '<span data-notify="message">{2}</span>' +
        '<div class="progress" data-notify="progressbar">' +
          '<div class="progress-bar progress-bar-{0}" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" style="width: 0%;"></div>' +
        '</div>' +
        '<a href="{3}" target="{4}" data-notify="url"></a>' +
      '</div>'
    });
  }

  //public doFilter = (event: any) => {
   // this.userList.filter = event.target.value.trim();
														 
																																														  
		  
	   
 // }

}
