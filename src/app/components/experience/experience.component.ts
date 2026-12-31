import { Component } from '@angular/core';

interface Experience {
  period: string;
  company: string;
  role: string;
  description: string;
  highlights: string[];
  stack: string[];
}
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.scss',
})
export class ExperienceComponent {
  // Mais recente primeiro.
  events: Experience[] = [
    {
      period: 'Desde fevereiro de 2026',
      company: 'BRQ Digital Solutions',
      role: 'Engenheiro de Software',
      description:
        'Microsserviços de alta volumetria para a integração regulatória do mercado de seguros com a SUSEP.',
      highlights: [
        'Reduzi em cerca de 75% o tempo de persistência de 50 a 60 mil registros, de 60 para 13 a 15 minutos, migrando de JPA para JDBC Batch.',
        'Troquei DTOs por JSON Schema no microsserviço de entrada, o que ajudou a baixar o uso de memória de mais de 90% para 60 a 65%.',
        'Desenvolvi um orquestrador orientado a eventos com SNS e SQS, que acompanha seis microsserviços com retry e Dead Letter Queue.',
        'Liderei a subida das aplicações na migração de região da AWS, que cortou de 30% a 40% do custo do ambiente.',
        'Implementei processamento distribuído com Apache Spark para gerar arquivos Parquet no S3.',
      ],
      stack: [
        'Java',
        'Spring Boot',
        'AWS',
        'Kafka',
        'Aurora PostgreSQL',
        'Spark',
        'Kubernetes',
        'Grafana',
      ],
    },
    {
      period: 'Outubro de 2023 a fevereiro de 2026',
      company: 'CI&T',
      role: 'Desenvolvedor Full Stack Java',
      description:
        'Migração para a versão 2 do Sistema de Registro de Operações (SRO), plataforma regulatória que processa cerca de 12 milhões de registros por dia.',
      highlights: [
        'Desenvolvi microsserviços em Java e Spring Boot com Arquitetura Hexagonal e integração assíncrona por SNS e SQS.',
        'Implementei leitura de arquivos em streaming para reduzir o consumo de memória e CPU com grandes volumes de dados.',
        'Criei pipelines de validação de JSON e APIs REST para receber registros por API e SFTP.',
        'Entreguei funcionalidades full stack em Angular e TypeScript, integradas aos serviços.',
      ],
      stack: [
        'Java',
        'Spring Boot',
        'Angular',
        'TypeScript',
        'AWS',
        'Aurora PostgreSQL',
        'Docker',
      ],
    },
    {
      period: 'Março a outubro de 2023',
      company: 'CI&T',
      role: 'Estagiário de Engenharia de Software',
      description:
        'MVP de uma plataforma interna de carreira, com registro e acompanhamento de feedbacks sobre os profissionais.',
      highlights: [],
      stack: ['Java', 'Next.js', 'React'],
    },
    {
      period: 'Maio de 2020 a fevereiro de 2023',
      company: 'G R R W Informática',
      role: 'Coproprietário e especialista em infraestrutura de TI',
      description:
        'Redes, servidores Linux e suporte técnico para empresas de diferentes segmentos, da análise da necessidade à gestão do cliente.',
      highlights: [],
      stack: ['Linux', 'Redes', 'Infraestrutura'],
    },
  ];
}
