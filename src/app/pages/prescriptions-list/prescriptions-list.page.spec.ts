import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrescriptionsListPage } from './prescriptions-list.page';

describe('PrescriptionsListPage', () => {
  let component: PrescriptionsListPage;
  let fixture: ComponentFixture<PrescriptionsListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PrescriptionsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
