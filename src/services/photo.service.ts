import { db } from "../db";
import { photos } from "../db/schema";
import { eq, and, isNull, sql } from "drizzle-orm";

export class PhotoService {
  /**
   * Forwards the uploaded file to the external Google Drive upload service.
   */
  async forwardToUploadService(file: File): Promise<{
    gdriveFileId: string;
    gdriveViewLink: string;
    gdriveDownloadLink: string;
  }> {
    const serviceUrl = process.env.EXTERNAL_UPLOAD_SERVICE_URL || "http://localhost:3001/api/upload";
    const apiKey = process.env.EXTERNAL_UPLOAD_SERVICE_KEY;

    const formData = new FormData();
    // Forward the file with its original name
    formData.append("file", file, file.name);

    const response = await fetch(serviceUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "x-api-key": apiKey || "",
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`External upload service failed (${response.status}): ${errorText || response.statusText}`);
    }

    const resData: any = await response.json();

    // Secure fallback parsing for mock or production link formats
    const gdriveFileId = resData.gdriveFileId || resData.fileId || resData.id;
    const gdriveViewLink = resData.gdriveViewLink || resData.viewLink || resData.webViewLink || resData.url;
    const gdriveDownloadLink = resData.gdriveDownloadLink || resData.downloadLink || resData.webContentLink || resData.downloadUrl || gdriveViewLink;

    if (!gdriveFileId || !gdriveViewLink || !gdriveDownloadLink) {
      throw new Error("Invalid response schema from external upload service");
    }

    return {
      gdriveFileId,
      gdriveViewLink,
      gdriveDownloadLink,
    };
  }

  /**
   * Uploads a photo to Google Drive via the forwarder, extracts size/type metadata, and saves to database.
   */
  async uploadPhoto(userId: string, boothSessionsId: string, file: File) {
    const gdriveInfo = await this.forwardToUploadService(file);
    const sizeBytes = BigInt(file.size);
    const mimeType = file.type || "image/jpeg";

    const inserted = await db
      .insert(photos)
      .values({
        boothSessionsId,
        gdriveFileId: gdriveInfo.gdriveFileId,
        gdriveViewLink: gdriveInfo.gdriveViewLink,
        gdriveDownloadLink: gdriveInfo.gdriveDownloadLink,
        fileSizeBytes: sizeBytes,
        mimeType,
        createdBy: userId,
        updatedBy: userId,
      })
      .returning();

    const newPhoto = inserted[0];
    if (!newPhoto) {
      throw new Error("Failed to insert photo metadata into database");
    }
    return newPhoto;
  }

  /**
   * Retrieves all active photos for a given booth session.
   */
  async getPhotosForSession(boothSessionsId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;

    const data = await db
      .select()
      .from(photos)
      .where(
        and(
          eq(photos.boothSessionsId, boothSessionsId),
          isNull(photos.deletedAt)
        )
      )
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(photos)
      .where(
        and(
          eq(photos.boothSessionsId, boothSessionsId),
          isNull(photos.deletedAt)
        )
      );

    const total = countResult?.count || 0;
    return { data, total };
  }

  /**
   * Retrieves single photo metadata by ID.
   */
  async getPhotoById(photoId: string) {
    const list = await db
      .select()
      .from(photos)
      .where(eq(photos.photosId, photoId))
      .limit(1);
    return list[0] || null;
  }

  /**
   * Soft deletes a photo from a booth session.
   */
  async softDeletePhoto(photoId: string, userId: string) {
    const updated = await db
      .update(photos)
      .set({
        deletedAt: new Date(),
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(photos.photosId, photoId))
      .returning();
    return updated[0] || null;
  }

  /**
   * Restores a soft-deleted photo.
   */
  async restorePhoto(photoId: string, userId: string) {
    const updated = await db
      .update(photos)
      .set({
        deletedAt: null,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(photos.photosId, photoId))
      .returning();
    return updated[0] || null;
  }
}

export const photoService = new PhotoService();
