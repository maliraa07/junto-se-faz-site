/**
 * Executor de testes mínimo, que roda direto no navegador.
 * Existe para o projeto continuar sem etapa de build e sem dependências.
 */

const suites = [];
let currentSuite = null;

export function describe(name, define) {
  currentSuite = { name, tests: [] };
  suites.push(currentSuite);
  define();
  currentSuite = null;
}

export function test(name, run) {
  if (!currentSuite) throw new Error('test() deve ser chamado dentro de describe().');
  currentSuite.tests.push({ name, run });
}

function show(value) {
  return typeof value === 'string' ? `"${value}"` : JSON.stringify(value);
}

export const assert = {
  ok(value, message = 'esperava um valor verdadeiro') {
    if (!value) throw new Error(message);
  },

  equal(actual, expected, message) {
    if (!Object.is(actual, expected)) {
      throw new Error(message ?? `esperava ${show(expected)}, recebeu ${show(actual)}`);
    }
  },

  deepEqual(actual, expected, message) {
    const actualJson = JSON.stringify(actual);
    const expectedJson = JSON.stringify(expected);
    if (actualJson !== expectedJson) {
      throw new Error(message ?? `esperava ${expectedJson}, recebeu ${actualJson}`);
    }
  },

  /** Verifica que a promise rejeita e devolve o erro para novas verificações. */
  async rejects(promise) {
    try {
      await promise;
    } catch (error) {
      return error;
    }
    throw new Error('esperava que a promise fosse rejeitada');
  },
};

/** Espera até a condição ser verdadeira, ou falha depois do tempo limite. */
export async function waitFor(condition, { timeoutMs = 2000, intervalMs = 5 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (condition()) return;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new Error(`a condição não foi atendida em ${timeoutMs} ms`);
}

/** Executa todos os testes registrados, um de cada vez. */
export async function runAll() {
  const results = [];

  for (const suite of suites) {
    for (const { name, run } of suite.tests) {
      try {
        await run();
        results.push({ suite: suite.name, name, passed: true });
      } catch (error) {
        results.push({ suite: suite.name, name, passed: false, error });
      }
    }
  }

  return results;
}
