import { NotFoundException } from '@nestjs/common';
import { ProjectsService } from './projects.service.js';

describe('ProjectsService', () => {
  const service = new ProjectsService();

  it('finds a project by slug', () => {
    expect(service.findOne('idara').title).toBe('Idara');
  });

  it('throws NotFound for an unknown slug', () => {
    expect(() => service.findOne('nope')).toThrow(NotFoundException);
  });

  it('lists the Cede work first, with its three products', () => {
    const [first] = service.findAll().filter((p) => p.kind === 'project' && p.featured);
    expect(first.slug).toBe('cede');
    expect(first.pages?.map((p) => p.title)).toEqual(['Cede C2C', 'Cede B2B', 'Cede MFB']);
  });

  it('has unique slugs', () => {
    const slugs = service.findAll().map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
