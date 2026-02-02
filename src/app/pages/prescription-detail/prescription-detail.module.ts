import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PrescriptionDetailPageRoutingModule } from './prescription-detail-routing.module';

import { PrescriptionDetailPage } from './prescription-detail.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PrescriptionDetailPageRoutingModule
  ],
  declarations: [PrescriptionDetailPage]
})
export class PrescriptionDetailPageModule {}
