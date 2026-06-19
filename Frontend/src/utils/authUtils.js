export const waitForAuthToken = (timeout = 5000, interval = 100) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) return resolve(token);
      } catch {}
      if (Date.now() - start > timeout) return reject(new Error('timeout waiting for token'));
      setTimeout(check, interval);
    };
    check();
  });
};
