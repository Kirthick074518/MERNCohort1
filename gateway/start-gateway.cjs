const path = require('path');

process.env.EG_CONFIG_DIR = path.join(__dirname, 'config');

const gateway = require('express-gateway')();

gateway.run()
  .then(() => {
    console.log('Express Gateway started using config:', process.env.EG_CONFIG_DIR);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });