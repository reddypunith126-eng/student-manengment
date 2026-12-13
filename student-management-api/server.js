import "dotenv/config";
import app from "./src/server/app.js";
const PORT=process.env.PORT||5000;
if(process.env.NODE_ENV!=="production") app.listen(PORT,()=>console.log(`API running at http://localhost:${PORT}`));
