import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AuthLoginInputSchema,
  AuthSetupInputSchema,
  EMAIL_STRUCTURE_REGEX,
  ONBOARDING_TOUR_ARTICLE_SLUG,
} from '../auth.js';

describe('Shared schemas — autenticação local self-hosted', () => {
  it('aceita e-mails estruturalmente válidos (mesmo locais/fictícios) e normaliza em minúsculas', () => {
    const parsed = AuthSetupInputSchema.parse({
      name: '  Pessoa Exemplo  ',
      email: '  Usuario@Meu-Espaco.Local  ',
      password: 'minha-senha-forte',
    });

    assert.equal(parsed.name, 'Pessoa Exemplo');
    assert.equal(parsed.email, 'usuario@meu-espaco.local');
    assert.equal(EMAIL_STRUCTURE_REGEX.test(parsed.email), true);
    assert.equal(ONBOARDING_TOUR_ARTICLE_SLUG, 'tour-pelo-sistema-meu-espaco');
  });

  it('rejeita e-mails sem estrutura válida ou senhas curtas no setup inicial', () => {
    assert.equal(
      AuthSetupInputSchema.safeParse({
        name: 'Usuário',
        email: 'sem-arroba',
        password: 'senha-valida',
      }).success,
      false
    );

    assert.equal(
      AuthSetupInputSchema.safeParse({
        name: 'Usuário',
        email: 'usuario@dominiosemponto',
        password: 'senha-valida',
      }).success,
      false
    );

    assert.equal(
      AuthSetupInputSchema.safeParse({
        name: 'Usuário',
        email: 'usuario@casa.local',
        password: '123',
      }).success,
      false
    );
  });

  it('valida login com normalização de e-mail', () => {
    const parsed = AuthLoginInputSchema.parse({
      email: '  DONO@HOME.LAB ',
      password: 'segredo',
    });
    assert.equal(parsed.email, 'dono@home.lab');
  });
});
