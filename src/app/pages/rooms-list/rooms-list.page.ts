import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RoomsService, Room, RoomCategory } from '../../services/rooms.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-rooms-list',
  templateUrl: './rooms-list.page.html',
  styleUrls: ['./rooms-list.page.scss'],
  standalone: false
})
export class RoomsListPage implements OnInit {
  rooms: Room[] = [];
  filteredRooms: Room[] = [];
  categories: RoomCategory[] = [];
  selectedCategory: number | null = null;
  loading: boolean = true;

  constructor(
    private roomsService: RoomsService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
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
      this.categories = await this.roomsService.getCategories().toPromise() || [];

      // Load rooms
      this.rooms = await this.roomsService.getRooms().toPromise() || [];
      this.filteredRooms = [...this.rooms];
    } catch (error) {
      console.error('Error loading rooms:', error);
      this.showToast('Gagal memuat data kamar', 'danger');
    } finally {
      this.loading = false;
    }
  }

  filterByCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;

    if (categoryId === null) {
      this.filteredRooms = [...this.rooms];
    } else {
      this.filteredRooms = this.rooms.filter(room => room.category_id === categoryId);
    }
  }

  viewRoomDetail(roomId: number) {
    this.router.navigate(['/tabs/tab3/rooms/detail', roomId]);
  }

  async bookRoom(event: Event, room: Room) {
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: 'Booking Kamar',
      message: `Apakah Anda ingin booking kamar ${room.room_number}?`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Ya, Booking',
          handler: () => {
            this.showToast('Fitur booking akan segera tersedia', 'primary');
          }
        }
      ]
    });

    await alert.present();
  }

  async refresh() {
    await this.loadData();
  }

  getTotalRooms(): number {
    return this.filteredRooms.length;
  }

  getAvailableRooms(): number {
    return this.filteredRooms.filter(r => r.status === 'available').length;
  }

  getOccupiedRooms(): number {
    return this.filteredRooms.filter(r => r.status === 'occupied').length;
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'available': 'Tersedia',
      'occupied': 'Terisi',
      'maintenance': 'Maintenance'
    };
    return labels[status] || status;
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

}
