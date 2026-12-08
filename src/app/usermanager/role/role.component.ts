import { HttpClient } from '@angular/common/http';
import { Component, OnInit, ElementRef, OnDestroy, AfterViewInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { UserService } from '../../shared/user.service';
import { FormsModule } from '@angular/forms';
import { MenurolesComponent } from '../menuroles/menuroles.component';
import { MatDialog } from '@angular/material/dialog';
import { RoleaccessComponent } from '../roleaccess/roleaccess.component';
import { MatPaginator } from '@angular/material/paginator';
import { PageSizeItem, RowClassArgs } from '@progress/kendo-angular-grid';
import { NewroleComponent } from '../newrole/newrole.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { ReportrolesComponent } from '../reportroles/reportroles.component';
import Swal from 'sweetalert2';
import { from, of } from 'rxjs';
import { catchError, concatMap, map, toArray } from 'rxjs/operators';


declare var $: any;

@Component({
  selector: 'app-role-cmp',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.css']
})

export class RoleComponent implements OnInit {
  public data: any[];
  roleName = '';
  errorMessage = '';
  isValid = false;
  menuAdd: any;
  reportAdd : any;
  public isSystemAdministrator = false;
  public isDeletingRoles = false;
  public selectedRoleIds: string[] = [];
  public rowCallback = (context: RowClassArgs) => ({
    'selected-role-row': this.isRoleSelected(context.dataItem)
  });

  get selectedRoleCount(): number {
    return this.selectedRoleIds.length;
  }

  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(private service: UserService, public dialog: MatDialog,private spinner: NgxSpinnerService) {
  }

  public pageSize = 10;
  public pageSizes: Array<number | PageSizeItem> = [5, 10, 20, {
    text: 'All',
    value: 'all'
  }];

  public onPageChange(state: any): void {
    this.pageSize = state.take;
  }

  public ngOnInit() {
    this.loadUsers();
    this.service.getUserProfile().subscribe({
      next: res => {
        const roleId = Number(res['formData']['role']);
        this.isSystemAdministrator = roleId === 3;
      },
      error: error => {
        console.error('Failed to load user profile', error);
        this.isSystemAdministrator = false;
      }
    });
  }

  loadUsers() {
    this.spinner.show();
    this.service.roleUsersCount().subscribe(
      res => {
        this.data = res;
        const selectableRoleIds = new Set(
          this.data.filter(role => this.canDeleteRole(role)).map(role => String(role.roleID))
        );
        this.selectedRoleIds = this.selectedRoleIds.filter(roleId => selectableRoleIds.has(roleId));
        this.spinner.hide();
      },
      err => {
        console.log(err);
        this.spinner.hide();
      },
    );
  }

  validateControl() {

    if (this.roleName.trim() == '') {
      this.errorMessage = 'This field is mandatory.';
      this.isValid = false;
    }
    else {
      this.errorMessage = '';
      this.isValid = true;
    }

  }

  showNotification(from: any, align: any, message: any, title: any, type: string) {
    //const type = ['', 'info', 'success', 'warning', 'danger', 'rose', 'primary'];

    //const color = Math.floor((Math.random() * 6) + 1);

    $.notify({
      icon: 'notifications',
      title: title,
      message: message
    }, {
      type: type,
    delay: 1500,
timer: 1500,
      placement: {
        from: from,
        align: align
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

  addRole() {

    //roleName
    let body = this.roleName;
    this.service.addRole(body).subscribe(
      (res: any) => {
        this.showNotification('top', 'right', res.message, '', 'success');
        this.data.push({ role: this.roleName, users: 0 });
        this.data.sort((a, b) => (a.role > b.role) ? 1 : ((b.role > a.role) ? -1 : 0));
      },
      err => {
        this.showNotification('top', 'right', err.error.message, '', 'danger');
      }
    );
  }

  clickEdit(item: any) {
    this.menuAdd = item;
    const dialogRef = this.dialog.open(MenurolesComponent, {
      width: '60%',
      height: '60%',
      data: this.menuAdd,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The menu dialog was closed');
      this.loadUsers();
    });
  }

  clickReportAccess(item: any) {
    this.reportAdd = item;
    const dialogRef = this.dialog.open(ReportrolesComponent, {
      width: '60%',
      height: '60%',
      data: this.reportAdd,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The report dialog was closed');
      this.loadUsers();
    });
  }

  clickEditAccess(item: any) {
    this.menuAdd = item;
    const dialogRef = this.dialog.open(RoleaccessComponent, {
      width: '65%',
      height: '80%',
      data: item.roleID,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The menu dialog was closed');
      this.loadUsers();
    });
  }

  clickNewRole() {
    let obj={
      data:null,
      state:"add"
    }
    const dialogRef = this.dialog.open(NewroleComponent, {
      width: '60%',
      height: '70%',
      disableClose: true,
      data: obj
    });

    dialogRef.afterClosed().subscribe(result => {
      this.loadUsers();
    });
  }

  clickEditRole(data: any) {
    let obj={
      data:data,
      state:"edit"
    }
    const dialogRef = this.dialog.open(NewroleComponent, {
      width: '60%',
      height: '70%',
      disableClose: true,
      data: obj
    });

    dialogRef.afterClosed().subscribe(result => {
      this.loadUsers();
    });
  }

  canDeleteRole(item: any): boolean {
    return this.isSystemAdministrator && Number(item.users) === 0;
  }

  isRoleSelected(item: any): boolean {
    return this.selectedRoleIds.indexOf(String(item.roleID)) !== -1;
  }

  toggleRoleSelection(item: any): void {
    if (!this.canDeleteRole(item) || this.isDeletingRoles) {
      return;
    }

    const roleId = String(item.roleID);
    this.selectedRoleIds = this.isRoleSelected(item)
      ? this.selectedRoleIds.filter(selectedRoleId => selectedRoleId !== roleId)
      : [...this.selectedRoleIds, roleId];
  }

  deleteSelectedRoles(): void {
    const roles = (this.data || []).filter(
      role => this.isRoleSelected(role) && this.canDeleteRole(role)
    );
    if (!this.isSystemAdministrator || this.isDeletingRoles || roles.length === 0) {
      return;
    }

    const title = document.createElement('div');
    title.style.color = '#ffffff';
    title.style.fontWeight = '400';
    title.style.textAlign = 'left';
    title.textContent = roles.length === 1
      ? 'Are you sure you want to delete this role?'
      : 'Are you sure you want to delete these roles?';

    roles.forEach(role => {
      const roleName = document.createElement('span');
      roleName.style.display = 'block';
      roleName.style.color = '#ffeb3b';
      roleName.style.fontWeight = '600';
      roleName.style.marginTop = '4px';
      roleName.textContent = role.role;
      title.appendChild(roleName);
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
        this.deleteRoles(roles);
      } else {
        this.selectedRoleIds = [];
      }
    });
  }

  private deleteRoles(roles: any[]): void {
    this.isDeletingRoles = true;
    this.spinner.show();

    from(roles).pipe(
      concatMap(role => this.service.deleteRole(role.roleID).pipe(
        map(() => ({ role, succeeded: true })),
        catchError(error => {
          console.error(`Failed to delete role ${role.role}`, error);
          return of({ role, succeeded: false });
        })
      )),
      toArray()
    ).subscribe({
      next: results => {
        const deletedRoles = results.filter(result => result.succeeded);
        const failedRoles = results.filter(result => !result.succeeded);
        const deletedRoleIds = new Set(deletedRoles.map(result => String(result.role.roleID)));
        this.selectedRoleIds = this.selectedRoleIds.filter(roleId => !deletedRoleIds.has(roleId));
        this.isDeletingRoles = false;
        this.loadUsers();

        const failedNames = failedRoles.map(result => result.role.role).join(', ');
        const message = failedRoles.length === 0
          ? `${deletedRoles.length} role${deletedRoles.length === 1 ? '' : 's'} deleted successfully`
          : `${deletedRoles.length} deleted; failed to delete ${failedNames}`;
        this.showNotification('top', 'center', message, '', failedRoles.length ? 'danger' : 'success');
      },
      error: error => {
        this.isDeletingRoles = false;
        this.spinner.hide();
        console.error('Failed to process selected role deletions', error);
        this.showNotification('top', 'center', 'Unable to delete user roles.', '', 'danger');
      }
    });
  }

  clickDeleteRole(item: any): void {
    if (!this.isSystemAdministrator || this.isDeletingRoles || item.users > 0) {
      return;
    }

    const title = document.createElement('div');
    title.style.color = '#ffffff';
    title.style.fontWeight = '400';
    title.style.textAlign = 'left';
    title.textContent = 'Are you sure you want to delete this role?';

    const roleName = document.createElement('span');
    roleName.style.display = 'block';
    roleName.style.color = '#ffeb3b';
    roleName.style.fontWeight = '600';
    roleName.style.marginTop = '4px';
    roleName.textContent = item.role;
    title.appendChild(roleName);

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
        this.isDeletingRoles = true;
        this.spinner.show();
        this.service.deleteRole(item.roleID).subscribe({
          next: () => {
            this.isDeletingRoles = false;
            this.loadUsers();
            this.showNotification('top', 'center', 'Role deleted successfully', '', 'success');
          },
          error: error => {
            this.isDeletingRoles = false;
            this.spinner.hide();
            console.error('Failed to delete role', error);
            this.showNotification('top', 'center', 'Unable to delete user role.', '', 'danger');
          }
        });
      }
    });
  }
}