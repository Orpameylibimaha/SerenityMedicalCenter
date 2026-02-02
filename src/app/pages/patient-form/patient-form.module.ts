import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { PatientFormPageRoutingModule } from './patient-form-routing.module';
import { PatientFormPage } from './patient-form.page';

@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        IonicModule,
        PatientFormPageRoutingModule
    ],
    declarations: [PatientFormPage]
})
export class PatientFormPageModule { }
