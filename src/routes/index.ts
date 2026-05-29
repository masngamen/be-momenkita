import { Elysia } from "elysia";
import { authRoutes } from "./auth";
import { rbacRoutes } from "./rbac";
import { eventRoutes } from "./event";
import { boothSessionRoutes } from "./boothSession";
import { photoRoutes } from "./photo";
import { publicRoutes } from "./public";
import { menuRoutes } from "./menu";

export const routes = new Elysia({ prefix: "/api" })
  .use(authRoutes)
  .use(rbacRoutes)
  .use(eventRoutes)
  .use(boothSessionRoutes)
  .use(photoRoutes)
  .use(publicRoutes)
  .use(menuRoutes);
