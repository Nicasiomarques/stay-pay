import { Logger } from '@nestjs/common';
import { MailService, readMailConfig } from './mail.service';

describe('MailService', () => {
  it('refuses to start in production without SMTP_HOST / MAIL_FROM', () => {
    expect(() => readMailConfig({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toThrow(
      /SMTP_HOST/,
    );
    expect(() =>
      readMailConfig({ NODE_ENV: 'production', SMTP_HOST: 'smtp.x' } as NodeJS.ProcessEnv),
    ).toThrow(/MAIL_FROM/);
    expect(
      readMailConfig({
        NODE_ENV: 'production',
        SMTP_HOST: 'smtp.x',
        MAIL_FROM: 'a@b.ao',
      } as NodeJS.ProcessEnv),
    ).toMatchObject({ host: 'smtp.x', port: 587, from: 'a@b.ao' });
  });

  it('logs the message instead of sending when SMTP is not configured (dev/test)', async () => {
    const saved = { host: process.env.SMTP_HOST, env: process.env.NODE_ENV };
    delete process.env.SMTP_HOST;
    process.env.NODE_ENV = 'test';
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    try {
      await new MailService().sendPasswordResetCode('ana@staygo.ao', '123456', 15);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('123456'));
    } finally {
      warn.mockRestore();
      if (saved.host !== undefined) process.env.SMTP_HOST = saved.host;
      process.env.NODE_ENV = saved.env;
    }
  });
});
