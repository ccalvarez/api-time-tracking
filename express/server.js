require('dotenv').config();

const express = require('express');
const serverless = require('serverless-http');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const usersRoutes = require('../routes/users');
const projectsRoutes = require('../routes/projects');
const tasksRoutes = require('../routes/tasks');

const app = express();

app.use(bodyParser.json());

app.use((req, res, next) => {
  const allowedOrigins = process.env.ALLOWED_ORIGINS_ARRAY;
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE'
  );
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use('/.netlify/functions/server/users', usersRoutes);
app.use('/.netlify/functions/server/projects', projectsRoutes);
app.use('/.netlify/functions/server/tasks', tasksRoutes);

app.use((error, req, res, next) => {
  const status = error.statusCode || 500;
  const message = error.message;
  res.status(status).json({ error: error.statusCode, message: message });
});

mongoose
  .connect(
    process.env.DATABASE,
    { useCreateIndex: true, useNewUrlParser: true }
  )
  .then(result => {
    // app.listen(process.env.PORT, () => {
    //   console.log(`Time Tracking API listening on port ${process.env.PORT}...`);
    // });
  })
  .catch(err => {
    console.log(err);
  });

module.exports = app;

// AWS Lambda con Node.js 24 ya no acepta handlers con callback (3 parámetros).
// serverless-http devuelve una promesa si no recibe callback, así que se expone
// un handler de 2 parámetros (event, context) que retorna esa promesa.
const serverlessHandler = serverless(app);
module.exports.handler = (event, context) => serverlessHandler(event, context);
