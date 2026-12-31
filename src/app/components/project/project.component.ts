import { Component } from '@angular/core';

import { Project } from '../../shared/models/Project';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './project.component.html',
  styleUrl: './project.component.scss',
})
export class ProjectComponent {
  featured = {
    title: 'Raízes do Nordeste',
    description:
      'API REST multicanal para uma rede de lanchonetes: cardápio e estoque por unidade, pedidos, pagamento com gateway simulado, notificações, fidelidade e auditoria. Projeto multidisciplinar da trilha Back-End.',
    highlights: [
      'Eventos de pedido no Kafka, publicados por transactional outbox para não perder nenhum',
      'Notificações no RabbitMQ, com fila de retry, DLQ e descarte de mensagens repetidas',
      'Pagamento idempotente, com timeout do gateway e nova tentativa tratados',
      'Consentimento, revogação e anonimização de dados conforme a LGPD',
      'Testes de integração sobre serviços reais, com Testcontainers',
    ],
    label: [
      'Java 21',
      'Spring Boot 4.2',
      'Kafka 4.1',
      'RabbitMQ 4.1',
      'PostgreSQL 17',
      'Liquibase',
      'JWT',
      'Docker',
    ],
    github: 'https://github.com/ramontrndd/raizes-do-nordeste',
    layers: [
      {
        name: 'api',
        role: 'Entrada HTTP, validação e formato das respostas',
      },
      {
        name: 'application',
        role: 'Orquestra os casos de uso e as transações',
      },
      {
        name: 'domain',
        role: 'Regras de negócio, sem dependência de framework web',
      },
      {
        name: 'infrastructure',
        role: 'Segurança, persistência, mensageria e integrações externas',
      },
    ],
  };

  projects: Project[] = [
    {
      title: 'Gestão de cafeteria',
      image: 'cafeteria.png',
      alt: 'Painel do sistema de cafeteria com totais de categorias, produtos e contas',
      description:
        'Sistema full-stack para gerenciar pedidos e produtos de uma cafeteria. O front em Angular consome uma API Node.js com autenticação JWT, que gera os PDFs dos pedidos com Puppeteer.',
      label: ['Angular', 'Node.js', 'Express', 'MySQL', 'Docker'],
      links: [
        {
          kind: 'demo',
          text: 'Ver demo',
          url: 'https://ramontrndd.github.io/cafe-management-front/',
        },
        {
          kind: 'code',
          text: 'Código do front',
          url: 'https://github.com/ramontrndd/cafe-management-front',
        },
        {
          kind: 'code',
          text: 'Código do back',
          url: 'https://github.com/ramontrndd/cafe-management-backend',
        },
      ],
    },
    {
      title: 'Autenticação e controle de acesso',
      image: 'tela-login.png',
      alt: 'Tela de login do sistema de autenticação',
      description:
        'Cadastro, login e recuperação de senha, com rotas protegidas por guards no Angular. No back-end, senhas com bcrypt, sessão por token em cookie e um painel para aprovar novos usuários.',
      label: ['Angular', 'Node.js', 'Express', 'MySQL', 'JWT'],
      links: [
        {
          kind: 'demo',
          text: 'Ver demo',
          url: 'https://ramontrndd.github.io/login-screen/',
        },
        {
          kind: 'code',
          text: 'Código do front',
          url: 'https://github.com/ramontrndd/login-screen',
        },
        {
          kind: 'code',
          text: 'Código do back',
          url: 'https://github.com/ramontrndd/login-backend',
        },
      ],
    },
  ];
}
