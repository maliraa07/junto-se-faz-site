import { runAll } from './runner.js';

import './domain/money.test.js';
import './domain/order.test.js';
import './domain/masks.test.js';
import './domain/validators.test.js';
import './domain/payment-status.test.js';
import './gateway/juntos-se-faz-client.test.js';
import './gateway/mock-gateway.test.js';
import './checkout/checkout.test.js';
import './ui/checkout-flow.test.js';

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function render(results) {
  const failed = results.filter((result) => !result.passed);
  const summary = document.querySelector('[data-summary]');
  const report = document.querySelector('[data-report]');

  summary.textContent =
    failed.length === 0
      ? `Todos os ${results.length} testes passaram.`
      : `${failed.length} de ${results.length} testes falharam.`;
  summary.className = failed.length === 0 ? 'summary summary--passed' : 'summary summary--failed';
  document.title = `${failed.length === 0 ? 'OK' : 'FALHOU'} · testes`;
  document.body.dataset.status = failed.length === 0 ? 'passed' : 'failed';

  let currentSuite = null;
  let list = null;

  for (const result of results) {
    if (result.suite !== currentSuite) {
      currentSuite = result.suite;
      report.append(createElement('h2', '', currentSuite));
      list = createElement('ul');
      report.append(list);
    }

    const item = createElement('li', result.passed ? 'passed' : 'failed');
    item.append(createElement('span', 'mark', result.passed ? 'ok' : 'falhou'));
    item.append(createElement('span', '', result.name));
    if (!result.passed) {
      item.append(createElement('pre', '', String(result.error?.stack ?? result.error)));
    }
    list.append(item);
  }
}

render(await runAll());
