import { Component, Inject, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { FormbuilderService } from '../shared/formbuilder.service';
import { NgxSpinner, NgxSpinnerService } from 'ngx-spinner';
import { AddFormComponent } from './add-form/add-form.component';
import { HttpClient, JsonpClientBackend } from '@angular/common/http';
import { UserService } from '../shared/user.service';
import { HierarchyManagementService } from '../hierarchy-management.service';
import { TreediagramService } from '../treediagram.service';
import { toInteger } from '@ng-bootstrap/ng-bootstrap/util/util';
import { forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
declare var $: any;

export interface FormData {
  name: string;
  description: string;
}

export interface nodeData{
  captureID:number;
  completedForms:number;
  levelID:number;
  nodeID:number;
  nodeName:string;
  nodeParentD:number | null;
  roleID:number;
  totalCaptured:number;
  totalForms:number;
  nonFacilityCaptured:number;
  periodStatus:number;
  provinceCaptureID:number;
  provinceNonFacilityCapturedID:number;
}

@Component({
  selector: 'app-form-capture',
  templateUrl: './form-capture.component.html',
  styleUrls: ['./form-capture.component.css']
})

export class FormCaptureComponent implements OnInit {

  constructor(public treeService: TreediagramService, public dialog: MatDialog, private route: Router, private service: FormbuilderService, private spinner: NgxSpinnerService, private userService: UserService) { }

  public formData: any = [{ "formID": 0, "formName": "" }];

  public formList: any = [];

  public userDetail: any;

  public data: nodeData[];
  formIDNo: any;
  userLocation:any;
  userLocationLevel:any;
  PeriodStatus:any;
  NonFacilityCaptured:any;
  formIDTest: any;
  ProvinceCaptureID:any;
  ProvinceNonFacilityCapturedID:any;
  ngOnInit(): void {
    this.spinner.show();
    //this.getFormID();
    this.userService.getUserProfile().subscribe(
      res => {
        this.userDetail = res;
        this.getFormID();
        this.refreshFormsList();
        this.refreshLocationList();
        
      },
      err => {
        console.log(err);
        this. getFormID();
        this.refreshFormsList();
       
      }
    );
  }

  addForm(dataItem:any) {
    console.log("dataItem: "+dataItem);
   // alert(JSON.stringify(dataItem));
    if(dataItem.captureID==0){
      this.spinner.show();
      let formCaptureData = {
        formCaptureID: 0,
        formName: '',
        formID: 6,
        step: "string",
        sentBy: this.userDetail.formData.userID,
        dateSent: "string",
        timeSent: "string",
        displayableOne: "",
        displayableTwo: "",
        geography: dataItem.nodeID,
        stage: "string",
        formTemplateName: "string"
      }
      this.service.addCapturedForms(formCaptureData).subscribe(res => {
        let myObj = {
          formID: 6,
          formName: JSON.parse(res).formName,
          formCaptureID: JSON.parse(res).formCaptureID,
          state: 'add',
          roleID:dataItem.roleID,
          view:'readwrite'
        };
        this.spinner.hide();
        // this.showNotification('top', 'center', 'Form created successfully', '', 'success');
        localStorage.setItem('formCaptureDetails', JSON.stringify(myObj));
        localStorage.setItem('tabIndex', '0');
        const dialogRef = this.dialog.open(AddFormComponent, {
          width: '85%',
          height: '85%',
          disableClose: true
        });
        this.formData.formName = "";
        dialogRef.afterClosed().subscribe(result => {
          console.log('The dialog was closed');
          this.refreshFormsList();
          this.refreshLocationList();
        });
      });
    }
    else{
      let formCaptureObj = {
        formID: 6,
        formName: 'ProvincialIndicators',
        formCaptureID: dataItem.captureID,
        state: 'edit',
        roleID:dataItem.roleID,
        view:'readwrite'
      };
      localStorage.setItem('formCaptureDetails', JSON.stringify(formCaptureObj));
      localStorage.setItem('tabIndex', '0');
      const dialogRef = this.dialog.open(AddFormComponent, {
        width: '85%',
        height: '85%',
        disableClose: true
      });
      dialogRef.afterClosed().subscribe(result => {
        this.refreshFormsList();
        this.refreshLocationList();
        this.formList.filterPredicate = function (data, filter: string): boolean {
          return data.formName.toLowerCase().includes(filter);
        };
      });
    }
  }

 addProviceForm(dataItem:any){
  console.log("dataItem: "+dataItem);
  if(dataItem.provinceCaptureID==0){
    this.spinner.show();
    let formCaptureData = {
      formCaptureID: 0,
      formName: '',
      formID: this.formIDNo,//6,
      step: "string",
      sentBy: this.userDetail.formData.userID,
      dateSent: "string",
      timeSent: "string",
      displayableOne: "",
      displayableTwo: "",
      geography: dataItem.nodeID,
      stage: "string",
      formTemplateName: "string"
    }
    console.log("FormID: " +this.formIDNo);
    this.service.addCapturedForms(formCaptureData).subscribe(res => {
      let myObj = {
        formID: this.formIDNo,//6,
        formName: JSON.parse(res).formName,//.replace('/[0-9]/g',''),
        formCaptureID: JSON.parse(res).formCaptureID,
        state: 'add',
        roleID:dataItem.roleID,
        view:'readwrite'
      };
      console.log('myobj: '+myObj);
      this.spinner.hide();
      // this.showNotification('top', 'center', 'Form created successfully', '', 'success');
      localStorage.setItem('formCaptureDetails', JSON.stringify(myObj));
      localStorage.setItem('formNames', JSON.parse(res).formName);
      localStorage.setItem('tabIndex', '0');
      const dialogRef = this.dialog.open(AddFormComponent, {
        width: '85%',
        height: '85%',
        disableClose: true
      });
      this.formData.formName = "";
      dialogRef.afterClosed().subscribe(result => {
        console.log('The dialog was closed');
        this.refreshFormsList();
        this.refreshLocationList();
      });
    });
  }
  else{
   // var fromNameZ = localStorage.getItem('formNames')
  
    let formCaptureObj = {
      formID: this.formIDNo,//6,
      formName: localStorage.getItem('formNames'), //fromNameZ.replace('/[0-9]/g',''),//'ProvincialIndicators',
      formCaptureID: dataItem.provinceCaptureID,
      state: 'edit',
      roleID:dataItem.roleID,
      view:'readwrite'
    };
    localStorage.setItem('formCaptureDetails', JSON.stringify(formCaptureObj));
    localStorage.setItem('tabIndex', '0');
    const dialogRef = this.dialog.open(AddFormComponent, {
      width: '85%',
      height: '85%',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      this.refreshFormsList();
      this.refreshLocationList();
      this.formList.filterPredicate = function (data, filter: string): boolean {
        return data.formName.toLowerCase().includes(filter);
      };
    });
  }
 }

  refreshFormsList() {
    this.spinner.show();
    this.service.getPublishedListOfForms().subscribe(data => {
      let allPublishedForms = data;
      //this.formList = data;
      let formsLinkedToUser = [];
      let userRoleID = this.userDetail.formData.role;
      allPublishedForms.forEach(form => {
        this.userService.getFormsRole(userRoleID).subscribe(formRole => {
          formRole.forEach(role => {
            if (role.id === form.formID && role.capture == true) {
              formsLinkedToUser.push(form);
            }
          });
        });
      });
      this.formList = formsLinkedToUser;
      this.spinner.hide();
    });
  }
  getFormID(){
    this.service.getFormIDProvince(this.userDetail.formData.provinceID).subscribe(forms => {
      this.formIDNo = forms;
      });
  }
  
  refreshLocationList() {
      this.service.GetUserLocationHierachy(this.userDetail.formData.userID).subscribe(location => {
        let levelID:any=[];
        this.spinner.show();
        this.userLocation=location;
          this.service.getFormCaptureCountPerLocation(location,this.userDetail.formData.userID).subscribe(result => {
            this.getRolesWithAvailableCaptureForms(result).subscribe(availableRoleIDs => {
              this.data = result;
              this.setTotalCapturedByLocation(result, availableRoleIDs);
              console.log(this.data);
              if(this.data.length>0){
                this.userLocationLevel=this.data[0].levelID;
                this.PeriodStatus=this.data[0].periodStatus;
                this.NonFacilityCaptured=this.data[0].nonFacilityCaptured;
              }
              this.spinner.hide();
            }, err => {
              console.error('Unable to load forms available for location roles.', err);
              this.spinner.hide();
            });
          }, err => {
            console.error('Unable to load form capture counts by location.', err);
            this.spinner.hide();
          });
      }, err => {
        console.error('Unable to load the user location hierarchy.', err);
        this.spinner.hide();
      });
  }

  private setTotalCapturedByLocation(data: nodeData[], availableRoleIDs: Set<number>): void {
    const nodesByID = new Map(data.map(node => [node.nodeID, node]));
    data.forEach(node => {
      node.totalCaptured = 0;
      node.totalForms = 0;
    });

    data.filter(node => node.levelID === 4264 || node.nodeParentD != null).forEach(formNode => {
      let currentNode: nodeData | undefined = formNode;
      const visited = new Set<number>();

      while (currentNode && !visited.has(currentNode.nodeID)) {
        visited.add(currentNode.nodeID);
        currentNode.totalForms += 1;
        currentNode = nodesByID.get(currentNode.nodeParentD);
      }
    });

    this.getCountedFormNodes(data, availableRoleIDs).filter(node => this.isFormCaptured(node)).forEach(formNode => {
      let currentNode: nodeData | undefined = formNode;
      const visited = new Set<number>();

      while (currentNode && !visited.has(currentNode.nodeID)) {
        visited.add(currentNode.nodeID);
        currentNode.totalCaptured += 1;
        currentNode = nodesByID.get(currentNode.nodeParentD);
      }
    });
  }

  private getCountedFormNodes(data: nodeData[], availableRoleIDs: Set<number>): nodeData[] {
    return data.filter(node => this.hasAvailableCaptureForm(node, availableRoleIDs));
  }

  private hasAvailableCaptureForm(node: nodeData, availableRoleIDs: Set<number>): boolean {
    return availableRoleIDs.has(Number(node.roleID))
      && (node.levelID === 4261 || node.levelID === 4262 || node.levelID === 4263 || node.levelID === 4264);
  }

  private getRolesWithAvailableCaptureForms(data: nodeData[]): Observable<Set<number>> {
    const roleIDs = Array.from(new Set(
      data.map(node => Number(node.roleID)).filter(roleID => roleID > 0)
    ));
    const requests = [
      this.service.getPublishedListOfForms(),
      ...roleIDs.map(roleID => this.userService.getFormsRole(roleID))
    ];

    return forkJoin(requests).pipe(map((results: any[]) => {
      const publishedFormIDs = new Set<number>(
        results[0].map((form: any) => Number(form.formID))
      );
      const availableRoleIDs = new Set<number>();

      roleIDs.forEach((roleID, index) => {
        const roleForms = results[index + 1];
        if (roleForms.some((formRole: any) =>
          formRole.capture === true && publishedFormIDs.has(Number(formRole.id))
        )) {
          availableRoleIDs.add(roleID);
        }
      });

      return availableRoleIDs;
    }));
  }

  private isFormCaptured(node: nodeData): boolean {
    const captureID = node.levelID === 4261 ? node.provinceCaptureID : node.captureID;
    return captureID > 0;
  }

  showNotification(from: any, align: any, message: any, title: any, type: string) {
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
}