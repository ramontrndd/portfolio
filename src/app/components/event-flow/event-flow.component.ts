import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';

type NodeId =
  | 'entrada'
  | 'fila'
  | 'orquestrador'
  | 'validação'
  | 'persistência'
  | 's3'
  | 'dlq';

interface FlowEvent {
  from: NodeId;
  to: NodeId;
  progress: number;
  retried: boolean;
}

type Side = 'top' | 'right' | 'bottom' | 'left';
type Edge = [from: NodeId, fromSide: Side, to: NodeId, toSide: Side];

interface Point {
  x: number;
  y: number;
}

/** x e y são o centro do cartão. */
interface Box extends Point {
  width: number;
  height: number;
  /** Ícone acima do texto, para cartões estreitos. */
  stacked?: boolean;
}

interface Layout {
  boxes: Record<NodeId, Box>;
  edges: Edge[];
}

const WORKERS: NodeId[] = ['validação', 'persistência', 's3'];

// Ícones em traço, desenhados em uma grade de 24x24.
const NODES: Record<NodeId, { title: string; detail: string; icon: string }> = {
  entrada: {
    title: 'Entrada',
    detail: 'API e SFTP',
    icon: 'M12 3v11M7.5 9.5 12 14l4.5-4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  },
  fila: {
    title: 'Fila',
    detail: '',
    icon: 'M4 5h16v4H4zM4 11h16v4H4zM7 19h10',
  },
  orquestrador: {
    title: 'Orquestrador',
    detail: 'SNS e SQS',
    icon: 'M3 9.5h5v5H3zM16 3h5v5h-5zM16 16h5v5h-5zM8 12h4M16 5.5h-4v13h4',
  },
  validação: {
    title: 'Validação',
    detail: 'JSON Schema',
    icon: 'M12 3 5 6v5c0 4.6 3 8.3 7 10 4-1.7 7-5.4 7-10V6zM9 11.500l2.2 2.200L15.2 9.7',
  },
  persistência: {
    title: 'Persistência',
    detail: 'PostgreSQL',
    icon: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  },
  s3: {
    title: 'Arquivos',
    detail: 'Parquet no S3',
    icon: 'M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6',
  },
  dlq: {
    title: 'DLQ',
    detail: '',
    icon: 'M12 4 2.8 20h18.400zM12 10v4.500M12 17.300v.2',
  },
};

const CARD_WIDTH = 142;
const CARD_HEIGHT = 58;
const STACKED_HEIGHT = 92;
/** Folga em volta do desenho para o brilho não ser cortado. Igual à margem no SCSS. */
const BLEED = 16;
/** Abaixo desta largura, o fluxo passa a ser vertical. */
const WIDE_FROM = 500;

function wideLayout(width: number, height: number): Layout {
  const card = { width: CARD_WIDTH, height: CARD_HEIGHT };
  const columns = [
    CARD_WIDTH / 2 + 2,
    width / 2,
    width - CARD_WIDTH / 2 - 2,
  ];
  const rows = [height * 0.16, height * 0.5, height * 0.84];
  return {
    boxes: {
      entrada: { x: columns[0], y: rows[0], ...card },
      fila: { x: columns[0], y: rows[1], ...card },
      orquestrador: { x: columns[1], y: rows[1], ...card },
      dlq: { x: columns[1], y: rows[2], ...card },
      validação: { x: columns[2], y: rows[0], ...card },
      persistência: { x: columns[2], y: rows[1], ...card },
      s3: { x: columns[2], y: rows[2], ...card },
    },
    edges: [
      ['entrada', 'bottom', 'fila', 'top'],
      ['fila', 'right', 'orquestrador', 'left'],
      ['orquestrador', 'right', 'validação', 'left'],
      ['orquestrador', 'right', 'persistência', 'left'],
      ['orquestrador', 'right', 's3', 'left'],
      ['orquestrador', 'bottom', 'dlq', 'top'],
      ['dlq', 'left', 'fila', 'bottom'],
    ],
  };
}

function narrowLayout(width: number, height: number): Layout {
  const card = { width: CARD_WIDTH, height: CARD_HEIGHT };
  const worker = {
    width: Math.min(120, (width - 24) / 3),
    height: STACKED_HEIGHT,
    stacked: true,
  };
  const dlqWidth = Math.min(CARD_WIDTH, width - CARD_WIDTH - 22);
  const left = CARD_WIDTH / 2 + 2;
  const workersY = height - STACKED_HEIGHT / 2 - 2;
  return {
    boxes: {
      entrada: { x: left, y: height * 0.08, ...card },
      fila: { x: left, y: height * 0.31, ...card },
      orquestrador: { x: left, y: height * 0.54, ...card },
      dlq: {
        x: width - dlqWidth / 2 - 2,
        y: height * 0.425,
        width: dlqWidth,
        height: CARD_HEIGHT,
      },
      validação: { x: worker.width / 2 + 2, y: workersY, ...worker },
      persistência: { x: width / 2, y: workersY, ...worker },
      s3: { x: width - worker.width / 2 - 2, y: workersY, ...worker },
    },
    edges: [
      ['entrada', 'bottom', 'fila', 'top'],
      ['fila', 'bottom', 'orquestrador', 'top'],
      ['orquestrador', 'bottom', 'validação', 'top'],
      ['orquestrador', 'bottom', 'persistência', 'top'],
      ['orquestrador', 'bottom', 's3', 'top'],
      ['orquestrador', 'right', 'dlq', 'bottom'],
      ['dlq', 'top', 'fila', 'right'],
    ],
  };
}

const NORMALS: Record<Side, Point> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

/** Curva de Bézier que sai e chega perpendicular aos cartões. */
function curve(from: Box, fromSide: Side, to: Box, toSide: Side): Point[] {
  const anchor = (box: Box, side: Side) => ({
    x: box.x + (NORMALS[side].x * box.width) / 2,
    y: box.y + (NORMALS[side].y * box.height) / 2,
  });
  const start = anchor(from, fromSide);
  const end = anchor(to, toSide);
  const reach = Math.hypot(end.x - start.x, end.y - start.y) * 0.45;
  const pull = (point: Point, side: Side) => ({
    x: point.x + NORMALS[side].x * reach,
    y: point.y + NORMALS[side].y * reach,
  });
  return [start, pull(start, fromSide), pull(end, toSide), end];
}

function pointAt([a, b, c, d]: Point[], t: number): Point {
  const u = 1 - t;
  const mix = (axis: 'x' | 'y') =>
    u ** 3 * a[axis] +
    3 * u * u * t * b[axis] +
    3 * u * t * t * c[axis] +
    t ** 3 * d[axis];
  return { x: mix('x'), y: mix('y') };
}

const TRAVEL_MS = 850;
const SPAWN_MS = 480;
const BURST_SPAWN_MS = 45;
const DEQUEUE_MS = 190;
const RETRY_MS = 1400;
const FAILURE_RATE = 0.12;
/** Quantidade de eventos que enche a barra da fila. */
const QUEUE_FULL = 30;
const TITLE_FONT = '600 13px "IBM Plex Sans", sans-serif';
const DETAIL_FONT = '400 12px "IBM Plex Sans", sans-serif';
const BLUE = '143, 208, 227';
const BRASS = '224, 181, 102';

@Component({
  selector: 'app-event-flow',
  standalone: true,
  imports: [],
  templateUrl: './event-flow.component.html',
  styleUrl: './event-flow.component.scss',
})
export class EventFlowComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly animated = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  private zone = inject(NgZone);
  private context!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private visibilityObserver?: IntersectionObserver;
  private frame = 0;
  private lastTime = 0;
  private width = 0;
  private height = 0;

  private events: FlowEvent[] = [];
  private queue: { retried: boolean }[] = [];
  private failed: number[] = [];
  private boxes!: Layout['boxes'];
  private curves = new Map<string, Point[]>();
  private icons = new Map(
    Object.entries(NODES).map(([id, { icon }]) => [id, new Path2D(icon)])
  );
  private glow: Partial<Record<NodeId, number>> = {};
  private pendingBurst = 0;
  private spawnTimer = 0;
  private dequeueTimer = 0;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }
    this.context = context;

    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      Promise.all([
        document.fonts.load(TITLE_FONT),
        document.fonts.load(DETAIL_FONT),
      ]).then(() => this.draw());

      if (this.animated) {
        // Só consome CPU enquanto o diagrama está na tela.
        this.visibilityObserver = new IntersectionObserver(([entry]) =>
          entry.isIntersecting ? this.start() : this.stop()
        );
        this.visibilityObserver.observe(canvas);
      }
    });
  }

  ngOnDestroy(): void {
    this.stop();
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
  }

  burst(): void {
    this.pendingBurst = Math.min(this.pendingBurst + 30, 90);
  }

  private start(): void {
    this.stop();
    this.lastTime = performance.now();
    const tick = (now: number) => {
      // Limita o salto ao voltar de uma aba em segundo plano.
      this.update(Math.min(now - this.lastTime, 50));
      this.lastTime = now;
      this.draw();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.width = canvas.clientWidth - BLEED * 2;
    this.height = canvas.clientHeight - BLEED * 2;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    this.context.setTransform(
      ratio,
      0,
      0,
      ratio,
      BLEED * ratio,
      BLEED * ratio
    );

    const layout = (this.width < WIDE_FROM ? narrowLayout : wideLayout)(
      this.width,
      this.height
    );
    this.boxes = layout.boxes;
    this.curves = new Map(
      layout.edges.map(([from, fromSide, to, toSide]) => [
        `${from}>${to}`,
        curve(layout.boxes[from], fromSide, layout.boxes[to], toSide),
      ])
    );
    this.draw();
  }

  private send(from: NodeId, to: NodeId, retried: boolean): void {
    this.events.push({ from, to, progress: 0, retried });
  }

  private update(delta: number): void {
    this.spawnTimer += delta;
    if (this.spawnTimer >= (this.pendingBurst ? BURST_SPAWN_MS : SPAWN_MS)) {
      this.spawnTimer = 0;
      this.pendingBurst = Math.max(0, this.pendingBurst - 1);
      this.send('entrada', 'fila', false);
    }

    this.dequeueTimer += delta;
    if (this.dequeueTimer >= DEQUEUE_MS && this.queue.length) {
      this.dequeueTimer = 0;
      this.send('fila', 'orquestrador', this.queue.shift()!.retried);
    }

    this.failed = this.failed.map((wait) => wait - delta);
    while (this.failed.length && this.failed[0] <= 0) {
      this.failed.shift();
      this.send('dlq', 'fila', true);
    }

    for (const id of Object.keys(this.glow) as NodeId[]) {
      this.glow[id] = Math.max(0, this.glow[id]! - delta / 450);
    }

    const arrived: FlowEvent[] = [];
    this.events = this.events.filter((event) => {
      event.progress += delta / TRAVEL_MS;
      if (event.progress < 1) {
        return true;
      }
      arrived.push(event);
      return false;
    });
    arrived.forEach((event) => this.arrive(event));
  }

  private arrive({ to, retried }: FlowEvent): void {
    this.glow[to] = 1;
    if (to === 'fila') {
      this.queue.push({ retried });
    } else if (to === 'orquestrador') {
      const fails = !retried && Math.random() < FAILURE_RATE;
      const worker = WORKERS[Math.floor(Math.random() * WORKERS.length)];
      this.send('orquestrador', fails ? 'dlq' : worker, retried);
    } else if (to === 'dlq') {
      this.failed.push(RETRY_MS);
    }
  }

  private draw(): void {
    if (!this.boxes) {
      return;
    }
    this.context.clearRect(
      -BLEED,
      -BLEED,
      this.width + BLEED * 2,
      this.height + BLEED * 2
    );
    this.curves.forEach((points, key) =>
      this.drawEdge(points, key.includes('dlq'))
    );
    this.events.forEach((event) => this.drawEvent(event));
    (Object.keys(NODES) as NodeId[]).forEach((id) => this.drawCard(id));
  }

  private drawEdge([a, b, c, d]: Point[], isRetry: boolean): void {
    const { context } = this;
    context.beginPath();
    context.setLineDash(isRetry ? [4, 5] : []);
    context.strokeStyle = `rgba(${isRetry ? BRASS : BLUE}, 0.32)`;
    context.lineWidth = 1.5;
    context.moveTo(a.x, a.y);
    context.bezierCurveTo(b.x, b.y, c.x, c.y, d.x, d.y);
    context.stroke();
    context.setLineDash([]);
  }

  /** Ponto com rastro: cada passo do rastro é mais antigo, menor e mais fraco. */
  private drawEvent({ from, to, progress, retried }: FlowEvent): void {
    const points = this.curves.get(`${from}>${to}`);
    if (!points) {
      return;
    }
    const { context } = this;
    const color = retried || to === 'dlq' ? BRASS : BLUE;
    for (let step = 5; step >= 0; step--) {
      const time = Math.max(0, progress - step * 0.035);
      const { x, y } = pointAt(points, time * time * (3 - 2 * time));
      context.beginPath();
      context.fillStyle = `rgba(${color}, ${step ? 0.4 - step * 0.06 : 1})`;
      context.arc(x, y, 4 - step * 0.45, 0, Math.PI * 2);
      context.fill();
    }
  }

  private drawCard(id: NodeId): void {
    const { context } = this;
    const box = this.boxes[id];
    const { width, height, stacked } = box;
    const left = box.x - width / 2;
    const top = box.y - height / 2;
    const glow = this.glow[id] ?? 0;
    const color = id === 'dlq' ? BRASS : BLUE;

    const fill = context.createLinearGradient(0, top, 0, top + height);
    fill.addColorStop(0, '#2a3f4b');
    fill.addColorStop(1, '#1c2c36');
    context.save();
    context.shadowColor = glow ? `rgba(${color}, ${glow * 0.45})` : 'transparent';
    context.shadowBlur = 18;
    context.beginPath();
    context.roundRect(left, top, width, height, 10);
    context.fillStyle = fill;
    context.fill();
    context.restore();
    context.strokeStyle = `rgba(${color}, ${0.24 + glow * 0.6})`;
    context.lineWidth = 1;
    context.stroke();

    const tile = 30;
    const tileX = stacked ? box.x - tile / 2 : left + 10;
    const tileY = stacked ? top + 10 : box.y - tile / 2;
    context.beginPath();
    context.roundRect(tileX, tileY, tile, tile, 7);
    context.fillStyle = `rgba(${color}, ${0.14 + glow * 0.2})`;
    context.fill();
    context.save();
    context.translate(tileX + 6, tileY + 6);
    context.scale(0.75, 0.75);
    context.strokeStyle = `rgb(${color})`;
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke(this.icons.get(id)!);
    context.restore();

    const textX = stacked ? box.x : tileX + tile + 9;
    const textY = stacked ? top + 55 : box.y - 9;
    context.textAlign = stacked ? 'center' : 'left';
    context.textBaseline = 'middle';
    context.font = TITLE_FONT;
    context.fillStyle = '#ffffff';
    context.fillText(NODES[id].title, textX, textY);
    context.font = DETAIL_FONT;
    context.fillStyle = '#a9bbc3';
    context.fillText(this.detail(id), textX, textY + 18);

    if (id === 'fila') {
      const level = Math.min(this.queue.length / QUEUE_FULL, 1);
      context.save();
      context.beginPath();
      context.roundRect(left, top, width, height, 10);
      context.clip();
      context.fillStyle = `rgb(${level > 0.6 ? BRASS : BLUE})`;
      context.fillRect(left, top + height - 3, width * level, 3);
      context.restore();
    }
  }

  private detail(id: NodeId): string {
    if (id === 'fila') {
      return `${this.queue.length} na fila`;
    }
    if (id === 'dlq') {
      return `${this.failed.length} retry`;
    }
    return NODES[id].detail;
  }
}
