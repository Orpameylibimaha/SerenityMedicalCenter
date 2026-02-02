import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        loadChildren: () => import('../tab1/tab1.module').then(m => m.Tab1PageModule)
      },
      {
        path: 'tab2',
        children: [
          {
            path: '',
            loadChildren: () => import('../tab2/tab2.module').then(m => m.Tab2PageModule)
          },
          {
            path: 'detail/:id',
            loadChildren: () => import('../pages/patient-detail/patient-detail.module').then(m => m.PatientDetailPageModule)
          },
          {
            path: 'add',
            loadChildren: () => import('../pages/patient-form/patient-form.module').then(m => m.PatientFormPageModule)
          },
          {
            path: 'edit/:id',
            loadChildren: () => import('../pages/patient-form/patient-form.module').then(m => m.PatientFormPageModule)
          }
        ]
      },
      {
        path: 'tab3',
        children: [
          {
            path: '',
            loadChildren: () => import('../tab3/tab3.module').then(m => m.Tab3PageModule)
          },
          {
            path: 'doctors',
            loadChildren: () => import('../pages/doctors-list/doctors-list.module').then(m => m.DoctorsListPageModule)
          },
          {
            path: 'doctors/detail/:id',
            loadChildren: () => import('../pages/doctor-detail/doctor-detail.module').then(m => m.DoctorDetailPageModule)
          },
          {
            path: 'doctors/detail/:id/booking',
            loadChildren: () => import('../pages/appointment-booking/appointment-booking.module').then(m => m.AppointmentBookingPageModule)
          },
          {
            path: 'rooms',
            loadChildren: () => import('../pages/rooms-list/rooms-list.module').then(m => m.RoomsListPageModule)
          },
          {
            path: 'rooms/detail/:id',
            loadChildren: () => import('../pages/room-detail/room-detail.module').then(m => m.RoomDetailPageModule)
          },
          {
            path: 'prescriptions',
            loadChildren: () => import('../pages/prescriptions-list/prescriptions-list.module').then(m => m.PrescriptionsListPageModule)
          },
          {
            path: 'prescriptions/detail/:id',
            loadChildren: () => import('../pages/prescription-detail/prescription-detail.module').then(m => m.PrescriptionDetailPageModule)
          },
          {
            path: 'medications',
            loadChildren: () => import('../pages/medications-list/medications-list.module').then(m => m.MedicationsListPageModule)
          },
          {
            path: 'medications/detail/:id',
            loadChildren: () => import('../pages/medication-detail/medication-detail.module').then(m => m.MedicationDetailPageModule)
          }
        ]
      },
      {
        path: 'tab4',
        loadChildren: () => import('../tab4/tab4.module').then(m => m.Tab4PageModule)
      },
      {
        path: '',
        redirectTo: 'tab1',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class TabsPageRoutingModule { }
