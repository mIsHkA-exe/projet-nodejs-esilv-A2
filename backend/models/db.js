import { Sequelize } from "sequelize"
import dotenv from "dotenv"
dotenv.config()

const connection = new Sequelize(process.env.DATABASE_URL);

try {
    await connection.authenticate().then(()=>{console.log("DATABASE connected")});
} catch(e){
    console.log("server : unable to reach database: ",e.message);
}
export default connection
