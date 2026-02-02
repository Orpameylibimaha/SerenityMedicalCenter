import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MedicationsListPage } from './medications-list.page';

const routes: Routes = [
  {
    path: '',
    component: MedicationsListPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MedicationsListPageRoutingModule {}
