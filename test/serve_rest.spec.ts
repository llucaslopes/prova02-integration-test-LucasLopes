import pactum from 'pactum';
import { SimpleReporter } from '../simple-reporter';
import { StatusCodes } from 'http-status-codes';
import { faker } from '@faker-js/faker';

describe('JokeAPI - Testes Automatizados', () => {
  const pact = pactum;
  const reporter = SimpleReporter;
  const apiUrl = 'https://v2.jokeapi.dev';

  pact.request.setDefaultTimeout(60000);

  beforeAll(() => {
    pact.reporter.add(reporter);
  });

  afterAll(() => {
    pact.reporter.end();
  });

  describe('Verificações Básicas da API', () => {
    it('verifica resposta do endpoint ping', async () => {
      await pact.spec().get(`${apiUrl}/ping`)
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, ping: 'Pong!' });
    });

    it('consulta detalhes gerais da API', async () => {
      await pact.spec().get(`${apiUrl}/info`)
        .expectStatus(StatusCodes.OK)
        .expectBodyContains('version')
        .expectBodyContains('categories');
    });

    it('lista os idiomas suportados', async () => {
      await pact.spec().get(`${apiUrl}/languages`)
        .expectStatus(StatusCodes.OK)
        .expectBodyContains('jokeLanguages');
    });

    it('obtém código do idioma português', async () => {
      await pact.spec().get(`${apiUrl}/langcode/portuguese`)
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, code: 'pt' });
    });
  });

  describe('Testes sobre Piadas', () => {
    it('busca uma piada aleatória', async () => {
      await pact.spec().get(`${apiUrl}/joke/Any`)
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false });
    });

    it('obtem piada da categoria Programação', async () => {
      await pact.spec().get(`${apiUrl}/joke/Programming`)
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, category: 'Programming' });
    });

    it('recupera piada da categoria Sombria', async () => {
      await pact.spec().get(`${apiUrl}/joke/Dark`)
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, category: 'Dark' });
    });

    it('recebe múltiplas piadas (quantidade 2)', async () => {
      await pact.spec().get(`${apiUrl}/joke/Any`)
        .withQueryParams({ amount: 2 })
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, amount: 2 });
    });

    it('busca piadas somente do tipo single', async () => {
      await pact.spec().get(`${apiUrl}/joke/Any`)
        .withQueryParams({ type: 'single' })
        .expectStatus(StatusCodes.OK)
        .expectJsonMatch({ error: false, type: 'single' });
    });

    it('testa erro ao buscar categoria inválida', async () => {
      await pact.spec().get(`${apiUrl}/joke/InvalidCategory`)
        .expectStatus(StatusCodes.BAD_REQUEST)
        .expectJsonMatch({ error: true });
    });
  });

  describe('Testes de Envio de Piadas', () => {
    it('envia piada single com dry-run', async () => {
      await pact.spec().post(`${apiUrl}/submit`)
        .withQueryParams({ 'dry-run': true })
        .withJson({
          formatVersion: 3,
          category: 'Misc',
          type: 'single',
          joke: faker.lorem.sentence(),
          flags: {
            nsfw: false,
            religious: false,
            political: false,
            racist: false,
            sexist: false,
            explicit: false
          },
          lang: 'en'
        })
        .expectStatus(StatusCodes.CREATED)
        .expectJsonMatch({ error: false });
    });

    it('envia piada twopart com dry-run', async () => {
      await pact.spec().post(`${apiUrl}/submit`)
        .withQueryParams({ 'dry-run': true })
        .withJson({
          formatVersion: 3,
          category: 'Programming',
          type: 'twopart',
          setup: faker.lorem.sentence(),
          delivery: faker.lorem.sentence(),
          flags: {
            nsfw: false,
            religious: false,
            political: false,
            racist: false,
            sexist: false,
            explicit: false
          },
          lang: 'en'
        })
        .expectStatus(StatusCodes.CREATED)
        .expectJsonMatch({ error: false });
    });

    it('retorna erro ao enviar piada inválida', async () => {
      await pact.spec().post(`${apiUrl}/submit`)
        .withQueryParams({ 'dry-run': true })
        .withJson({
          formatVersion: 3,
          category: 'InvalidCategory',
          type: 'single',
          joke: '',
          flags: {
            nsfw: false,
            religious: false,
            political: false,
            racist: false,
            sexist: false,
            explicit: false
          },
          lang: 'en'
        })
        .expectStatus(StatusCodes.BAD_REQUEST);
    });
  });
});
