import 'dotenv/config';


import app from './app';
import connectDB from './config/database';

const PORT = process.env.port || 5000;



const startServer = async () => {
 try {
  await connectDB();

   app.listen(PORT,() => {
     console.log(`Server is running on port ${PORT}`);
   });
 } catch (error) {
   console.error("server setup failed:",error);
   process.exit(1);
 }
};

startServer();

