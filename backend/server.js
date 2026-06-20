import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import fileUpload from "express-fileupload";

// -------------------------------------routes--------------------------

import authRoutes from './routes/auth.routes.js'
import masterRoutes from './routes/master.routes.js'
import superAdminRoutes from './routes/super_admin.routes.js'
import baseAdminRoutes from './routes/base_admin.routes.js'
import adminRoutes from './routes/admin.routes.js'
import viewAdminRoutes from './routes/view_admin.routes.js'
import attendanceRoutes from './routes/attendance.routes.js'
import hsRoutes from './routes/hs.routes.js'
import userInfoRoutes from './routes/userInfo.routes.js'
import dossierRoutes from './routes/dossier.routes.js'
import exportRoutes from './routes/export.routes.js'
import userRoutes from './routes/user.routes.js'
import HSFaceRoutes from './routes/HSFace.routes.js'
import OtherFaceRoutes from './routes/OtherFace.routes.js'
import notifyNumberRoutes from './routes/notifyNumber.routes.js'


// ----------------------------------------------------------------------

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

// app.use(cors(corsOptions));

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: process.env.FRONTEND_URL,   // e.g. https://your-deployed-frontend-domain.com
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With"
    ],
  })
);


// handle preflight
app.options("*", cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
// app.use('/uploads', cors(), (req, res, next) => {
//   res.header('Cross-Origin-Resource-Policy', 'cross-origin');
//   next();
// }, express.static('uploads'));
app.use(fileUpload({
  useTempFiles: false,       // keep in memory
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  abortOnLimit: true,
  safeFileNames: true,
  preserveExtension: true,
}));


// app.use("/exports", express.static("exports"));


app.get('/', (req, res) => res.json({ ok: true, service: 'HSM API service' }));

// ---------------------------------------Routes-------------------------------------


app.use("/api/auth", authRoutes)
app.use("/api/master", masterRoutes)
app.use("/api/super-admin", superAdminRoutes)
app.use("/api/base-admin", baseAdminRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/view-admin", viewAdminRoutes)
app.use("/api/attendance", attendanceRoutes)
app.use("/api/hs", hsRoutes)
app.use("/api/user-info", userInfoRoutes)
app.use("/api/dossier", dossierRoutes)
app.use("/api/export", exportRoutes)
app.use("/api/users", userRoutes);
app.use("/api/HSFace", HSFaceRoutes);
app.use("/api/OtherFace", OtherFaceRoutes);
app.use("/api/notify-numbers", notifyNumberRoutes);


// --------------------------------------------------------------------------------------

// Not Found
app.use((req, res, next) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
