import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './Components/main.components';
import { HomeComponent } from './v2/home.component';

const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Michael Carroll · Software Engineer' },
  // The original portfolio, preserved as-is.
  { path: 'v1', component: MainComponent, title: 'Michael Carroll · Portfolio (v1)' },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { anchorScrolling: 'enabled', scrollPositionRestoration: 'top' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
