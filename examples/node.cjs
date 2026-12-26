const Storage = require('@gerardofloresdev/storagera');

async function saveDraft(path, title) {
  const storage = new Storage(path, { strict: true });
  storage.setItem('draft', title);
  await Storage.flushStorage(storage);
  return storage.getItem('draft');
}

module.exports = { saveDraft };

if (require.main === module) {
  const path = process.argv[2];
  if (!path) {
    console.error('Usage: node examples/node.cjs <file-path>');
    process.exitCode = 1;
  } else {
    saveDraft(path, 'Example draft').then(console.log).catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
  }
}
