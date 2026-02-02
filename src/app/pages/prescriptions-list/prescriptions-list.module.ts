import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PrescriptionsListPageRoutingModule } from './prescriptions-list-routing.module';

import { PrescriptionsListPage } from './prescriptions-list.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PrescriptionsListPageRoutingModule
  ],
  declarations: [PrescriptionsListPage]
})
export class PrescriptionsListPageModule {}
