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
  groups: { title: string; items: string[] }[] = [
    {
      title: 'Back-End',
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
      items: ['Angular', 'React', 'Next.js', 'TypeScript', 'RxJS'],
    },
    {
      title: 'Cloud e DevOps',
      items: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Grafana'],
    },
    {
      title: 'Mensageria',
      items: ['Apache Kafka', 'Amazon SQS', 'Amazon SNS', 'RabbitMQ'],
    },
    {
      title: 'Dados',
      items: ['PostgreSQL', 'MySQL', 'Apache Spark', 'Parquet'],
    },
    {
      title: 'Testes',
      items: ['JUnit', 'Mockito', 'Testcontainers'],
    },
    {
      title: 'IA aplicada',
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
