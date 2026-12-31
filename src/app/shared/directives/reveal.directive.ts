import {
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';

/**
 * Mostra o elemento quando ele entra na tela e o esconde quando sai, nos dois sentidos da rolagem.
 * O elemento continua no DOM, para a altura da página não mudar. Não faz nada com movimento reduzido.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  private element: HTMLElement = inject(ElementRef).nativeElement;
  private zone = inject(NgZone);
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.element.classList.add('reveal');
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => this.update(entries[entries.length - 1]),
        // As margens fazem o efeito acontecer ainda dentro da tela, onde dá para ver.
        { rootMargin: '-110px 0px -10% 0px' }
      );
      this.observer.observe(this.element);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private update({ isIntersecting, boundingClientRect }: IntersectionObserverEntry): void {
    const { classList } = this.element;
    classList.toggle('is-visible', isIntersecting);
    if (!isIntersecting) {
      // Some na direção em que saiu. Isso também evita que o deslocamento o traga de volta e ele pisque.
      classList.toggle('is-above', boundingClientRect.top < innerHeight / 2);
    }
  }
}
