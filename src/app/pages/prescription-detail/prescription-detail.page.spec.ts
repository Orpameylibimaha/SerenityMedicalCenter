import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrescriptionDetailPage } from './prescription-detail.page';

describe('PrescriptionDetailPage', () => {
  let component: PrescriptionDetailPage;
  let fixture: ComponentFixture<PrescriptionDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PrescriptionDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
