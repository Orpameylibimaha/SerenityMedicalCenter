import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PrescriptionsListPage } from './prescriptions-list.page';

const routes: Routes = [
  {
    path: '',
    component: PrescriptionsListPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PrescriptionsListPageRoutingModule {}
