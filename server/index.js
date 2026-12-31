import { app } from './app.js';
import { connect } from './db.js';
import { PORT } from './config.js';

app.listen(PORT, () => { console.log(`Bike rental is running on port ${PORT}`); connect().catch((e) => console.error(e.message)); });
