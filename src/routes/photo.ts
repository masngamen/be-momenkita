import { Elysia, t } from "elysia";
import { photoService } from "../services/photo.service";
import { boothSessionService } from "../services/boothSession.service";
import { eventAccessMiddleware } from "../middleware/eventAccess";

export const photoRoutes = new Elysia({ prefix: "/photos" })
  .use(eventAccessMiddleware)
  .post(
    "/upload",
    async ({ body, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("photo:upload");
      const { file, boothSessionsId } = body;

      // 1. Verify booth session exists and get associated eventsId
      const session = await boothSessionService.getSessionById(boothSessionsId);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      if (session.status !== "active") {
        set.status = 400;
        return { message: `Cannot upload to an inactive booth session (status: ${session.status})` };
      }

      // 2. Enforce editor/owner access on the event
      await hasEventAccess(session.eventsId, "editor");

      try {
        const photo = await photoService.uploadPhoto(user.userId, boothSessionsId, file);
        return photo;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      body: t.Object({
        file: t.File(),
        boothSessionsId: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Photo"],
        summary: "Upload photo to a booth session",
        description: "Uploads a photo file, forwards it to Google Drive, and stores details in database. Requires photo:upload permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/:id",
    async ({ params, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("photo:delete");

      // 1. Fetch photo
      const photo = await photoService.getPhotoById(params.id);
      if (!photo) {
        set.status = 404;
        return { message: "Photo not found" };
      }

      // 2. Fetch associated session
      const session = await boothSessionService.getSessionById(photo.boothSessionsId);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // 3. Enforce editor/owner access on the event
      await hasEventAccess(session.eventsId, "editor");

      try {
        const deleted = await photoService.softDeletePhoto(params.id, user.userId);
        if (!deleted) {
          set.status = 400;
          return { message: "Failed to delete photo" };
        }
        return { message: "Photo soft-deleted successfully" };
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Photo"],
        summary: "Soft delete a photo",
        description: "Soft deletes an uploaded photo by setting the deleted_at timestamp. Requires photo:delete permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .post(
    "/:id/restore",
    async ({ params, hasPermission, hasEventAccess, set }) => {
      const user = await hasPermission("photo:restore");

      // 1. Fetch photo
      const photo = await photoService.getPhotoById(params.id);
      if (!photo) {
        set.status = 404;
        return { message: "Photo not found" };
      }

      // 2. Fetch associated session
      const session = await boothSessionService.getSessionById(photo.boothSessionsId);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      // 3. Enforce editor/owner access on the event
      await hasEventAccess(session.eventsId, "editor");

      try {
        const restored = await photoService.restorePhoto(params.id, user.userId);
        if (!restored) {
          set.status = 400;
          return { message: "Failed to restore photo" };
        }
        return restored;
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      params: t.Object({
        id: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Photo"],
        summary: "Restore a soft-deleted photo",
        description: "Restores a soft-deleted photo by clearing the deleted_at timestamp. Requires photo:restore permission and event editor/owner access.",
        security: [{ bearerAuth: [] }],
      },
    }
  );
