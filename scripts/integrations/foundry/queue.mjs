export function createUuidQueue() {
  const pending = new Map();
  return async (uuid, run) => {
    const previous = pending.get(uuid) ?? Promise.resolve();
    const operation = previous.catch(() => {}).then(run);
    pending.set(uuid, operation);
    try {
      return await operation;
    } finally {
      if (pending.get(uuid) === operation) pending.delete(uuid);
    }
  };
}
