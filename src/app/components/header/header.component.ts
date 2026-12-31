import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  signal,
} from '@angular/core';

import { ScrollBehaviorService } from '../../services/scroll-behavior.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  readonly sections = [
    { id: 'experience', label: 'Experiência' },
    { id: 'project', label: 'Projetos' },
    { id: 'skills', label: 'Competências' },
    { id: 'about', label: 'Sobre mim' },
  ];
  readonly activeSection = signal('');
  isMobileMenuActive = false;

  private readonly onScroll = () => this.updateActiveSection();

  constructor(
    private eRef: ElementRef,
    private scrollBehavior: ScrollBehaviorService,
    private zone: NgZone
  ) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() =>
      addEventListener('scroll', this.onScroll, { passive: true })
    );
  }

  ngOnDestroy(): void {
    removeEventListener('scroll', this.onScroll);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuActive = !this.isMobileMenuActive;
  }

  closeMobileMenu(): void {
    this.isMobileMenuActive = false;
  }

  goTo(section: string): void {
    this.scrollBehavior.scrollToSection(section);
    this.closeMobileMenu();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (
      this.isMobileMenuActive &&
      !this.eRef.nativeElement.contains(event.target)
    ) {
      this.closeMobileMenu();
    }
  }

  /** A seção ativa é a última cujo título já passou do terço superior da tela. */
  private updateActiveSection(): void {
    const passed = this.sections.filter(({ id }) => {
      const top = document.querySelector(`.${id}`)?.getBoundingClientRect().top;
      return top !== undefined && top < innerHeight / 3;
    });
    this.activeSection.set(passed.at(-1)?.id ?? '');
  }
}
