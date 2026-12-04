//follow up node errors log
docker compose logs -f backend
//go to backend terminal
docker exec -it shopify-backend  sh
//mutler
npm install multer
npm i validator
npm i express-validator
npm i jsonwebtoken
npm i bcrypt
//typescript validation
npm install zod
//secure header
//helmet بيضيف security headers على كل رد، زي X-Content-Type-Options اللي بيمنع المتصفح من تخمين نوع الملف،
//  وبيشيل X-Powered-By: Express اللي بيعرّف المهاجم بنوع السيرفر. سطر واحد وحماية كبيرة.
npm install helmet
//used to format logs during development
//ده الـ Logger الأساسي، مسؤول عن تسجيل الـ Logs.
 npm install pino
 //ده Middleware بيربط Pino بـ Express، وبيعمل Logging للـ HTTP Requests والـ Responses تلقائيًا.
 npm install pino-http

npm i -D supertest
// ادارة ال sql commands
npm install sequelize
npm i uuid 
npm i cookie-parser 
npm i express-rate-limit 
npm i file-type 

