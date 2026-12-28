import { startApp } from './app.js';
import { config } from './config.js';
import { event } from './data/event.js';
import { createJuntosSeFazClient } from './gateway/juntos-se-faz-client.js';
import { createMockGateway } from './gateway/mock-gateway.js';

const { transport, simulator } = createMockGateway();

startApp(document, {
  client: createJuntosSeFazClient({ transport, timeoutMs: config.gateway.timeoutMs }),
  simulator,
  tickets: event.tickets,
  maxTickets: config.purchase.maxTicketsPerOrder,
  pollIntervalMs: config.gateway.pollIntervalMs,
});
