import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventFlowComponent } from './event-flow.component';

describe('EventFlowComponent', () => {
  let component: EventFlowComponent;
  let fixture: ComponentFixture<EventFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventFlowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EventFlowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should queue events when a burst is sent', () => {
    component.burst();
    expect(component['pendingBurst']).toBe(30);
    component['update'](50);
    expect(component['events'].length).toBe(1);
  });

  it('should send a failed event to the DLQ and retry it once', () => {
    spyOn(Math, 'random').and.returnValue(0);
    component['arrive']({ from: 'fila', to: 'orquestrador', progress: 1, retried: false });
    expect(component['events'][0].to).toBe('dlq');
    component['events'] = [];
    component['arrive']({ from: 'fila', to: 'orquestrador', progress: 1, retried: true });
    expect(component['events'][0].to).toBe('validação');
  });
});
