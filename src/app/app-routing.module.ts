import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./pages/register/register.module').then(m => m.RegisterPageModule)
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctors-list',
    loadChildren: () => import('./pages/doctors-list/doctors-list.module').then( m => m.DoctorsListPageModule)
  },
  {
    path: 'rooms-list',
    loadChildren: () => import('./pages/rooms-list/rooms-list.module').then( m => m.RoomsListPageModule)
  },
  {
    path: 'room-detail',
    loadChildren: () => import('./pages/room-detail/room-detail.module').then( m => m.RoomDetailPageModule)
  },
  {
    path: 'prescriptions-list',
    loadChildren: () => import('./pages/prescriptions-list/prescriptions-list.module').then( m => m.PrescriptionsListPageModule)
  },
  {
    path: 'prescription-detail',
    loadChildren: () => import('./pages/prescription-detail/prescription-detail.module').then( m => m.PrescriptionDetailPageModule)
  },
  {
    path: 'medications-list',
    loadChildren: () => import('./pages/medications-list/medications-list.module').then( m => m.MedicationsListPageModule)
  },
  {
    path: 'appointment-booking',
    loadChildren: () => import('./pages/appointment-booking/appointment-booking.module').then( m => m.AppointmentBookingPageModule)
  },
  {
    path: 'medication-detail',
    loadChildren: () => import('./pages/medication-detail/medication-detail.module').then( m => m.MedicationDetailPageModule)
  },
  {
    path: 'tab4',
    loadChildren: () => import('./tab4/tab4.module').then( m => m.Tab4PageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
