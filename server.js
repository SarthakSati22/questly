// server.js - minimal test server for Questly
const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Questly backend is running ✅'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server started at http://localhost:${PORT}`));

