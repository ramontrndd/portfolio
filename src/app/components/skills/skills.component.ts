import { Component } from '@angular/core';

import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.scss'],
})
export class SkillsComponent {
  // icon: traço SVG em uma grade de 24x24.
  groups: { title: string; icon: string; items: string[] }[] = [
    {
      title: 'Back-End',
      icon: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h4M12 17h4',
      items: [
        'Java',
        'Spring Boot',
        'JPA',
        'JDBC',
        'Node.js',
        'APIs REST',
        'Microsserviços',
        'Arquitetura Hexagonal',
      ],
    },
    {
      title: 'Front-End',
      icon: 'M3 5h18v14H3zM3 9h18M10 12.5 8 14.5l2 2M14 12.5l2 2-2 2',
      items: ['Angular', 'React', 'Next.js', 'TypeScript', 'RxJS'],
    },
    {
      title: 'Cloud e DevOps',
      icon: 'M7 19a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 19z',
      items: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Grafana'],
    },
    {
      title: 'Mensageria',
      icon: 'M3 6h18v12H3zM3 7l9 7 9-7',
      items: ['Apache Kafka', 'Amazon SQS', 'Amazon SNS', 'RabbitMQ'],
    },
    {
      title: 'Dados',
      icon: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
      items: ['PostgreSQL', 'MySQL', 'Apache Spark', 'Parquet'],
    },
    {
      title: 'Testes',
      icon: 'M12 3 5 6v5c0 4.6 3 8.3 7 10 4-1.7 7-5.4 7-10V6zM9 11.5l2.2 2.2 4-4',
      items: ['JUnit', 'Mockito', 'Testcontainers'],
    },
    {
      title: 'IA aplicada',
      icon: 'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
      items: [
        'RAG',
        'Engenharia de Prompt',
        'Claude Code',
        'Kiro',
        'Specification-Driven Development',
      ],
    },
  ];
}
