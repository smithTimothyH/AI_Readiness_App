import express from "express";
import cors from "cors";
import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("API listening on", port));


app.get("/", (req, res) => {
  res.send("🚀 AI Audit Readiness API is running. Try /health or /projects");
});