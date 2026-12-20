import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { MainComponent } from './Components/main.components';
import { VersionToggleComponent } from './v2/version-toggle.component';

@NgModule({
  declarations: [
    AppComponent,
    MainComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    VersionToggleComponent
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
