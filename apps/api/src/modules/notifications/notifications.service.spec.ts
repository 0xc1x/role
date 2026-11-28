import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { NotificationsRepository } from './notifications.repository';

describe('NotificationsService (espejo send-push-notification)', () => {
  let service: NotificationsService;
  let repo: jest.Mocked<NotificationsRepository>;
  const get = jest.fn();

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: NotificationsRepository,
          useValue: {
            findActiveTokens: jest.fn(),
            deactivateToken: jest.fn(),
            filterByConsumerPrefs: jest.fn(),
            filterNotInQuietHours: jest.fn(async (ids: string[]) => ids),
          },
        },
        { provide: ConfigService, useValue: { get } },
      ],
    }).compile();
    service = module.get(NotificationsService);
    repo = module.get(NotificationsRepository);
    jest.resetAllMocks();
    get.mockImplementation((key: string) => {
      if (key === 'CORS_ORIGINS') return 'http://localhost:3000';
      if (key === 'REDIS_URL') return ''; // direct mode for tests
      if (key === 'FCM_SERVICE_ACCOUNT') return '';
      if (key === 'FCM_PROJECT_ID') return '';
      if (key === 'EXPO_ACCESS_TOKEN') return '';
      return '';
    });
  });

  it('filtra por push_enabled y quiet_hours antes de enviar', async () => {
    repo.filterByConsumerPrefs
      .mockResolvedValueOnce(['u1']) // prefFlag none
      .mockResolvedValueOnce(['u1']); // push_enabled
    repo.filterNotInQuietHours.mockResolvedValue(['u1']);
    repo.findActiveTokens.mockResolvedValue([
      { user_id: 'u1', token: 'ExponentPushToken[xxx]', platform: 'android' },
    ]);
    // Mock Expo fetch
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as never);

    await service.processSend({
      userIds: ['u1'],
      payload: { title: 'Hola', body: 'Test', data: { link: '/orders/1' } },
    });

    expect(repo.findActiveTokens).toHaveBeenCalledWith(['u1']);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://exp.host/--/api/v2/push/send',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('ExponentPushToken[xxx]'),
      }),
    );
  });

  it('desactiva token muerto (Expo DeviceNotRegistered)', async () => {
    repo.filterByConsumerPrefs.mockResolvedValue(['u1']);
    repo.filterNotInQuietHours.mockResolvedValue(['u1']);
    repo.findActiveTokens.mockResolvedValue([
      { user_id: 'u1', token: 'ExponentPushToken[dead]', platform: 'android' },
    ]);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { status: 'error', details: { error: 'DeviceNotRegistered' } },
      }),
    } as never);

    await service.processSend({
      userIds: ['u1'],
      payload: { title: 'T', body: 'B' },
    });

    expect(repo.deactivateToken).toHaveBeenCalledWith(
      'ExponentPushToken[dead]',
    );
  });

  it('sin FCM_SERVICE_ACCOUNT cuenta fallo, no éxito, y no desactiva tokens', async () => {
    repo.filterByConsumerPrefs.mockResolvedValue(['u1']);
    repo.filterNotInQuietHours.mockResolvedValue(['u1']);
    repo.findActiveTokens.mockResolvedValue([
      { user_id: 'u1', token: 'web-token', platform: 'web' },
    ]);
    const report = await service.sendWithReport(
      ['u1'],
      { title: 'T', body: 'B' },
    );
    expect(report).toEqual({ targeted: 1, sent: 0, failed: 1 });
    // Un error de CONFIGURACIÓN no es un token muerto: desactivarlo aquí
    // borraría tokens válidos en dev o en un deploy sin credenciales.
    expect(repo.deactivateToken).not.toHaveBeenCalled();
  });

  it('never logs device token prefixes or raw provider errors', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    repo.filterByConsumerPrefs.mockResolvedValue(['u1']);
    repo.filterNotInQuietHours.mockResolvedValue(['u1']);
    repo.findActiveTokens.mockResolvedValue([
      {
        user_id: 'u1',
        token: 'ExponentPushToken[private-token]',
        platform: 'android',
      },
    ]);
    global.fetch = jest.fn().mockRejectedValue(
      Object.assign(new Error('provider token private-token failed'), {
        name: 'ProviderError',
        code: 'PROVIDER_DOWN',
      }),
    );

    await service.processSend({
      userIds: ['u1'],
      payload: { title: 'T', body: 'B' },
    });

    expect(warn).toHaveBeenCalledWith({
      event: 'push_provider_request_failed',
      platform: 'native',
      errorType: 'ProviderError',
      errorCode: 'PROVIDER_DOWN',
    });
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).not.toContain('private-token');
    warn.mockRestore();
  });

  it('FCM con private_key truncada cuenta como fallo y no desactiva el token', async () => {
    repo.filterByConsumerPrefs.mockResolvedValue(['u1']);
    repo.filterNotInQuietHours.mockResolvedValue(['u1']);
    repo.findActiveTokens.mockResolvedValue([
      { user_id: 'u1', token: 'web-token', platform: 'web' },
    ]);
    get.mockImplementation((key: string) => {
      if (key === 'FCM_SERVICE_ACCOUNT')
        return '{"type":"service_account","client_email":"sa@fudi.iam.gserviceaccount.com","private_key":"-----BEGIN PRIVATE KEY-----\\nMIIEvQ\\n-----END PRIVATE KEY-----\\n"}';
      if (key === 'FCM_PROJECT_ID') return 'fudi';
      if (key === 'CORS_ORIGINS') return 'http://localhost:3000';
      return '';
    });
    global.fetch = jest.fn();

    const report = await service.sendWithReport(['u1'], {
      title: 'T',
      body: 'B',
    });

    expect(report).toEqual({ targeted: 1, sent: 0, failed: 1 });
    expect(repo.deactivateToken).not.toHaveBeenCalled();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

describe('NotificationsService lifecycle', () => {
  test('onModuleInit directo sin REDIS_URL; destroy sin worker', async () => {
    const module = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: NotificationsRepository, useValue: {} },
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    }).compile();
    const svc = module.get(NotificationsService);
    await svc.onModuleInit();
    await svc.onModuleDestroy();
  });
});
