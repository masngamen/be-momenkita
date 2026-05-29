import { Elysia, t } from "elysia";
import { photoService } from "../services/photo.service";
import { boothSessionService } from "../services/boothSession.service";
import { paginationQuerySchema, paginatedResponse } from "../utils/pagination";

export const publicRoutes = new Elysia({ prefix: "/public" })
  .get(
    "/photos/:session_code",
    async ({ params, query, set }) => {
      const { session_code } = params;

      const session = await boothSessionService.getSessionByCode(session_code);
      if (!session) {
        set.status = 404;
        return { message: "Booth session not found" };
      }

      if (session.status !== "active") {
        set.status = 410;
        return { message: "Session has expired" };
      }

      try {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const { data, total } = await photoService.getPhotosForSession(session.boothSessionsId, page, limit);
        return paginatedResponse(data, total, page, limit);
      } catch (err: any) {
        set.status = 400;
        return { message: err.message };
      }
    },
    {
      params: t.Object({
        session_code: t.String({ minLength: 10, maxLength: 10 }),
      }),
      query: paginationQuerySchema,
      detail: {
        tags: ["Public"],
        summary: "Get active photos by session code",
        description: "Retrieves all active photos associated with a booth session using the 10-char session code. No authentication required.",
      },
    }
  )
  .get(
    "/photos/:session_code/download",
    async ({ params, set }) => {
      const id = params.session_code;

      const photo = await photoService.getPhotoById(id);
      if (!photo) {
        set.status = 404;
        return { message: "Photo not found" };
      }

      const session = await boothSessionService.getSessionById(photo.boothSessionsId);
      if (!session || session.status !== "active") {
        set.status = 410;
        return { message: "Session has expired" };
      }

      set.redirect = photo.gdriveDownloadLink;
    },
    {
      params: t.Object({
        session_code: t.String({ format: "uuid" }),
      }),
      detail: {
        tags: ["Public"],
        summary: "Download photo directly",
        description: "Redirects the client directly to the Google Drive download link for the photo. No authentication required.",
      },
    }
  );
