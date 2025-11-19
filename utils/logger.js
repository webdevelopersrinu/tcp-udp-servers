const config = require('../config/config');

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const currentLevel = LOG_LEVELS[config.app.logLevel] || LOG_LEVELS.info;

class Logger {
  static formatMessage(level, ...args) {
    const timestamp = new Date().toISOString();
    const levelStr = level.toUpperCase().padEnd(5);
    return `[${timestamp}] [${levelStr}] ${args.join(' ')}`;
  }

  static error(...args) {
    if (currentLevel >= LOG_LEVELS.error) {
      console.error(this.formatMessage('error', ...args));
    }
  }

  static warn(...args) {
    if (currentLevel >= LOG_LEVELS.warn) {
      console.warn(this.formatMessage('warn', ...args));
    }
  }

  static info(...args) {
    if (currentLevel >= LOG_LEVELS.info) {
      console.log(this.formatMessage('info', ...args));
    }
  }

  static debug(...args) {
    if (currentLevel >= LOG_LEVELS.debug) {
      console.log(this.formatMessage('debug', ...args));
    }
  }

  static success(...args) {
    if (currentLevel >= LOG_LEVELS.info) {
      console.log('\x1b[32m%s\x1b[0m', this.formatMessage('info', ...args));
    }
  }
}

module.exports = Logger;