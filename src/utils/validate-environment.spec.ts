import { validateEnvironment } from './validate-environment.js';

describe('validateEnvironment', () => {
  it('accepts a PostgreSQL URL and a 32-byte JWT secret', () => {
    const environment = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/app',
      JWT_SECRET: '01234567890123456789012345678901',
    };

    expect(validateEnvironment(environment)).toBe(environment);
  });

  it('rejects a JWT secret shorter than 32 bytes', () => {
    expect(() =>
      validateEnvironment({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/app',
        JWT_SECRET: 'too-short',
      }),
    ).toThrow('JWT_SECRET must be set to a secret of at least 32 bytes');
  });

  it('rejects non-PostgreSQL connection URLs', () => {
    expect(() =>
      validateEnvironment({
        DATABASE_URL: 'mysql://user:pass@localhost:3306/app',
        JWT_SECRET: '01234567890123456789012345678901',
      }),
    ).toThrow('DATABASE_URL must use the postgres or postgresql protocol');
  });
});
