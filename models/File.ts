import { MongoClient, Db, Collection } from 'mongodb';

export interface FileDocument {
  _id?: string;
  originalName: string;
  s3Key: string;
  extension: string;
  sizeBytes: number;
  mimeType: string;
  sha256Hash: string;
  createdAt: Date;
  tags: string[];
  customMetadata: Record<string, string | number | boolean>;
  downloadCount: number;
}

// MongoDB File Model - singleton pattern
class FileModel {
  private collection: Collection<FileDocument> | null = null;
  private db: Db | null = null;

  async initialize(db: Db) {
    this.db = db;
    this.collection = db.collection<FileDocument>('files');

    // Crear índices (sin bloquear si falla)
    try {
      await this.collection.createIndex({ sha256Hash: 1 }, { unique: true });
      await this.collection.createIndex({ tags: 1 });
      await this.collection.createIndex({ createdAt: -1 });
      await this.collection.createIndex({ 'customMetadata': 1 });
    } catch (indexError) {
      console.warn('⚠️ No se pudieron crear índices (posiblemente sin autenticación):', indexError instanceof Error ? indexError.message : String(indexError));
      // Continuar sin índices
    }
  }

  async create(file: FileDocument): Promise<FileDocument> {
    if (!this.collection) throw new Error('FileModel not initialized');

    const doc = {
      originalName: file.originalName,
      s3Key: file.s3Key,
      extension: file.extension,
      sizeBytes: file.sizeBytes,
      mimeType: file.mimeType,
      sha256Hash: file.sha256Hash,
      tags: file.tags,
      customMetadata: file.customMetadata,
      downloadCount: file.downloadCount || 0,
      createdAt: file.createdAt || new Date(),
    };

    const result = await this.collection.insertOne(doc as any);
    return {
      ...file,
      _id: result.insertedId.toString(),
      createdAt: doc.createdAt,
      downloadCount: doc.downloadCount,
    };
  }

  async findByHash(sha256Hash: string): Promise<FileDocument | null> {
    if (!this.collection) throw new Error('FileModel not initialized');
    return this.collection.findOne({ sha256Hash });
  }

  async findById(id: string): Promise<FileDocument | null> {
    if (!this.collection) throw new Error('FileModel not initialized');
    const { ObjectId } = require('mongodb');
    try {
      return this.collection.findOne({ _id: new ObjectId(id) });
    } catch (error) {
      console.warn(`Invalid ObjectId: ${id}`, error);
      return null;
    }
  }

  async findAll(limit: number = 50, skip: number = 0): Promise<FileDocument[]> {
    if (!this.collection) throw new Error('FileModel not initialized');
    return this.collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .toArray();
  }

  async search(
    query?: string,
    tags?: string[],
    customMetadata?: Record<string, any>,
    limit: number = 50,
    skip: number = 0
  ): Promise<{ files: FileDocument[]; total: number }> {
    if (!this.collection) throw new Error('FileModel not initialized');

    const filters: Record<string, any> = {};

    if (query) {
      filters.originalName = { $regex: query, $options: 'i' };
    }

    if (tags && tags.length > 0) {
      filters.tags = { $in: tags };
    }

    if (customMetadata) {
      Object.entries(customMetadata).forEach(([key, value]) => {
        filters[`customMetadata.${key}`] = value;
      });
    }

    const total = await this.collection.countDocuments(filters);
    const files = await this.collection
      .find(filters)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .toArray();

    return { files, total };
  }

  async deleteById(id: string): Promise<boolean> {
    if (!this.collection) throw new Error('FileModel not initialized');
    const { ObjectId } = require('mongodb');
    const result = await this.collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  async incrementDownloadCount(id: string): Promise<void> {
    if (!this.collection) throw new Error('FileModel not initialized');
    const { ObjectId } = require('mongodb');
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { downloadCount: 1 } }
    );
  }

  async getTotalCount(): Promise<number> {
    if (!this.collection) throw new Error('FileModel not initialized');
    return this.collection.countDocuments({});
  }
}

export const fileModel = new FileModel();
