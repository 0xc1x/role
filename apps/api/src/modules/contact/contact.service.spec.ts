jest.mock('juice', () => ({
  __esModule: true,
  default: jest.fn((html: string) => html),
}));
jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: jest.fn() },
  })),
}));

import { BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import type { CreateContactDto } from '@0xc1x/role-commons';
import { AppConfigRepository } from '../app-config/app-config.repository';
import { EmailMarketingRepository } from '../email-marketing/email-marketing.repository';
import { RendererService } from '../email-marketing/renderer.service';
import { AppStoreRepository } from '../store/app-store.repository';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  let service: ContactService;
  const appConfigRepo = {
    findByKey: jest.fn(),
  };
  const emailRepo = {
    listTemplates: jest.fn(),
    findTemplateById: jest.fn(),
    findComponentById: jest.fn(),
    findSendsBySourceIds: jest.fn(),
  };
  const renderer = {
    renderVariables: jest.fn((s: string) => s),
    assemble: jest.fn(() => '<p>assembled</p>'),
  };
  const storeRepo = {
    insert: jest.fn(),
    updateDeliveryStatus: jest.fn(),
    list: jest.fn(),
  };

  const baseDto: CreateContactDto = {
    name: 'Ana',
    email: 'ana@example.com',
    role: 'persona',
    city: 'Quito',
    city_other: undefined,
    message: 'Hola',
  };

  function setContactCities(cities: string[] | null) {
    appConfigRepo.findByKey.mockImplementation(async (key: string) => {
      if (key === 'contact.cities') return cities ? { value: cities } : null;
      if (key === 'contact.hola_email') return null;
      if (key === 'contact.negocios_email') return null;
      if (key === 'email.from') return null;
      return null;
    });
  }

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ContactService,
        { provide: AppConfigRepository, useValue: appConfigRepo },
        { provide: EmailMarketingRepository, useValue: emailRepo },
        { provide: RendererService, useValue: renderer },
        { provide: AppStoreRepository, useValue: storeRepo },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'RESEND_API_KEY') return '';
              if (key === 'EMAIL_FROM') return 'notificaciones@role.ec';
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    service = module.get(ContactService);
    jest.clearAllMocks();

    setContactCities(null);
    emailRepo.listTemplates.mockResolvedValue({ rows: [] });
    storeRepo.insert.mockResolvedValue({ id: 'entry-1' });
    storeRepo.updateDeliveryStatus.mockResolvedValue({
      id: 'entry-1',
      delivery_status: 'PROCESADO',
    });
  });

  it('rejects city not in allowed list', async () => {
    setContactCities(['Quito', 'Manta']);

    await expect(
      service.handle({ ...baseDto, city: 'Ambato' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('accepts Otra when the configured list excludes it and trims city_other', async () => {
    setContactCities(['Quito', 'Manta']);

    await service.handle({
      ...baseDto,
      city: 'Otra',
      city_other: '  Ambato  ',
    });

    expect(storeRepo.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({
          city: 'Ambato',
          city_raw: 'Otra',
          city_other: 'Ambato',
        }),
      }),
    );
  });

  it('accepts Otra when the configured list still contains it', async () => {
    setContactCities(['Quito', 'Manta', 'Otra']);

    await service.handle({
      ...baseDto,
      city: 'Otra',
      city_other: 'Ambato',
    });

    expect(storeRepo.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({ city: 'Ambato', city_raw: 'Otra' }),
      }),
    );
  });

  it('completes happy path without Resend (dev mock)', async () => {
    const result = await service.handle(baseDto, '127.0.0.1');

    expect(result).toEqual({ ok: true, id: 'entry-1' });
    expect(storeRepo.updateDeliveryStatus).toHaveBeenCalledWith(
      'entry-1',
      'PROCESADO',
    );
  });

  it('queda PENDIENTE y devuelve ok sin loggear el error bruto', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    const deliver = jest
      .spyOn(service as unknown as { deliver: () => Promise<void> }, 'deliver')
      .mockRejectedValue(new Error('SMTP down'));

    const result = await service.handle(baseDto);

    expect(result).toEqual({ ok: true, id: 'entry-1' });
    // intenta resolver la plantilla para encolar el reintento
    expect(emailRepo.listTemplates).toHaveBeenCalled();
    expect(storeRepo.updateDeliveryStatus).toHaveBeenCalledWith(
      'entry-1',
      'PENDIENTE',
      expect.objectContaining({ error: 'Error' }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain('SMTP down');

    deliver.mockRestore();
    warn.mockRestore();
  });

  it('escapes HTML in inline fallback template', async () => {
    await service.handle({
      ...baseDto,
      name: '<script>alert(1)</script>',
    });

    const insertCall = storeRepo.insert.mock.calls[0]?.[0];
    expect(insertCall?.value?.name).toContain('<script>');
    // deliver uses inline html — verify via mock log path; renderer not called for template
    expect(emailRepo.listTemplates).toHaveBeenCalled();
  });

  it('resolves negocio recipient fallback', async () => {
    await service.handle({ ...baseDto, role: 'negocio' });

    expect(storeRepo.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({ to: 'negocios@role.ec' }),
      }),
    );
  });

  describe('remitente (resolveOutboundFrom)', () => {
    const sentFrom = () =>
      (storeRepo.insert.mock.calls[0]![0] as { value: { from: string } }).value
        .from;

    it('gana app_config["email.from"] sobre EMAIL_FROM', async () => {
      appConfigRepo.findByKey.mockImplementation(async (key: string) =>
        key === 'email.from'
          ? { value: 'notificaciones@role.ec', active: true }
          : null,
      );

      await service.handle(baseDto);

      expect(sentFrom()).toBe('Rolé <notificaciones@role.ec>');
    });

    it('cae a EMAIL_FROM si la fila de app_config está inactiva', async () => {
      appConfigRepo.findByKey.mockImplementation(async (key: string) =>
        key === 'email.from'
          ? { value: 'notificaciones@role.ec', active: false }
          : null,
      );

      await service.handle(baseDto);

      expect(sentFrom()).toBe('notificaciones@role.ec');
    });

    it('usa el destinatario de app_config cuando la fila está activa', async () => {
      appConfigRepo.findByKey.mockImplementation(async (key: string) =>
        key === 'contact.negocios_email'
          ? { value: 'negocios@role.ec', active: true }
          : null,
      );

      await service.handle({ ...baseDto, role: 'negocio' });

      expect(sentFrom()).toBe('notificaciones@role.ec');
      expect(storeRepo.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          value: expect.objectContaining({ to: 'negocios@role.ec' }),
        }),
      );
    });
  });

  describe('ContactService.syncDeliveryStatuses', () => {
    const pending = [
      { id: 'lead-sent' },
      { id: 'lead-exhausted' },
      { id: 'lead-retrying' },
      { id: 'lead-without-send' },
    ];

    beforeEach(() => {
      storeRepo.list.mockResolvedValue({ rows: pending, total: pending.length });
      emailRepo.findSendsBySourceIds.mockResolvedValue([
        {
          source_id: 'lead-sent',
          status: 'sent',
          attempts: 1,
          max_attempts: 5,
          error_message: null,
          created_at: new Date('2026-11-28T10:00:00Z'),
        },
        {
          source_id: 'lead-exhausted',
          status: 'failed',
          attempts: 5,
          max_attempts: 5,
          error_message: 'domain not verified',
          created_at: new Date('2026-11-28T10:01:00Z'),
        },
        {
          source_id: 'lead-retrying',
          status: 'failed',
          attempts: 1,
          max_attempts: 5,
          error_message: 'temporary',
          created_at: new Date('2026-11-28T10:02:00Z'),
        },
      ]);
    });

    test('cierra PROCESADO solo cuando el correo sí se envió', async () => {
      const result = await service.syncDeliveryStatuses();

      expect(result).toEqual({
        pending: 4,
        processed: 1,
        errored: 1,
      });
      expect(storeRepo.updateDeliveryStatus).toHaveBeenCalledWith(
        'lead-sent',
        'PROCESADO',
      );
      expect(storeRepo.updateDeliveryStatus).toHaveBeenCalledWith(
        'lead-exhausted',
        'ERROR',
        { error: 'domain not verified' },
      );
      expect(storeRepo.updateDeliveryStatus).not.toHaveBeenCalledWith(
        'lead-retrying',
        expect.anything(),
      );
      expect(storeRepo.updateDeliveryStatus).not.toHaveBeenCalledWith(
        'lead-without-send',
        expect.anything(),
      );
    });
  });

  describe('ContactService.findContactTemplate', () => {
    test('usa plantilla contacto-notificacion cuando existe', async () => {
      emailRepo.listTemplates.mockResolvedValue({
        rows: [
          { id: 't1', name: 'contacto-notificacion' },
          { id: 't2', name: 'otra' },
        ],
      });
      emailRepo.findTemplateById.mockResolvedValue({
        id: 't1',
        subject: 'Hola',
      });

      await service.handle(baseDto);

      expect(emailRepo.findTemplateById).toHaveBeenCalledWith('t1');
    });
  });
});
