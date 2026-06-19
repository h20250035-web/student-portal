const formatTimestamp = () => new Date().toISOString();

const info = (msg) => {
  if (!msg) return;
  console.log(`${formatTimestamp()} INFO: ${msg}`);
};

const warn = (msg) => {
  if (!msg) return;
  console.warn(`${formatTimestamp()} WARN: ${msg}`);
};

const error = (msg) => {
  if (!msg) return;
  console.error(`${formatTimestamp()} ERROR: ${msg}`);
};

// Stream for Morgan
const stream = {
  write: (message) => {
    info(message.trim());
  },
};

module.exports = {
  info,
  warn,
  error,
  stream,
};
