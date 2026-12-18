const isDev = process.env.NODE_ENV === 'development';

const noop = () => {};
const noopReturn = (..._: unknown[]) => {};

export const logger = {
  log: isDev ? console.log.bind(console) : noop as (...args: unknown[]) => void,
  warn: isDev ? console.warn.bind(console) : noop as (...args: unknown[]) => void,
  error: isDev ? console.error.bind(console) : noop as (...args: unknown[]) => void,
  debug: isDev ? console.debug.bind(console) : noop as (...args: unknown[]) => void,
  info: isDev ? console.info.bind(console) : noop as (...args: unknown[]) => void,
};