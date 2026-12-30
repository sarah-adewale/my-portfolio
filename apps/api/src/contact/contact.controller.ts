import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { contactSchema, type ContactDto } from './contact.schema.js';
import { ContactService } from './contact.service.js';
import { RateLimited } from '../rate-limit.js';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @HttpCode(202)
  @RateLimited({ limit: 3, ttl: 60_000 })
  async create(@Body({ schema: contactSchema }) dto: ContactDto) {
    await this.contactService.send(dto);
    return { ok: true };
  }
}
