const app = require('./src/app');
require('dotenv').config();
const PORT = process.env.PORT || 7001;

app.listen(PORT , () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});   
