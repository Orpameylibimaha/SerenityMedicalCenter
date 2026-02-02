import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MedicationsService, Medication } from '../../services/medications.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-medications-list',
  templateUrl: './medications-list.page.html',
  styleUrls: ['./medications-list.page.scss'],
  standalone: false
})
export class MedicationsListPage implements OnInit {
  medications: Medication[] = [];
  filteredMedications: Medication[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';
  loading: boolean = true;

  constructor(
    private router: Router,
    private medicationsService: MedicationsService,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.refresh();
  }

  async loadData() {
    this.loading = true;
    try {
      // Load categories
      this.categories = await this.medicationsService.getCategories().toPromise() || [];

      // Load medications
      this.medications = await this.medicationsService.getMedications().toPromise() || [];
      this.filteredMedications = [...this.medications];
    } catch (error) {
      console.error('Error loading medications:', error);
      this.showToast('Gagal memuat katalog obat', 'danger');
    } finally {
      this.loading = false;
    }
  }

  onSearch() {
    this.applyFilters();
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.medications];

    // Filter by search term
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(med =>
        med.name.toLowerCase().includes(term) ||
        med.generic_name?.toLowerCase().includes(term) ||
        med.category?.toLowerCase().includes(term)
      );
    }

    // Filter by category
    if (this.selectedCategory && this.selectedCategory !== '') {
      filtered = filtered.filter(med => med.category === this.selectedCategory);
    }

    this.filteredMedications = filtered;
  }

  async refresh() {
    await this.loadData();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  async showToast(message: string, color: string = 'dark') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }

  goToDetail(medication: Medication) {
    this.router.navigate(['/tabs/tab3/medications/detail', medication.id]);
  }
}
