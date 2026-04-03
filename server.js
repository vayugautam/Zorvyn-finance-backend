require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Finance Dashboard API running on http://localhost:${PORT}`);
});
