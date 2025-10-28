const { parentPort, workerData } = require('worker_threads');
const endAt = Date.now() + (workerData && workerData.ms || 180000);

while (Date.now() < endAt) {
  Math.sqrt(Math.random());
}

if (parentPort) {
  parentPort.postMessage('done');
}
