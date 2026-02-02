import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PrescriptionDetailPage } from './prescription-detail.page';

const routes: Routes = [
  {
    path: '',
    component: PrescriptionDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PrescriptionDetailPageRoutingModule {}
