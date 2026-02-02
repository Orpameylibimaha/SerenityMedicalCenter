import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MedicationsListPageRoutingModule } from './medications-list-routing.module';

import { MedicationsListPage } from './medications-list.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MedicationsListPageRoutingModule
  ],
  declarations: [MedicationsListPage]
})
export class MedicationsListPageModule {}
