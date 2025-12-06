import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent, FooterComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'personal';
  
  personalForm: FormGroup;
  settingsForm: FormGroup;
  passwordForm: FormGroup;
  
  loading = false;
  successMessage = '';

  constructor(
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.personalForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['']
    });

    this.settingsForm = this.fb.group({
      notifications: [true],
      notificationFrequency: ['4h'],
      theme: ['light'],
      language: ['en']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.personalForm.patchValue({
          name: user.name,
          email: user.email,
          phone: user.phone || ''
        });
      }
    });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.successMessage = '';
  }

  savePersonalInfo(): void {
    if (this.personalForm.valid) {
      this.loading = true;
      // In a real app, you'd call an API to update user info
      setTimeout(() => {
        this.loading = false;
        this.successMessage = 'Personal information updated successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      }, 1000);
    }
  }

  saveSettings(): void {
    if (this.settingsForm.valid) {
      this.loading = true;
      // Save to localStorage
      localStorage.setItem('userSettings', JSON.stringify(this.settingsForm.value));
      setTimeout(() => {
        this.loading = false;
        this.successMessage = 'Settings saved successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      }, 1000);
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      const { newPassword, confirmPassword } = this.passwordForm.value;
      if (newPassword !== confirmPassword) {
        this.successMessage = 'Passwords do not match!';
        return;
      }
      this.loading = true;
      // In a real app, you'd call an API to change password
      setTimeout(() => {
        this.loading = false;
        this.successMessage = 'Password changed successfully!';
        this.passwordForm.reset();
        setTimeout(() => this.successMessage = '', 3000);
      }, 1000);
    }
  }

  deleteAccount(): void {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // In a real app, you'd call an API to delete the account
      this.authService.logout();
    }
  }

  getMemberSince(): string {
    if (!this.currentUser?.createdAt) return 'N/A';
    return new Date(this.currentUser.createdAt).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
  }
}
