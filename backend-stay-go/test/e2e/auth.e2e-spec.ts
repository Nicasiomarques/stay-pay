import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { MailService } from '../../src/modules/mail/mail.service';
import { createTestApp, uniq } from './create-test-app';

/** Captures reset codes instead of sending email. */
class MailServiceDouble {
  readonly codes = new Map<string, string>();
  async sendPasswordResetCode(to: string, code: string): Promise<void> {
    this.codes.set(to, code);
  }
  async send(): Promise<void> {}
}

const DASHBOARD = { 'X-Client': 'dashboard' };

/** Parses Set-Cookie headers into name → { value, attributes }. */
function cookiesOf(res: request.Response) {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  const map = new Map<string, { value: string; attrs: string }>();
  for (const line of raw ?? []) {
    const [pair, ...attrs] = line.split(';');
    const i = pair.indexOf('=');
    map.set(pair.slice(0, i).trim(), {
      value: decodeURIComponent(pair.slice(i + 1)),
      attrs: attrs.join(';'),
    });
  }
  return map;
}

describe('Auth (e2e): dashboard cookie session + password reset', () => {
  let app: NestExpressApplication;
  let http: ReturnType<typeof request>;
  const mail = new MailServiceDouble();
  const api = (path: string) => `/api/v1${path}`;

  const register = async () => {
    const email = `e2e-auth-${uniq()}@staygo.test`;
    await http
      .post(api('/auth/register'))
      .send({ name: 'E2E Auth', email, password: 'Passw0rd!' })
      .expect(201);
    return email;
  };

  beforeAll(async () => {
    app = await createTestApp((b) => b.overrideProvider(MailService).useValue(mail));
    http = request(app.getHttpServer());
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('dashboard cookie session', () => {
    it('login → profile → refresh → logout, tokens only in HttpOnly cookies', async () => {
      const email = await register();

      const login = await http
        .post(api('/auth/login'))
        .set(DASHBOARD)
        .send({ email, password: 'Passw0rd!' })
        .expect(200);
      expect(login.body).not.toHaveProperty('token');
      expect(login.body).not.toHaveProperty('refreshToken');
      expect(login.body.user.email).toBe(email);
      const jar = cookiesOf(login);
      const at = jar.get('staygo_at');
      const rt = jar.get('staygo_rt');
      expect(at?.value).toBeTruthy();
      expect(rt?.value).toBeTruthy();
      for (const c of [at!, rt!]) {
        expect(c.attrs).toMatch(/HttpOnly/i);
        expect(c.attrs).toMatch(/SameSite=Strict/i);
        expect(c.attrs).toMatch(/Path=\//);
      }
      const cookieHeader = `staygo_at=${at!.value}; staygo_rt=${rt!.value}`;

      const profile = await http
        .get(api('/users/profile'))
        .set(DASHBOARD)
        .set('Cookie', cookieHeader)
        .expect(200);
      expect(profile.body.email).toBe(email);

      // CSRF: the cookie alone (no X-Client header) does not authenticate.
      await http.get(api('/users/profile')).set('Cookie', cookieHeader).expect(401);

      const refreshed = await http
        .post(api('/auth/refresh'))
        .set(DASHBOARD)
        .set('Cookie', cookieHeader)
        .send({})
        .expect(200);
      expect(refreshed.body).not.toHaveProperty('refreshToken');
      const rotated = cookiesOf(refreshed);
      const newRt = rotated.get('staygo_rt')!.value;
      const newAt = rotated.get('staygo_at')!.value;
      expect(newRt).not.toBe(rt!.value);
      const newCookies = `staygo_at=${newAt}; staygo_rt=${newRt}`;

      const logout = await http
        .post(api('/auth/logout'))
        .set(DASHBOARD)
        .set('Cookie', newCookies)
        .send({})
        .expect(204);
      const cleared = cookiesOf(logout);
      expect(cleared.get('staygo_at')?.value).toBe('');
      expect(cleared.get('staygo_rt')?.value).toBe('');

      // The refresh token from the cookie was revoked by logout.
      await http
        .post(api('/auth/refresh'))
        .set(DASHBOARD)
        .set('Cookie', `staygo_rt=${newRt}`)
        .send({})
        .expect(401);
    });

    it('mobile keeps Bearer + body refresh token (no cookies)', async () => {
      const email = await register();
      const login = await http
        .post(api('/auth/login'))
        .send({ email, password: 'Passw0rd!' })
        .expect(200);
      expect(login.headers['set-cookie']).toBeUndefined();
      expect(login.body.token).toEqual(expect.any(String));
      const refreshed = await http
        .post(api('/auth/refresh'))
        .send({ refreshToken: login.body.refreshToken })
        .expect(200);
      expect(refreshed.body.refreshToken).toEqual(expect.any(String));
      await http.post(api('/auth/refresh')).send({}).expect(401);
    });
  });

  describe('forgot / reset password', () => {
    it('emails a 6-digit code, resets the password once and revokes sessions', async () => {
      const email = await register();
      const session = await http
        .post(api('/auth/login'))
        .send({ email, password: 'Passw0rd!' })
        .expect(200);

      const forgot = await http.post(api('/auth/forgot-password')).send({ email }).expect(200);
      expect(forgot.body).toEqual({
        message: 'Se o email existir, enviámos um código para redefinir a palavra-passe',
      });
      const code = mail.codes.get(email)!;
      expect(code).toMatch(/^\d{6}$/);

      const wrong = code === '000000' ? '111111' : '000000';
      await http
        .post(api('/auth/reset-password'))
        .send({ email, code: wrong, newPassword: 'NewPassw0rd' })
        .expect(400);
      await http
        .post(api('/auth/reset-password'))
        .send({ email, code, newPassword: 'short' })
        .expect(400);

      const reset = await http
        .post(api('/auth/reset-password'))
        .send({ email, code, newPassword: 'NewPassw0rd' })
        .expect(200);
      expect(reset.body.message).toEqual(expect.any(String));

      // Code is single-use, old sessions are revoked, the new password works.
      await http
        .post(api('/auth/reset-password'))
        .send({ email, code, newPassword: 'Another123' })
        .expect(400);
      await http
        .post(api('/auth/refresh'))
        .send({ refreshToken: session.body.refreshToken })
        .expect(401);
      await http.post(api('/auth/login')).send({ email, password: 'Passw0rd!' }).expect(401);
      await http.post(api('/auth/login')).send({ email, password: 'NewPassw0rd' }).expect(200);
    });

    it('answers the same for unknown emails', async () => {
      const res = await http
        .post(api('/auth/forgot-password'))
        .send({ email: `nobody-${uniq()}@staygo.test` })
        .expect(200);
      expect(res.body.message).toBe(
        'Se o email existir, enviámos um código para redefinir a palavra-passe',
      );
    });
  });
});
