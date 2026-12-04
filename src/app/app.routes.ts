import { Routes } from '@angular/router';
import { SchedulePage } from './pages/schedule/schedule';
import { EmptyPanel } from './pages/schedule/empty-panel';
import { PersonPage } from './pages/person/person';

export const routes: Routes = [
  {
    path: '',
    component: SchedulePage,
    children: [
      { path: '', component: EmptyPanel },
      { path: 'jour/:date', component: EmptyPanel },
      { path: 'jour/:date/:id', component: PersonPage },
    ],
  },
  // Lien administrateur : …/#/admin (l'ancien …/#admin fonctionne aussi)
  { path: 'admin', loadComponent: () => import('./pages/admin/admin').then((m) => m.AdminPage), title: 'Administrateur' },
  { path: 'reglages', loadComponent: () => import('./pages/settings/settings').then((m) => m.SettingsPage), title: 'Réglages' },
  { path: '**', redirectTo: '' },
];
