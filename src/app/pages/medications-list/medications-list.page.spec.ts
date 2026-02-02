import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MedicationsListPage } from './medications-list.page';

describe('MedicationsListPage', () => {
  let component: MedicationsListPage;
  let fixture: ComponentFixture<MedicationsListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MedicationsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
