import { Component } from '@angular/core';

import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SocialLinksComponent } from '../../shared/shared-ui/social-links/social-links.component';
import { EventFlowComponent } from '../event-flow/event-flow.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [EventFlowComponent, RevealDirective, SocialLinksComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {}
