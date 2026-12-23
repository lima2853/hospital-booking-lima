import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { attachApiErrorHandler, createApiApp } from "../app.js";
import { User } from "../models/User.model.js";
import { PatientProfile } from "../models/PatientProfile.model.js";
import { DoctorProfile } from "../models/DoctorProfile.model.js";
import { generateBookingReference } from "../utils/bookingRef.js";
const app = createApiApp();
attachApiErrorHandler(app);
describe("Phase 1 \u2014 Foundation, Health & Authentication API", () => {
  beforeAll(async () => {
    await connectDatabase();
  });
  beforeEach(async () => {
    await DoctorProfile.deleteMany({});
    await PatientProfile.deleteMany({});
    await User.deleteMany({});
  });
  afterAll(async () => {
    await disconnectDatabase();
  });
  it("GET /api/v1/health reports connected MongoDB service status", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.apiVersion).toBe("v1");
    expect(res.body.data.database.connected).toBe(true);
  });
  it("POST /api/v1/auth/register creates a patient with hashed password and ignores role escalation", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      name: "Awa Sowe",
      email: "awa@example.com",
      password: "Password123",
      phone: "+220 712 4810",
      role: "manager"
      // Attempted privilege escalation should be ignored
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe("patient");
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers["set-cookie"]).toBeDefined();
    const dbUser = await User.findOne({ email: "awa@example.com" }).select("+passwordHash");
    expect(dbUser).not.toBeNull();
    expect(dbUser.passwordHash).not.toBe("Password123");
    expect(dbUser.passwordHash.startsWith("$2")).toBe(true);
  });
  it("POST /api/v1/auth/register-staff creates doctor (with DoctorProfile) and manager accounts", async () => {
    const docRes = await request(app).post("/api/v1/auth/register-staff").send({
      name: "Dr. Fatoumatta Touray",
      email: "dr.touray@teranga.med",
      password: "Password123",
      role: "doctor",
      specialty: "Cardiology",
      qualifications: "MD, FACC",
      yearsOfExperience: 14
    });
    expect(docRes.status).toBe(201);
    expect(docRes.body.data.user.role).toBe("doctor");
    expect(docRes.body.data.user.profile?.specialty).toBe("Cardiology");
    const mgrRes = await request(app).post("/api/v1/auth/register-staff").send({
      name: "Alieu Badjie",
      email: "manager@teranga.med",
      password: "Password123",
      role: "manager"
    });
    expect(mgrRes.status).toBe(201);
    expect(mgrRes.body.data.user.role).toBe("manager");
  });
  it("rejects duplicate email registration with 409", async () => {
    await request(app).post("/api/v1/auth/register").send({
      name: "Awa Sowe",
      email: "awa@example.com",
      password: "Password123"
    });
    const dupRes = await request(app).post("/api/v1/auth/register").send({
      name: "Awa Two",
      email: "awa@example.com",
      password: "Password123"
    });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });
  it("supports login with role portal verification, session persistence via /me, and logout", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Daniel Brooks",
      email: "daniel@example.com",
      password: "Password123"
    });
    const unauthRes = await request(app).get("/api/v1/auth/me");
    expect(unauthRes.status).toBe(401);
    const meRes = await agent.get("/api/v1/auth/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe("daniel@example.com");
    const wrongRoleLogin = await request(app).post("/api/v1/auth/login").send({
      email: "daniel@example.com",
      password: "Password123",
      expectedRole: "manager"
    });
    expect(wrongRoleLogin.status).toBe(403);
    const badLogin = await request(app).post("/api/v1/auth/login").send({
      email: "daniel@example.com",
      password: "WrongPassword1",
      expectedRole: "patient"
    });
    expect(badLogin.status).toBe(401);
    const logoutRes = await agent.post("/api/v1/auth/logout");
    expect(logoutRes.status).toBe(200);
    const afterLogoutMe = await agent.get("/api/v1/auth/me");
    expect(afterLogoutMe.status).toBe(401);
  });
  it("generates unique human-readable MED-YYYY-XXXXXX booking references", () => {
    const refs = /* @__PURE__ */ new Set();
    for (let i = 0; i < 100; i += 1) {
      const ref = generateBookingReference(/* @__PURE__ */ new Date("2026-06-15T10:00:00Z"));
      expect(ref).toMatch(/^MED-2026-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
      refs.add(ref);
    }
    expect(refs.size).toBe(100);
  });
});
